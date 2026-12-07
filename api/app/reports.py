"""A PDF report for one completed scan, made with ReportLab.

The report is generated when it is asked for and is not stored. Every report carries the
sentence "This result is an estimate, not proof."
"""
from io import BytesIO
from xml.sax.saxutils import escape

from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

ESTIMATE_SENTENCE = "This result is an estimate, not proof."

LABEL_TEXT = {"real": "Real", "uncertain": "Uncertain", "likely_fake": "Likely Fake"}
LABEL_COLOR = {
    "real": colors.HexColor("#15803d"),
    "uncertain": colors.HexColor("#b45309"),
    "likely_fake": colors.HexColor("#b91c1c"),
}


def _text(value) -> str:
    """Escape user-supplied text (such as a file name) so it cannot break the layout."""
    return escape(str(value if value is not None else "-"))


def _utc(moment) -> str:
    return moment.strftime("%Y-%m-%d %H:%M UTC") if moment else "-"


def _footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica-Oblique", 8)
    canvas.setFillColor(colors.HexColor("#4b5563"))
    canvas.drawString(20 * mm, 12 * mm, f"DeepFake Shield. {ESTIMATE_SENTENCE}")
    canvas.drawRightString(A4[0] - 20 * mm, 12 * mm, f"Page {doc.page}")
    canvas.restoreState()


def _frame_chart(frames) -> Drawing:
    drawing = Drawing(440, 150)
    chart = VerticalBarChart()
    chart.x, chart.y, chart.width, chart.height = 35, 25, 390, 105
    chart.data = [[float(f.score) if f.score is not None else 0.0 for f in frames]]
    chart.categoryAxis.categoryNames = [str(f.frame_index + 1) for f in frames]
    chart.categoryAxis.labels.fontSize = 7
    chart.valueAxis.valueMin, chart.valueAxis.valueMax, chart.valueAxis.valueStep = 0, 1, 0.25
    chart.valueAxis.labels.fontSize = 7
    chart.bars[0].fillColor = colors.HexColor("#2563eb")
    chart.barWidth = 6
    drawing.add(chart)
    return drawing


def build_report(scan) -> bytes:
    """`scan` is a completed Scan row with its frames and model_version loaded."""
    styles = getSampleStyleSheet()
    body = ParagraphStyle("body", parent=styles["BodyText"], fontSize=10, leading=14)
    small = ParagraphStyle("small", parent=body, fontSize=8.5, textColor=colors.HexColor("#4b5563"))
    heading = ParagraphStyle("heading", parent=styles["Heading2"], spaceBefore=12, spaceAfter=4)
    label_style = ParagraphStyle(
        "label", parent=styles["Title"], alignment=0, fontSize=26, leading=32, spaceAfter=6,
        textColor=LABEL_COLOR.get(scan.label, colors.black),
    )

    story = [
        Paragraph("DeepFake Shield report", styles["Title"]),
        Paragraph("Detection result", heading),
        Paragraph(LABEL_TEXT.get(scan.label, "-"), label_style),
    ]
    if scan.score is not None:
        story.append(Paragraph(f"Score: {float(scan.score) * 100:.0f}% (0% looks real, 100% looks manipulated)", body))
    story += [
        Spacer(1, 4),
        Paragraph(_text(scan.explanation), body),
        Spacer(1, 4),
        Paragraph(f"<b>{ESTIMATE_SENTENCE}</b>", body),
    ]

    if scan.model_version is not None:
        real, fake = float(scan.model_version.threshold_real), float(scan.model_version.threshold_fake)
        story.append(
            Paragraph(
                f"Scores below {real:g} are shown as Real, from {real:g} up to {fake:g} as Uncertain, "
                f"and {fake:g} or above as Likely Fake.",
                small,
            )
        )

    story.append(Paragraph("Scan details", heading))
    details = [
        ["File", _text(scan.original_name)],
        ["Type", _text(scan.media_type)],
        ["Scan ID", _text(scan.public_id)],
        ["Scanned", _utc(scan.created_at)],
        ["Completed", _utc(scan.completed_at)],
        ["Model version", _text(scan.model_version.version if scan.model_version else None)],
        ["Frames analysed", str(scan.frames_analysed)],
        ["Faces found", str(scan.faces_found)],
    ]
    table = Table([[Paragraph(f"<b>{k}</b>", body), Paragraph(v, body)] for k, v in details], colWidths=[40 * mm, 125 * mm])
    table.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, -1), 0.25, colors.HexColor("#d1d5db")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    story.append(table)

    frames = list(scan.frames)
    if len(frames) > 1:
        story += [
            Paragraph("Score per frame", heading),
            _frame_chart(frames),
            Paragraph("Each bar is one analysed frame (left to right in time). A missing bar means no face was found in that frame.", small),
        ]
    if frames:
        rows = [["Frame", "Time (s)", "Face found", "Score"]]
        for f in frames:
            rows.append([
                str(f.frame_index + 1), f"{f.time_ms / 1000:.1f}", "yes" if f.face_found else "no",
                f"{float(f.score):.2f}" if f.score is not None else "-",
            ])
        frame_table = Table(rows, colWidths=[25 * mm, 30 * mm, 35 * mm, 30 * mm], repeatRows=1)
        frame_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#e5e7eb")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 8.5),
            ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#d1d5db")),
        ]))
        story += [Paragraph("Frames", heading), frame_table]

    buffer = BytesIO()
    document = SimpleDocTemplate(
        buffer, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm,
        topMargin=18 * mm, bottomMargin=20 * mm, title="DeepFake Shield report", author="DeepFake Shield",
    )
    document.build(story, onFirstPage=_footer, onLaterPages=_footer)
    return buffer.getvalue()
