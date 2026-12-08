import importlib.util
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location(
    "team_workflow", Path(__file__).resolve().parents[1] / "team_workflow.py"
)
workflow = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(workflow)


class WorkflowTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name)
        self.manifest = {
            "base_reference_files": {},
            "scaffold_variants": {},
            "people": {
                "anita": {
                    "branch": "feature/anita-frontend",
                    "worklog": "docs/progreso/anita.md",
                    "steps": [
                        {
                            "number": i,
                            "title": f"Entrega {i}",
                            "requires": [],
                            "message": "feat: avance revisado",
                            "files": {f"module{i}.txt": workflow.digest(b"original")},
                        }
                        for i in range(1, 11)
                    ],
                }
            },
            "reference_commit": "a" * 40,
        }

    def test_rejects_parent_and_symlink_escape(self):
        for name in ["../private", "/tmp/private"]:
            with self.assertRaises(workflow.WorkflowError):
                workflow.safe_path(self.root, name)
        (self.root / "link").symlink_to(self.root.parent, target_is_directory=True)
        with self.assertRaises(workflow.WorkflowError):
            workflow.safe_path(self.root, "link/private")

    def test_rejects_duplicate_ownership(self):
        self.manifest["base_reference_files"]["module1.txt"] = "a"
        path = self.root / "manifest.json"
        path.write_text(json.dumps(self.manifest))
        with self.assertRaisesRegex(workflow.WorkflowError, "repetidos"):
            workflow.read_manifest(self.root, path)

    def test_partial_accepts_absence_but_complete_rejects_it(self):
        self.assertEqual(workflow.validate_reference(self.root, self.manifest), 0)
        with self.assertRaisesRegex(workflow.WorkflowError, "Falta"):
            workflow.validate_reference(self.root, self.manifest, complete=True)

    def test_rejects_tampered_code_and_accepts_explicit_scaffold(self):
        path = self.root / "module1.txt"
        path.write_bytes(b"altered")
        with self.assertRaisesRegex(workflow.WorkflowError, "distinto"):
            workflow.validate_reference(self.root, self.manifest)
        self.manifest["scaffold_variants"]["module1.txt"] = workflow.digest(b"altered")
        self.assertEqual(workflow.validate_reference(self.root, self.manifest), 0)
        with self.assertRaises(workflow.WorkflowError):
            workflow.validate_reference(self.root, self.manifest, complete=True)

    def test_missing_dependency_does_not_get_silently_ignored(self):
        step = {"requires": ["anita:01"]}
        with self.assertRaisesRegex(workflow.WorkflowError, "Falta integrar"):
            workflow.assert_dependencies(self.root, self.manifest, step)

    def test_wrong_branch_cannot_restore(self):
        with patch.object(
            workflow, "git", return_value=subprocess.CompletedProcess([], 0, b"main\n", b"")
        ):
            with self.assertRaisesRegex(workflow.WorkflowError, "rama actual"):
                workflow.restore_step(self.root, self.manifest, "anita", 1, self.root)
        self.assertFalse((self.root / "module1.txt").exists())

    def test_bad_reference_fails_before_writing_any_file(self):
        self.manifest["people"]["anita"]["steps"][0]["files"]["second.txt"] = workflow.digest(
            b"second"
        )
        answers = [
            subprocess.CompletedProcess([], 0, b"original", b""),
            subprocess.CompletedProcess([], 0, b"wrong", b""),
        ]
        with (
            patch.object(workflow, "assert_branch"),
            patch.object(workflow, "changed_files", return_value=set()),
            patch.object(workflow, "git", side_effect=answers),
        ):
            with self.assertRaisesRegex(workflow.WorkflowError, "Referencia distinta"):
                workflow.restore_step(self.root, self.manifest, "anita", 1, self.root)
        self.assertFalse((self.root / "module1.txt").exists())

    def test_foreign_changes_cannot_be_staged(self):
        (self.root / "module1.txt").write_bytes(b"original")
        with (
            patch.object(workflow, "assert_branch"),
            patch.object(workflow, "changed_files", return_value={"module1.txt", "private.txt"}),
        ):
            with self.assertRaisesRegex(workflow.WorkflowError, "ajenos"):
                workflow.stage_step(self.root, self.manifest, "anita", 1)

    def test_stage_requires_real_worklog(self):
        (self.root / "module1.txt").write_bytes(b"original")
        with (
            patch.object(workflow, "assert_branch"),
            patch.object(workflow, "changed_files", return_value={"module1.txt"}),
        ):
            with self.assertRaisesRegex(workflow.WorkflowError, "Documenta"):
                workflow.stage_step(self.root, self.manifest, "anita", 1)

    def test_ownership_guard_rejects_another_area(self):
        answers = [
            subprocess.CompletedProcess([], 0, b"a" * 40 + b"\n", b""),
            subprocess.CompletedProcess([], 0, b"module1.txt\0backend/private.py\0", b""),
        ]
        with patch.object(workflow, "git", side_effect=answers):
            with self.assertRaisesRegex(workflow.WorkflowError, "otra área"):
                workflow.check_ownership(
                    self.root, self.manifest, "feature/anita-frontend", "origin/develop"
                )

    def test_maintenance_rejects_another_pr_or_branch(self):
        for number, branch in ((12, "fix/frontend-audit-y-replay"), (11, "fix/other")):
            with self.subTest(number=number, branch=branch), patch.object(workflow, "git") as git:
                with self.assertRaisesRegex(workflow.WorkflowError, "solo corresponde"):
                    workflow.check_frontend_maintenance(self.root, number, branch, "a" * 40)
                git.assert_not_called()

    def test_maintenance_rejects_an_updated_head(self):
        base = "a" * 40
        parents = subprocess.CompletedProcess([], 0, f"{base} {'b' * 40}\n".encode(), b"")
        with patch.object(workflow, "git", return_value=parents):
            with self.assertRaisesRegex(workflow.WorkflowError, "commit autorizado"):
                workflow.check_frontend_maintenance(
                    self.root, 11, "fix/frontend-audit-y-replay", base
                )

    def test_maintenance_rejects_an_extra_file(self):
        base = "a" * 40
        parents = f"{base} {workflow.FRONTEND_MAINTENANCE_COMMIT}\n".encode()
        names = workflow.FRONTEND_MAINTENANCE_FILES | {"backend/extra.py"}
        diff = "\0".join(sorted(names)).encode() + b"\0"
        answers = [subprocess.CompletedProcess([], 0, output, b"") for output in (parents, diff)]
        with patch.object(workflow, "git", side_effect=answers):
            with self.assertRaisesRegex(workflow.WorkflowError, "cuatro archivos autorizados"):
                workflow.check_frontend_maintenance(
                    self.root, 11, "fix/frontend-audit-y-replay", base
                )


if __name__ == "__main__":
    unittest.main()
