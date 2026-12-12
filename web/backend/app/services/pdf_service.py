from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer


def cortar(texto, tamanho):
    texto = texto or "-"
    return texto if len(texto) <= tamanho else texto[: tamanho - 3] + "..."


def numero_pagina(canvas, doc):
    canvas.setFont("Helvetica", 8)
    canvas.drawRightString(810, 20, f"Pagina {doc.page}")


def gerar_pdf(busca, empresas):
    estilos = getSampleStyleSheet()

    linhas = [["Nome", "Area", "Telefone", "WhatsApp", "E-mail", "Site", "Trabalhe conosco"]]
    for e in empresas:
        if e.whatsapp_fonte == "link_wa":
            wa = "Sim (link)"
        elif e.whatsapp_valido:
            wa = "Sim"
        else:
            wa = "Nao"
        linhas.append([
            cortar(e.nome, 38),
            cortar(e.area, 18),
            cortar(e.telefone, 20),
            wa,
            cortar(e.email if e.email_valido else None, 38),
            cortar(e.site, 40),
            cortar(e.trabalhe_conosco_url, 38),
        ])

    tabela = Table(linhas, colWidths=[140, 70, 85, 55, 140, 150, 142], repeatRows=1)
    tabela.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0a66c2")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 7),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.lightgrey),
    ]))

    cabecalho = [
        Paragraph("LinkedOut - Relatorio de empresas", estilos["Title"]),
        Paragraph(f"Estado: {busca.estado} | Cidade: {busca.cidade}", estilos["Normal"]),
        Paragraph("Areas: " + ", ".join(busca.areas), estilos["Normal"]),
        Paragraph(f"Data: {busca.criado_em:%d/%m/%Y %H:%M}", estilos["Normal"]),
        Spacer(1, 12),
    ]

    arquivo = BytesIO()
    doc = SimpleDocTemplate(arquivo, pagesize=landscape(A4), leftMargin=30, rightMargin=30,
                            topMargin=30, bottomMargin=30)
    doc.build(cabecalho + [tabela], onFirstPage=numero_pagina, onLaterPages=numero_pagina)
    return arquivo.getvalue()
