"""Reintegración verificable de la referencia, con archivos exclusivos por persona.

No crea commits, no publica cambios y no modifica la identidad Git del usuario.
"""

import argparse
import hashlib
import json
import subprocess
from pathlib import Path

FRONTEND_MAINTENANCE_COMMIT = "8ff9f243efa79e23019f6c227c0c61c31441401f"
FRONTEND_MAINTENANCE_FILES = {
    "frontend/package-lock.json",
    "frontend/src/pages/SimulationPage.tsx",
    "frontend/tests/navigation.test.tsx",
    "tools/team-manifest.json",
}


class WorkflowError(ValueError):
    pass


def git(root, *arguments, check=True):
    result = subprocess.run(["git", "-C", str(root), *arguments], capture_output=True, check=False)
    if check and result.returncode:
        raise WorkflowError(result.stderr.decode(errors="replace").strip())
    return result


def digest(data):
    return hashlib.sha256(data).hexdigest()


def safe_path(root, name):
    root = Path(root).resolve()
    if not name or Path(name).is_absolute() or ".." in Path(name).parts:
        raise WorkflowError(f"Ruta no permitida: {name}")
    destination = root / name
    if not destination.resolve().is_relative_to(root):
        raise WorkflowError(f"La ruta sale del repositorio: {name}")
    return destination


def read_manifest(root, filename=None):
    manifest = json.loads((filename or Path(root) / "tools/team-manifest.json").read_text())
    seen = set(manifest["base_reference_files"])
    for person in manifest["people"].values():
        if len(person["steps"]) != 10:
            raise WorkflowError("Cada integrante necesita diez entregas.")
        for step in person["steps"]:
            for name in step["files"]:
                safe_path(root, name)
                if name in seen:
                    raise WorkflowError(f"Archivo con propietarios repetidos: {name}")
                seen.add(name)
    return manifest


def find_step(manifest, owner, number):
    if owner not in manifest["people"] or not 1 <= number <= 10:
        raise WorkflowError("Integrante o número de entrega inválido.")
    return manifest["people"][owner]["steps"][number - 1]


def matches(root, files):
    return all(
        (path := safe_path(root, name)).is_file() and digest(path.read_bytes()) == expected
        for name, expected in files.items()
    )


def assert_dependencies(root, manifest, step):
    for requirement in step["requires"]:
        owner, number = requirement.split(":")
        dependency = find_step(manifest, owner, int(number))
        if not matches(root, dependency["files"]):
            raise WorkflowError(
                f"Falta integrar {requirement}: {dependency['title']}. "
                "Solicita su PR; no copies archivos de otro integrante."
            )


def assert_branch(root, manifest, owner):
    actual = git(root, "branch", "--show-current").stdout.decode().strip()
    expected = manifest["people"][owner]["branch"]
    if actual != expected:
        raise WorkflowError(f"Trabaja en {expected}; la rama actual es {actual}.")


def changed_files(root):
    names = set()
    for arguments in [
        ("diff", "--name-only", "-z"),
        ("diff", "--cached", "--name-only", "-z"),
        ("ls-files", "--others", "--exclude-standard", "-z"),
    ]:
        names.update(value.decode() for value in git(root, *arguments).stdout.split(b"\0") if value)
    return names


def restore_step(root, manifest, owner, number, reference):
    assert_branch(root, manifest, owner)
    if changed_files(root):
        raise WorkflowError("Guarda y registra tus cambios antes de incorporar otra entrega.")
    step = find_step(manifest, owner, number)
    assert_dependencies(root, manifest, step)
    if matches(root, step["files"]):
        raise WorkflowError("Esta entrega ya coincide con la referencia; no crear un commit vacío.")
    reference = Path(reference).resolve()
    commit = manifest["reference_commit"]
    if git(reference, "rev-parse", "--verify", commit, check=False).returncode:
        raise WorkflowError("La copia de referencia no contiene el commit fijado.")
    # Validate the complete group before writing any file.
    contents = {}
    for name, expected in step["files"].items():
        data = git(reference, "show", f"{commit}:{name}").stdout
        if digest(data) != expected:
            raise WorkflowError(f"Referencia distinta de la fijada: {name}")
        contents[name] = data
    for name, data in contents.items():
        destination = safe_path(root, name)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
    print(f"Entrega {number:02d} de {owner}: {step['title']}")
    print("Archivos incorporados; lee y revisa el código, valida y documenta el trabajo real.")
    print("No se creó ningún commit ni se publicó nada.")


def stage_step(root, manifest, owner, number):
    assert_branch(root, manifest, owner)
    step = find_step(manifest, owner, number)
    assert_dependencies(root, manifest, step)
    if not matches(root, step["files"]):
        raise WorkflowError("La entrega no coincide con la referencia original.")
    worklog = manifest["people"][owner]["worklog"]
    changed = changed_files(root)
    unexpected = changed - set(step["files"]) - {worklog}
    if unexpected:
        raise WorkflowError("Hay archivos ajenos a esta entrega: " + ", ".join(sorted(unexpected)))
    if not changed.intersection(step["files"]):
        raise WorkflowError("No hay cambios de implementación en esta entrega.")
    if (
        worklog not in changed
        or f"## Entrega {number:02d}" not in safe_path(root, worklog).read_text()
    ):
        raise WorkflowError(f"Documenta Entrega {number:02d} y validaciones reales en {worklog}.")
    git(root, "add", "--", *step["files"], worklog)
    print("Cambios preparados. Revisa git diff --cached antes del commit:")
    print(f'git commit -m "{step["message"]}"')


def validate_reference(root, manifest, complete=False):
    failures = []
    for name, expected in manifest["base_reference_files"].items():
        if not matches(root, {name: expected}):
            failures.append(f"Base compartida alterada: {name}")
    completed = 0
    for owner, person in manifest["people"].items():
        for step in person["steps"]:
            if matches(root, step["files"]):
                completed += 1
            for name, expected in step["files"].items():
                path = safe_path(root, name)
                if not path.is_file():
                    if complete:
                        failures.append(f"Falta {owner}:{step['number']:02d}: {name}")
                    continue
                actual = digest(path.read_bytes())
                placeholder = manifest["scaffold_variants"].get(name)
                if actual != expected and (complete or actual != placeholder):
                    failures.append(f"Archivo distinto de la referencia: {name}")
    if failures:
        raise WorkflowError("\n".join(failures))
    print(f"Referencia comprobada: {completed}/50 entregas completas.")
    return completed


def check_ownership(root, manifest, branch, base):
    owner = next(
        (key for key, person in manifest["people"].items() if person["branch"] == branch), None
    )
    if owner is None:
        raise WorkflowError(
            "El PR debe proceder de una de las cinco ramas personales documentadas."
        )
    allowed = {name for step in manifest["people"][owner]["steps"] for name in step["files"]} | {
        manifest["people"][owner]["worklog"]
    }
    base_commit = (
        git(root, "rev-parse", "--verify", "--end-of-options", f"{base}^{{commit}}")
        .stdout.decode()
        .strip()
    )
    names = {
        value.decode()
        for value in git(root, "diff", "--name-only", "-z", f"{base_commit}...HEAD").stdout.split(
            b"\0"
        )
        if value
    }
    unexpected = names - allowed
    if unexpected:
        raise WorkflowError(
            "El PR modifica archivos de otra área: " + ", ".join(sorted(unexpected))
        )
    print(f"Propiedad de {owner}: {len(names)} archivos revisados, sin cruces.")


def check_frontend_maintenance(root, number, branch, base_sha):
    if number != 11 or branch != "fix/frontend-audit-y-replay":
        raise WorkflowError("La autorización de mantenimiento solo corresponde al PR #11.")

    parents = git(root, "show", "-s", "--format=%P", "HEAD").stdout.decode().split()
    if parents != [base_sha, FRONTEND_MAINTENANCE_COMMIT]:
        raise WorkflowError("La revisión de mantenimiento difiere del commit autorizado.")

    diff = git(root, "diff", "--name-only", "--no-renames", "-z", "HEAD^1", "HEAD").stdout
    names = {value.decode() for value in diff.split(b"\0") if value}
    if names != FRONTEND_MAINTENANCE_FILES:
        raise WorkflowError("El PR de mantenimiento difiere de los cuatro archivos autorizados.")

    for name in sorted(names):
        path = safe_path(root, name)
        approved = git(root, "show", f"{FRONTEND_MAINTENANCE_COMMIT}:{name}").stdout
        if not path.is_file() or path.read_bytes() != approved:
            raise WorkflowError(f"Archivo de mantenimiento distinto del autorizado: {name}")

    validate_reference(root, read_manifest(root), complete=True)
    print("Mantenimiento del PR #11: cuatro archivos verificados contra el commit autorizado.")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--manifest", type=Path)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("status")
    commands.add_parser("verify-partial")
    commands.add_parser("verify-complete")
    for command in ["restore", "check-step", "stage"]:
        sub = commands.add_parser(command)
        sub.add_argument("owner")
        sub.add_argument("number", type=int)
        if command == "restore":
            sub.add_argument("--reference", type=Path, required=True)
    sub = commands.add_parser("check-owner")
    sub.add_argument("--branch", required=True)
    sub.add_argument("--base", default="origin/develop")
    sub = commands.add_parser("check-frontend-maintenance")
    sub.add_argument("--number", type=int, required=True)
    sub.add_argument("--branch", required=True)
    sub.add_argument("--base-sha", required=True)
    args = parser.parse_args(argv)
    root = args.root.resolve()
    try:
        manifest = read_manifest(root, args.manifest)
        if args.command == "restore":
            restore_step(root, manifest, args.owner, args.number, args.reference)
        elif args.command == "stage":
            stage_step(root, manifest, args.owner, args.number)
        elif args.command == "check-step":
            step = find_step(manifest, args.owner, args.number)
            assert_dependencies(root, manifest, step)
            if not matches(root, step["files"]):
                raise WorkflowError("La entrega no coincide con el código original.")
            print("Entrega y dependencias coinciden con la referencia fijada.")
        elif args.command == "check-owner":
            check_ownership(root, manifest, args.branch, args.base)
        elif args.command == "check-frontend-maintenance":
            check_frontend_maintenance(root, args.number, args.branch, args.base_sha)
        else:
            validate_reference(root, manifest, args.command == "verify-complete")
    except WorkflowError as error:
        parser.exit(1, f"Error: {error}\n")


if __name__ == "__main__":
    main()
