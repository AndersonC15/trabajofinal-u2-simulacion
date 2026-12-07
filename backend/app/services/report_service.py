"""Informe PDF vectorial generado exclusivamente desde una ejecución real guardada."""

import io
import textwrap
from datetime import datetime, timedelta, timezone
from html import escape

from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph, Table, TableStyle


def _format_probability(value: float) -> str:
    formatted = f"{value * 100:.3f}"
    if value > 0 and formatted == "0.000":
        return "<0.001%"
    if value < 1 and formatted == "100.000":
        return ">99.999%"
    return formatted + "%"


def generate_report(payload: dict, result: dict) -> bytes:
    stream = io.BytesIO()
    pdf = canvas.Canvas(stream, pagesize=A4, pageCompression=1)
    pdf.setTitle("ConstructSim - Informe PERT estocástico")
    pdf.setAuthor("ConstructSim")
    width, height = A4
    summary = result["summary"]
    cyan, ink, gray = HexColor("#0891b2"), HexColor("#142b3d"), HexColor("#526477")

    def header(subtitle):
        pdf.setFillColor(ink)
        pdf.rect(0, height - 96, width, 96, fill=1, stroke=0)
        pdf.setFillColor(white)
        pdf.setFont("Helvetica-Bold", 21)
        pdf.drawString(38, height - 43, "ConstructSim")
        pdf.setFont("Helvetica", 10)
        pdf.drawString(38, height - 65, subtitle)
        pdf.setFillColor(gray)
        pdf.setFont("Helvetica", 8)
        pdf.drawString(
            38,
            24,
            "ConstructSim | Planificación y riesgo | Datos académicos ilustrativos",
        )
        pdf.drawRightString(width - 38, 24, f"Página {pdf.getPageNumber()}")

    def line(text, y, size=10, bold=False):
        pdf.setFillColor(ink)
        pdf.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        for part in textwrap.wrap(str(text), 95 if size <= 10 else 76):
            if y < 60:
                pdf.showPage()
                header("Informe - continuación")
                pdf.setFillColor(ink)
                pdf.setFont("Helvetica-Bold" if bold else "Helvetica", size)
                y = height - 124
            pdf.drawString(38, y, part)
            y -= size + 5
        return y

    header("Informe de riesgo contractual - resultados calculados")
    stamp = datetime.now(timezone(timedelta(hours=-5))).strftime("%Y-%m-%d %H:%M UTC-5")
    y = line(f"Generado: {stamp}", height - 119, 8)
    y = line(
        f"Distribución: {payload['distribution']} | Réplicas: {summary['replications']:,} "
        f"| Semilla: {payload['seed']}",
        y - 8,
    )
    y = line(
        f"Plazo: {payload['deadline']} días | "
        f"Multa: {payload['daily_penalty']} USD por día de atraso",
        y,
    )
    y = line("Resumen de resultados", y - 14, 13, True)
    metrics = [
        ("Duración media", f"{summary['mean_duration']:.4f} días"),
        ("Desviación estándar", f"{summary['standard_deviation']:.4f} días"),
        ("Varianza muestral", f"{summary['sample_variance']:.4f} días²"),
        ("Cumplimiento", _format_probability(summary["compliance_probability"])),
        ("Incumplimiento", _format_probability(summary["noncompliance_probability"])),
        ("Multa esperada", f"{summary['expected_penalty']:,.2f} USD"),
        ("P90", f"{result['percentiles']['p90']:.4f} días"),
        ("Mínimo / máximo", f"{summary['min_duration']:.3f} / {summary['max_duration']:.3f} días"),
    ]
    for index, (label, value) in enumerate(metrics):
        column = index % 2
        row = index // 2
        x = 38 + column * 265
        yy = y - row * 34
        pdf.setFillColor(gray)
        pdf.setFont("Helvetica", 8)
        pdf.drawString(x, yy, label)
        pdf.setFillColor(ink)
        pdf.setFont("Helvetica-Bold", 11)
        pdf.drawString(x, yy - 15, value)
    y -= 160
    pdf.setFillColor(ink)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(38, y, "Histograma de duraciones")
    pdf.drawString(310, y, "CDF empírica resumida")
    chart_y = y - 140
    chart_h = 115
    chart_w = 235
    bins = summary["histogram"]
    maximum = max(b["count"] for b in bins) or 1
    pdf.setStrokeColor(gray)
    pdf.line(38, chart_y, 38 + chart_w, chart_y)
    for i, b in enumerate(bins):
        bar_h = b["count"] / maximum * chart_h
        pdf.setFillColor(cyan)
        pdf.rect(
            38 + i * chart_w / len(bins), chart_y, chart_w / len(bins) - 1, bar_h, stroke=0, fill=1
        )
    points = result["cdf"]
    low = min(point["duration"] for point in points)
    high = max(point["duration"] for point in points)
    span = high - low or 1
    path = pdf.beginPath()
    previous_y = chart_y
    for i, point in enumerate(points):
        xx = 310 + (point["duration"] - low) / span * chart_w
        yy = chart_y + point["probability"] * chart_h
        if i == 0:
            path.moveTo(xx, yy)
        else:
            path.lineTo(xx, previous_y)
            path.lineTo(xx, yy)
        previous_y = yy
    pdf.setStrokeColor(HexColor("#16a34a"))
    pdf.drawPath(path)
    pdf.setFont("Helvetica", 8)
    pdf.setFillColor(gray)
    pdf.drawString(
        38, chart_y - 14, f"{bins[0]['lower']:.1f} a {bins[-1]['upper']:.1f} días | frecuencia"
    )
    pdf.drawString(310, chart_y - 14, f"{low:.1f} a {high:.1f} días | probabilidad 0 a 1")
    y = chart_y - 44
    lo, hi = result["confidence_interval"]
    y = line(
        f"IC Wilson 95% para cumplimiento: [{_format_probability(lo)}, {_format_probability(hi)}].",
        y,
    )
    y = line(
        "El intervalo refleja error de muestreo, no incertidumbre sobre los datos de entrada.", y, 9
    )
    y = line(
        f"Versión: {result['algorithm_version']} | Estado final LCG: {result['rng_final_state']}",
        y - 6,
        8,
    )
    line(f"Tiempo de cálculo medido: {result['elapsed_seconds']:.3f} segundos.", y, 8)
    pdf.showPage()
    header("Red de actividades y criticidad")
    y = line("Entradas y criticidad estocástica", height - 122, 13, True)
    cell_style = ParagraphStyle("ActivityCell", fontSize=7, leading=10, splitLongWords=True)
    rows = [["ID", "Actividad", "a / m / b", "Predecesoras", "Criticidad"]]
    for activity in payload["activities"]:
        values = [
            activity["id"],
            activity["name"],
            f"{activity['optimistic']} / {activity['most_likely']} / {activity['pessimistic']}",
            ", ".join(activity["predecessors"]) or "-",
            _format_probability(summary["criticality_index"][activity["id"]]),
        ]
        rows.append([Paragraph(escape(value), cell_style) for value in values])
    table = Table(rows, colWidths=[45, 175, 95, 135, width - 526], repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), HexColor("#e2e8f0")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 8),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("LINEBELOW", (0, 0), (-1, -1), 0.4, HexColor("#e2e8f0")),
            ]
        )
    )
    pending = [table]
    while pending:
        table = pending.pop(0)
        available = y - 60
        _, table_height = table.wrap(width - 76, available)
        if table_height > available:
            parts = table.split(width - 76, available)
            if not parts:
                raise ValueError("No se pudo paginar la tabla del informe.")
            table, *remaining = parts
            pending = remaining + pending
            _, table_height = table.wrap(width - 76, available)
        table.drawOn(pdf, 38, y - table_height)
        y -= table_height + 20
        if pending:
            pdf.showPage()
            header("Red de actividades y criticidad - continuación")
            y = height - 124
    if y < 200:
        pdf.showPage()
        header("Plan determinista")
        y = height - 124
    y = line("Plan determinista", y - 16, 13, True)
    y = line(
        f"Duración: {result['deterministic']['total_duration']:.4f} días. "
        "Se usan medias coherentes con la distribución.",
        y,
        9,
    )
    y = line("Ruta representativa: " + " - ".join(summary["deterministic_critical_path"]), y, 9)
    y = line(
        "Todos los críticos deterministas: "
        + ", ".join(summary["deterministic_critical_activity_ids"]),
        y,
        9,
    )
    y = line(
        (
            "El índice de criticidad cuenta todas las actividades con holgura cero en "
            "cada réplica, incluidos empates."
        ),
        y - 8,
        9,
    )
    pdf.showPage()
    header("Deducción de la transformada inversa triangular")
    y = height - 124
    for paragraph in [
        "Sean a el tiempo optimista, m el más probable y b el pesimista, con a < m < b. "
        "La densidad es triangular y su área total es uno.",
        "Tramo izquierdo: f(x)=2(x-a)/((b-a)(m-a)), para a <= x <= m. "
        "Integrando desde a hasta x: F(x)=(x-a)^2/((b-a)(m-a)).",
        "Tramo derecho: f(x)=2(b-x)/((b-a)(b-m)), para m < x <= b. "
        "Integrando la cola desde x hasta b: F(x)=1-(b-x)^2/((b-a)(b-m)). "
        "Fuera del soporte: F(x)=0 si x<a y F(x)=1 si x>=b.",
        "Umbral: p=F(m)=(m-a)/(b-a). Generar U uniforme en [0,1).",
        "Despeje izquierdo, U <= p: U=(x-a)^2/((b-a)(m-a)); "
        "(x-a)^2=U(b-a)(m-a). Como x>=a, tomar la raíz positiva:",
        "x = a + sqrt(U(b-a)(m-a)), si U <= p.",
        "Despeje derecho, U > p: 1-U=(b-x)^2/((b-a)(b-m)); (b-x)^2=(1-U)(b-a)(b-m). Como x<=b:",
        "x = b - sqrt((1-U)(b-a)(b-m)), si U > p.",
        "En U=p ambos tramos devuelven m; la inversa es continua y creciente. "
        "Si a=m se usa el tramo derecho salvo U=0; si m=b se usa el izquierdo. "
        "Si a=m=b, devolver esa constante sin consumir uniformes.",
        "Ejemplo: a=0, m=1, b=2; p=0.5. Para U=0.125, x=sqrt(0.25)=0.5. "
        "Para U=0.875, x=2-sqrt(0.25)=1.5. Las mismas identidades se evalúan "
        "con raíces separadas cuando el producto intermedio perdería precisión.",
    ]:
        y = line(paragraph, y, 10) - 12
    pdf.showPage()
    header("Métodos, supuestos y trazabilidad")
    y = height - 124
    paragraphs = [
        (
            "LCG propio: X siguiente = (1664525 X + 1013904223) mod 2^32; U=X/2^32. Estado "
            "continuo por ejecución; no se reinicia entre actividades. No es criptográfico."
        ),
        (
            "Triangular: transformada inversa por tramos. Beta-PERT clásica: "
            "alfa=1+4(m-a)/(b-a), beta=1+4(b-m)/(b-a); rechazo con propuesta uniforme y "
            "envolvente que domina la densidad. Las constantes no consumen uniformes."
        ),
        (
            "Para Beta normalizada, f(y)=y^(alfa-1)(1-y)^(beta-1)/B(alfa,beta). "
            "La derivada de log f es (alfa-1)/y-(beta-1)/(1-y); su máximo está en "
            "y*=(alfa-1)/(alfa+beta-2), o en el extremo si un parámetro es 1. "
            "Elegir K>=f(y*) como envolvente de q(y)=1. Generar Y,V uniformes; "
            "aceptar si V<=f(Y)/K y devolver a+(b-a)Y; si no, repetir. El cálculo "
            "usa logaritmos y un margen numérico de 1e-12 en log K."
        ),
        (
            "PERT/CPM: red acíclica validada, programación dinámica hacia adelante y atrás, "
            "dependencias fin-inicio y todos los empates críticos. La ruta crítica se "
            "recalcula en cada réplica."
        ),
        (
            "Monte Carlo: media aritmética, varianza muestral con divisor N-1 y "
            "probabilidades por frecuencias. Cumplir significa T <= plazo. Multa = tarifa "
            "diaria por max(0,T-plazo). Percentiles con interpolación lineal."
        ),
        (
            "Precisión: cálculos en punto flotante de doble precisión, sin redondeo previo. "
            "Entradas conservadas con sus decimales; estadísticos redondeados solo al mostrar. "
            "Porcentajes con tres decimales o una cota para no ocultar riesgos pequeños. "
            "La CDF gráfica resume cuantiles; la probabilidad del plazo usa todas las réplicas. "
            "0% o 100% observados no garantizan una obra real."
        ),
        (
            "Supuestos: duraciones independientes, recursos suficientes, sin restricciones "
            "adicionales de personal/maquinaria ni simulación física. Los datos iniciales "
            "son académicos sintéticos; no proceden de una constructora real."
        ),
        (
            "Reproducibilidad: conservar semilla, configuración, orden de actividades y "
            "versión del algoritmo. Reproducir una réplica requiere su cronograma o "
            "consumir el flujo original hasta su índice; no se suma el índice a la semilla."
        ),
        (
            "Limitaciones: estos resultados no constituyen una predicción validada con "
            "datos de obra. La independencia, las distribuciones y los costos requieren "
            "calibración para un uso real. El reporte se genera desde el resultado "
            "calculado del servidor, sin métricas fijas de la referencia visual."
        ),
        (
            "Equipo: Yandri (aleatoriedad), Pedro (PERT), Steven (Monte Carlo/API), "
            "Anderson (3D), Ana (interfaz). Implementación integrada para el proyecto "
            "académico."
        ),
    ]
    for paragraph in paragraphs:
        y = line(paragraph, y, 10) - 14
    pdf.save()
    return stream.getvalue()
