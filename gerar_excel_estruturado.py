from pathlib import Path
import openpyxl
from openpyxl.chart import BarChart, DoughnutChart, Reference
from openpyxl.drawing.image import Image as XLImage
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo
from PIL import Image, ImageDraw, ImageFont
import pandas as pd


# Paleta Executiva Cinema (Slate Dark + Electric Blue + Gold)
NAVY_DARK = "0F172A"
BLUE_ACCENT = "2563EB"
SKY_ACCENT = "38BDF8"
GOLD_ACCENT = "F59E0B"
BORDER_SUBTLE = "CBD5E1"
BG_LIGHT = "F8FAFC"
ROW_ALT = "F1F5F9"
TEXT_DARK = "0F172A"
TEXT_MUTED = "475569"
WHITE = "FFFFFF"

GENRE_RGB = {
    "Ação": ((30, 64, 175), (225, 29, 72)),
    "Aventura": ((180, 83, 9), (15, 23, 42)),
    "Animação": ((2, 132, 199), (245, 158, 11)),
    "Biografia": ((161, 98, 7), (24, 24, 27)),
    "Comédia": ((190, 24, 93), (88, 28, 135)),
    "Ficção Científica": ((8, 145, 178), (30, 58, 138)),
    "Esporte": ((234, 88, 12), (15, 23, 42)),
    "Terror": ((153, 27, 27), (9, 9, 11)),
}

THIN_BORDER = Border(
    left=Side(style="thin", color=BORDER_SUBTLE),
    right=Side(style="thin", color=BORDER_SUBTLE),
    top=Side(style="thin", color=BORDER_SUBTLE),
    bottom=Side(style="thin", color=BORDER_SUBTLE),
)


def gerar_logo_executivo(path: Path) -> None:
    """Gera um ícone/logo executivo PNG para o cabeçalho do Dashboard."""
    w, h = 140, 70
    img = Image.new("RGBA", (w, h), (15, 23, 42, 255))
    draw = ImageDraw.Draw(img)

    # Moldura dourada
    draw.rounded_rectangle([4, 4, w - 5, h - 5], radius=12, outline=(245, 158, 11, 255), width=3)
    # Claquete / ícone estilizado
    draw.rectangle([16, 18, 46, 50], fill=(37, 99, 235, 255), outline=(248, 250, 252, 255), width=2)
    draw.polygon([(26, 26), (26, 42), (39, 34)], fill=(245, 158, 11, 255))

    font_title = ImageFont.load_default()
    draw.text((56, 20), "BOX OFFICE", fill=(248, 250, 252, 255), font=font_title)
    draw.text((56, 36), "2026 TOP 15", fill=(245, 158, 11, 255), font=font_title)

    img.save(path, "PNG")


def gerar_poster_miniatura(
    path: Path, rank: int, titulo: str, genero: str, bilheteria: float
) -> None:
    """Gera uma miniatura estilizada de pôster em PNG para cada filme."""
    w, h = 96, 76
    c1, c2 = GENRE_RGB.get(genero, ((37, 99, 235), (15, 23, 42)))
    img = Image.new("RGB", (w, h), c1)
    draw = ImageDraw.Draw(img)

    # Gradiente vertical simples
    for y in range(h):
        ratio = y / max(h - 1, 1)
        r = int(c1[0] * (1 - ratio) + c2[0] * ratio)
        g = int(c1[1] * (1 - ratio) + c2[1] * ratio)
        b = int(c1[2] * (1 - ratio) + c2[2] * ratio)
        draw.line([(0, y), (w, y)], fill=(r, g, b))

    # Borda sutil
    draw.rectangle([0, 0, w - 1, h - 1], outline=(255, 255, 255), width=1)

    font = ImageFont.load_default()
    # Badge de Rank
    draw.rounded_rectangle([5, 5, 32, 20], radius=4, fill=(245, 158, 11))
    draw.text((8, 7), f"#{rank}", fill=(15, 23, 42), font=font)

    # Badge $1B+
    if bilheteria >= 1_000_000_000:
        draw.rounded_rectangle([54, 5, 91, 20], radius=4, fill=(16, 185, 129))
        draw.text((58, 7), "$1B+", fill=(255, 255, 255), font=font)

    # Título resumido em 2 linhas
    curto = titulo[:24]
    linha1 = curto[:13]
    linha2 = curto[13:24]
    draw.text((6, 36), linha1, fill=(255, 255, 255), font=font)
    if linha2:
        draw.text((6, 50), linha2, fill=(226, 232, 240), font=font)

    img.save(path, "PNG")


def estilizar_tabela_excel(
    ws: openpyxl.worksheet.worksheet.Worksheet,
    nome_tabela: str,
    max_row: int,
    max_col: int,
    col_widths: dict[int, float] | None = None,
    row_height: float = 21,
) -> None:
    """Aplica estilo visual corporativo, freeze panes e Excel Table oficial."""
    ws.views.sheetView[0].showGridLines = True
    ws.freeze_panes = "A2"

    header_fill = PatternFill("solid", fgColor=NAVY_DARK)
    header_font = Font(name="Segoe UI", size=10, bold=True, color=WHITE)
    body_font = Font(name="Segoe UI", size=10, color=TEXT_DARK)
    alt_fill = PatternFill("solid", fgColor=ROW_ALT)
    white_fill = PatternFill("solid", fgColor=WHITE)

    ws.row_dimensions[1].height = 26
    for c in range(1, max_col + 1):
        cell = ws.cell(row=1, column=c)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = THIN_BORDER

    for r in range(2, max_row + 1):
        ws.row_dimensions[r].height = row_height
        row_fill = alt_fill if r % 2 == 0 else white_fill
        for c in range(1, max_col + 1):
            cell = ws.cell(row=r, column=c)
            cell.font = body_font
            cell.fill = row_fill
            cell.border = THIN_BORDER
            if cell.alignment.horizontal is None:
                cell.alignment = Alignment(vertical="center")

    ref = f"A1:{get_column_letter(max_col)}{max_row}"
    tab = Table(displayName=nome_tabela, ref=ref)
    tab.tableStyleInfo = TableStyleInfo(
        name="TableStyleMedium2",
        showFirstColumn=False,
        showLastColumn=False,
        showRowStripes=True,
        showColumnStripes=False,
    )
    ws.add_table(tab)

    if col_widths:
        for idx, width in col_widths.items():
            ws.column_dimensions[get_column_letter(idx)].width = width


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    input_path = base_dir / "filmes_mais_assistidos_2026.xlsx"
    if not input_path.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {input_path}")

    assets_dir = base_dir / "assets_excel"
    assets_dir.mkdir(parents=True, exist_ok=True)
    output_path = base_dir / "filmes_2026_estruturado.xlsx"

    # Gerar logo executivo
    logo_path = assets_dir / "cinema_logo.png"
    gerar_logo_executivo(logo_path)

    # Ler e limpar a base original
    df = pd.read_excel(input_path, sheet_name="Base_Filmes_2026")
    df = df[df["Rank"].astype(str).str.strip().str.upper() != "TOTAL"].copy()
    df = df.dropna(subset=["Título (PT)", "Bilheteria Mundial (USD)"]).copy()

    df["Rank"] = pd.to_numeric(df["Rank"], errors="coerce").astype(int)
    df["Data Lançamento"] = pd.to_datetime(df["Data Lançamento"], errors="coerce")
    for col in [
        "Bilheteria Mundial (USD)",
        "Bilheteria EUA (USD)",
        "Bilheteria Internacional (USD)",
    ]:
        df[col] = pd.to_numeric(df[col], errors="coerce").astype(float)

    df["Trimestre"] = "Q" + df["Data Lançamento"].dt.quarter.astype(str)

    generos_unicos = sorted(df["Gênero Principal"].astype(str).str.strip().unique())
    map_genero = {g: i + 1 for i, g in enumerate(generos_unicos)}

    dist_unicas = sorted(df["Distribuidora"].astype(str).str.strip().unique())
    map_dist = {d: i + 1 for i, d in enumerate(dist_unicas)}

    wb = openpyxl.Workbook()
    ws_dash = wb.active
    ws_dash.title = "Dashboard_Executivo"

    ws_fato = wb.create_sheet("Fato_Bilheteria_2026")
    ws_dim_filmes = wb.create_sheet("Dim_Filmes")
    ws_dim_gen = wb.create_sheet("Dim_Generos")
    ws_dim_dist = wb.create_sheet("Dim_Distribuidoras")
    ws_dim_cal = wb.create_sheet("Dim_Calendario")

    last_fato = len(df) + 1

    # =========================================================================
    # 1. Fato_Bilheteria_2026
    # =========================================================================
    fato_headers = [
        "ID_Filme",
        "ID_Distribuidora",
        "ID_Genero",
        "Titulo_PT",
        "Genero_Principal",
        "Distribuidora",
        "Data_Lancamento",
        "Trimestre",
        "Bilheteria_EUA_USD",
        "Bilheteria_Internacional_USD",
        "Bilheteria_Mundial_USD",
        "Pct_EUA",
        "Pct_Internacional",
        "Faixa_Bilheteria",
        "Mercado_Dominante",
    ]
    ws_fato.append(fato_headers)

    for idx, row in enumerate(df.itertuples(index=False), start=2):
        gen = str(row._5).strip()
        dist = str(row.Distribuidora).strip()
        ws_fato.append(
            [
                int(row.Rank),
                map_dist[dist],
                map_genero[gen],
                str(row._1).strip(),
                gen,
                dist,
                row._6.to_pydatetime(),
                row.Trimestre,
                float(row._8),
                float(row._9),
                f"=I{idx}+J{idx}",
                f"=I{idx}/K{idx}",
                f"=J{idx}/K{idx}",
                f'=IF(K{idx}>=1000000000,"Clube US$ 1 Bi+","Abaixo de US$ 1 Bi")',
                f'=IF(M{idx}>0.65,"Internacional (>65%)",IF(M{idx}>=0.5,"Internacional","Doméstico (EUA)"))',
            ]
        )
        for c_center in (1, 2, 3, 8):
            ws_fato.cell(row=idx, column=c_center).alignment = Alignment(horizontal="center", vertical="center")
        ws_fato.cell(row=idx, column=7).number_format = "yyyy-mm-dd"
        for c_usd in (9, 10, 11):
            ws_fato.cell(row=idx, column=c_usd).number_format = "$#,##0"
        for c_pct in (12, 13):
            ws_fato.cell(row=idx, column=c_pct).number_format = "0.0%"

    estilizar_tabela_excel(
        ws_fato,
        "tbl_Fato_Bilheteria",
        max_row=last_fato,
        max_col=len(fato_headers),
        col_widths={
            1: 11, 2: 16, 3: 12, 4: 34, 5: 19, 6: 25, 7: 16, 8: 12,
            9: 21, 10: 25, 11: 23, 12: 12, 13: 16, 14: 20, 15: 22,
        },
    )

    # =========================================================================
    # 2. Dim_Filmes (com Pôsteres em Imagem PNG embutidos)
    # =========================================================================
    ws_dim_filmes.append(
        ["ID_Filme", "Poster", "Titulo_PT", "Titulo_Original", "Genero_Completo", "Data_Lancamento", "Ano_Lancamento"]
    )
    for idx, row in enumerate(df.itertuples(index=False), start=2):
        rank_id = int(row.Rank)
        titulo_pt = str(row._1).strip()
        gen_principal = str(row._5).strip()
        bilh_mundial = float(row._7)

        ws_dim_filmes.append(
            [
                rank_id,
                "",
                titulo_pt,
                str(row._2).strip(),
                str(row._4).strip(),
                row._6.to_pydatetime(),
                int(row._6.year),
            ]
        )
        ws_dim_filmes.cell(row=idx, column=1).alignment = Alignment(horizontal="center", vertical="center")
        ws_dim_filmes.cell(row=idx, column=6).number_format = "yyyy-mm-dd"
        ws_dim_filmes.cell(row=idx, column=7).alignment = Alignment(horizontal="center", vertical="center")

        poster_path = assets_dir / f"poster_{rank_id}.png"
        gerar_poster_miniatura(poster_path, rank_id, titulo_pt, gen_principal, bilh_mundial)
        xl_poster = XLImage(str(poster_path))
        xl_poster.width = 90
        xl_poster.height = 70
        ws_dim_filmes.add_image(xl_poster, f"B{idx}")

    estilizar_tabela_excel(
        ws_dim_filmes,
        "tbl_Dim_Filmes",
        max_row=last_fato,
        max_col=7,
        col_widths={1: 11, 2: 15, 3: 34, 4: 38, 5: 26, 6: 16, 7: 16},
        row_height=58,
    )

    # =========================================================================
    # 3. Dim_Generos
    # =========================================================================
    ws_dim_gen.append(["ID_Genero", "Genero_Principal", "Qtd_Filmes", "Bilheteria_Total_USD", "Share_Mercado"])
    last_gen = len(generos_unicos) + 1
    for i, gen in enumerate(generos_unicos, start=2):
        ws_dim_gen.append(
            [
                map_genero[gen],
                gen,
                f"=COUNTIF(Fato_Bilheteria_2026!$C$2:$C${last_fato}, A{i})",
                f"=SUMIF(Fato_Bilheteria_2026!$C$2:$C${last_fato}, A{i}, Fato_Bilheteria_2026!$K$2:$K${last_fato})",
                f"=D{i}/SUM($D$2:$D${last_gen})",
            ]
        )
        ws_dim_gen.cell(row=i, column=1).alignment = Alignment(horizontal="center", vertical="center")
        ws_dim_gen.cell(row=i, column=3).alignment = Alignment(horizontal="center", vertical="center")
        ws_dim_gen.cell(row=i, column=4).number_format = "$#,##0"
        ws_dim_gen.cell(row=i, column=5).number_format = "0.0%"

    estilizar_tabela_excel(
        ws_dim_gen,
        "tbl_Dim_Generos",
        max_row=last_gen,
        max_col=5,
        col_widths={1: 12, 2: 22, 3: 14, 4: 24, 5: 16},
    )

    # =========================================================================
    # 4. Dim_Distribuidoras
    # =========================================================================
    ws_dim_dist.append(["ID_Distribuidora", "Distribuidora", "Qtd_Filmes", "Bilheteria_Total_USD", "Share_Mercado"])
    last_dist = len(dist_unicas) + 1
    for i, dist in enumerate(dist_unicas, start=2):
        ws_dim_dist.append(
            [
                map_dist[dist],
                dist,
                f"=COUNTIF(Fato_Bilheteria_2026!$B$2:$B${last_fato}, A{i})",
                f"=SUMIF(Fato_Bilheteria_2026!$B$2:$B${last_fato}, A{i}, Fato_Bilheteria_2026!$K$2:$K${last_fato})",
                f"=D{i}/SUM($D$2:$D${last_dist})",
            ]
        )
        ws_dim_dist.cell(row=i, column=1).alignment = Alignment(horizontal="center", vertical="center")
        ws_dim_dist.cell(row=i, column=3).alignment = Alignment(horizontal="center", vertical="center")
        ws_dim_dist.cell(row=i, column=4).number_format = "$#,##0"
        ws_dim_dist.cell(row=i, column=5).number_format = "0.0%"

    estilizar_tabela_excel(
        ws_dim_dist,
        "tbl_Dim_Distribuidoras",
        max_row=last_dist,
        max_col=5,
        col_widths={1: 18, 2: 28, 3: 14, 4: 24, 5: 16},
    )

    # =========================================================================
    # 5. Dim_Calendario
    # =========================================================================
    meses_pt = {
        1: "Janeiro", 2: "Fevereiro", 3: "Março", 4: "Abril",
        5: "Maio", 6: "Junho", 7: "Julho", 8: "Agosto",
        9: "Setembro", 10: "Outubro", 11: "Novembro", 12: "Dezembro",
    }
    datas = pd.date_range("2026-01-01", "2026-12-31", freq="D")
    ws_dim_cal.append(["Data", "Ano", "Mes_Num", "Mes_Nome", "Mes_Ano", "Trimestre", "Semestre"])
    for idx, d in enumerate(datas, start=2):
        ws_dim_cal.append(
            [
                d.to_pydatetime(),
                int(d.year),
                int(d.month),
                meses_pt[int(d.month)],
                f"{meses_pt[int(d.month)][:3]}/{d.year}",
                f"Q{d.quarter}",
                "S1" if d.month <= 6 else "S2",
            ]
        )
        ws_dim_cal.cell(row=idx, column=1).number_format = "yyyy-mm-dd"
        for c_center in (2, 3, 5, 6, 7):
            ws_dim_cal.cell(row=idx, column=c_center).alignment = Alignment(horizontal="center", vertical="center")

    estilizar_tabela_excel(
        ws_dim_cal,
        "tbl_Dim_Calendario",
        max_row=len(datas) + 1,
        max_col=7,
        col_widths={1: 14, 2: 10, 3: 11, 4: 15, 5: 12, 6: 12, 7: 12},
    )

    # =========================================================================
    # 6. Dashboard_Executivo (Logo PNG + KPIs + Tabelas + 4 Gráficos Nativos)
    # =========================================================================
    ws_dash.views.sheetView[0].showGridLines = False

    bg_fill = PatternFill("solid", fgColor=BG_LIGHT)
    for r in range(1, 62):
        for c in range(1, 15):
            ws_dash.cell(row=r, column=c).fill = bg_fill

    banner_fill = PatternFill("solid", fgColor=NAVY_DARK)
    gold_fill = PatternFill("solid", fgColor=GOLD_ACCENT)
    ws_dash.row_dimensions[2].height = 32
    ws_dash.row_dimensions[3].height = 22
    ws_dash.row_dimensions[4].height = 5

    ws_dash.merge_cells("B2:M2")
    ws_dash.merge_cells("B3:M3")
    ws_dash.merge_cells("B4:M4")

    for r in (2, 3):
        for c in range(2, 14):
            ws_dash.cell(row=r, column=c).fill = banner_fill
    for c in range(2, 14):
        ws_dash.cell(row=4, column=c).fill = gold_fill

    ws_dash["B2"] = "                         BILHETERIA MUNDIAL DO CINEMA — 2026"
    ws_dash["B2"].font = Font(name="Segoe UI", size=16, bold=True, color=WHITE)
    ws_dash["B2"].alignment = Alignment(vertical="center")

    ws_dash["B3"] = "                         Painel Executivo • Modelo Star Schema (Imagens + Gráficos Nativos)"
    ws_dash["B3"].font = Font(name="Segoe UI", size=10, color="CBD5E1")
    ws_dash["B3"].alignment = Alignment(vertical="center")

    # Inserir logo PNG no banner
    xl_logo = XLImage(str(logo_path))
    xl_logo.width = 132
    xl_logo.height = 66
    ws_dash.add_image(xl_logo, "B2")

    # 4 Cards de KPI
    kpis = [
        ("B", "D", "BILHETERIA MUNDIAL TOTAL", f"=SUM(Fato_Bilheteria_2026!K2:K{last_fato})", "$#,##0", BLUE_ACCENT),
        ("E", "G", "TICKET MÉDIO POR FILME", f"=AVERAGE(Fato_Bilheteria_2026!K2:K{last_fato})", "$#,##0", SKY_ACCENT),
        ("H", "J", "PARTICIPAÇÃO INTERNACIONAL", f"=SUM(Fato_Bilheteria_2026!J2:J{last_fato})/SUM(Fato_Bilheteria_2026!K2:K{last_fato})", "0.0%", GOLD_ACCENT),
        ("K", "M", "CLUBE US$ 1 BILHÃO+", f'=COUNTIF(Fato_Bilheteria_2026!N2:N{last_fato},"Clube US$ 1 Bi+")', '0" filmes"', "10B981"),
    ]
    ws_dash.row_dimensions[6].height = 20
    ws_dash.row_dimensions[7].height = 30

    card_fill = PatternFill("solid", fgColor=WHITE)
    for c1, c2, titulo, formula, num_fmt, accent_hex in kpis:
        ws_dash.merge_cells(f"{c1}6:{c2}6")
        ws_dash.merge_cells(f"{c1}7:{c2}7")

        col_start = openpyxl.utils.column_index_from_string(c1)
        col_end = openpyxl.utils.column_index_from_string(c2)
        for r in (6, 7):
            for c in range(col_start, col_end + 1):
                cell = ws_dash.cell(row=r, column=c)
                cell.fill = card_fill
                cell.border = Border(
                    left=Side(style="thick" if c == col_start else None, color=accent_hex if c == col_start else BORDER_SUBTLE),
                    right=Side(style="thin" if c == col_end else None, color=BORDER_SUBTLE),
                    top=Side(style="thin" if r == 6 else None, color=BORDER_SUBTLE),
                    bottom=Side(style="thin" if r == 7 else None, color=BORDER_SUBTLE),
                )

        ws_dash[f"{c1}6"] = f"  {titulo}"
        ws_dash[f"{c1}6"].font = Font(name="Segoe UI", size=8, bold=True, color=TEXT_MUTED)
        ws_dash[f"{c1}6"].alignment = Alignment(vertical="bottom")

        ws_dash[f"{c1}7"] = formula
        ws_dash[f"{c1}7"].font = Font(name="Segoe UI", size=15, bold=True, color=TEXT_DARK)
        ws_dash[f"{c1}7"].number_format = num_fmt
        ws_dash[f"{c1}7"].alignment = Alignment(horizontal="center", vertical="center")

    # Tabela Resumo por Gênero Principal (B9:F19)
    ws_dash.merge_cells("B9:F9")
    ws_dash["B9"] = "DESEMPENHO POR GÊNERO PRINCIPAL"
    ws_dash["B9"].font = Font(name="Segoe UI", size=11, bold=True, color=NAVY_DARK)
    ws_dash.row_dimensions[9].height = 24

    gen_headers = ["Gênero Principal", "Qtd.", "Bilheteria EUA", "Bilheteria Intl.", "Share %"]
    for idx, h in enumerate(gen_headers, start=2):
        cell = ws_dash.cell(row=10, column=idx, value=h)
        cell.fill = PatternFill("solid", fgColor=NAVY_DARK)
        cell.font = Font(name="Segoe UI", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center" if idx > 2 else "left", vertical="center")
        cell.border = THIN_BORDER
    ws_dash.row_dimensions[10].height = 22

    for i, gen in enumerate(generos_unicos):
        r = 11 + i
        ws_dash.row_dimensions[r].height = 20
        fill = PatternFill("solid", fgColor=ROW_ALT if i % 2 == 1 else WHITE)
        ws_dash.cell(row=r, column=2, value=gen)
        ws_dash.cell(row=r, column=3, value=f"=COUNTIF(Fato_Bilheteria_2026!$E$2:$E${last_fato}, B{r})")
        ws_dash.cell(row=r, column=4, value=f"=SUMIF(Fato_Bilheteria_2026!$E$2:$E${last_fato}, B{r}, Fato_Bilheteria_2026!$I$2:$I${last_fato})")
        ws_dash.cell(row=r, column=5, value=f"=SUMIF(Fato_Bilheteria_2026!$E$2:$E${last_fato}, B{r}, Fato_Bilheteria_2026!$J$2:$J${last_fato})")
        ws_dash.cell(row=r, column=6, value=f"=(D{r}+E{r})/SUM($D$11:$E$18)")

        for c in range(2, 7):
            cell = ws_dash.cell(row=r, column=c)
            cell.fill = fill
            cell.font = Font(name="Segoe UI", size=9, color=TEXT_DARK)
            cell.border = THIN_BORDER
        ws_dash.cell(row=r, column=3).alignment = Alignment(horizontal="center", vertical="center")
        ws_dash.cell(row=r, column=4).number_format = "$#,##0"
        ws_dash.cell(row=r, column=5).number_format = "$#,##0"
        ws_dash.cell(row=r, column=6).number_format = "0.0%"

    ws_dash.row_dimensions[19].height = 22
    ws_dash.cell(row=19, column=2, value="Total Geral")
    ws_dash.cell(row=19, column=3, value="=SUM(C11:C18)")
    ws_dash.cell(row=19, column=4, value="=SUM(D11:D18)")
    ws_dash.cell(row=19, column=5, value="=SUM(E11:E18)")
    ws_dash.cell(row=19, column=6, value="=SUM(F11:F18)")
    for c in range(2, 7):
        cell = ws_dash.cell(row=19, column=c)
        cell.fill = PatternFill("solid", fgColor="E2E8F0")
        cell.font = Font(name="Segoe UI", size=9, bold=True, color=NAVY_DARK)
        cell.border = THIN_BORDER
    ws_dash.cell(row=19, column=3).alignment = Alignment(horizontal="center", vertical="center")
    ws_dash.cell(row=19, column=4).number_format = "$#,##0"
    ws_dash.cell(row=19, column=5).number_format = "$#,##0"
    ws_dash.cell(row=19, column=6).number_format = "0.0%"

    # Resumo por Trimestre (B21:F26)
    ws_dash.merge_cells("B21:F21")
    ws_dash["B21"] = "SAZONALIDADE POR TRIMESTRE (2026)"
    ws_dash["B21"].font = Font(name="Segoe UI", size=11, bold=True, color=NAVY_DARK)
    ws_dash.row_dimensions[21].height = 24

    trim_headers = ["Trimestre", "Qtd.", "Bilheteria EUA", "Bilheteria Intl.", "Bilheteria Mundial"]
    for idx, h in enumerate(trim_headers, start=2):
        cell = ws_dash.cell(row=22, column=idx, value=h)
        cell.fill = PatternFill("solid", fgColor=NAVY_DARK)
        cell.font = Font(name="Segoe UI", size=9, bold=True, color=WHITE)
        cell.alignment = Alignment(horizontal="center" if idx > 2 else "left", vertical="center")
        cell.border = THIN_BORDER
    ws_dash.row_dimensions[22].height = 22

    for i, q in enumerate(["Q1", "Q2", "Q3", "Q4"]):
        r = 23 + i
        ws_dash.row_dimensions[r].height = 20
        fill = PatternFill("solid", fgColor=ROW_ALT if i % 2 == 1 else WHITE)
        ws_dash.cell(row=r, column=2, value=q)
        ws_dash.cell(row=r, column=3, value=f"=COUNTIF(Fato_Bilheteria_2026!$H$2:$H${last_fato}, B{r})")
        ws_dash.cell(row=r, column=4, value=f"=SUMIF(Fato_Bilheteria_2026!$H$2:$H${last_fato}, B{r}, Fato_Bilheteria_2026!$I$2:$I${last_fato})")
        ws_dash.cell(row=r, column=5, value=f"=SUMIF(Fato_Bilheteria_2026!$H$2:$H${last_fato}, B{r}, Fato_Bilheteria_2026!$J$2:$J${last_fato})")
        ws_dash.cell(row=r, column=6, value=f"=D{r}+E{r}")

        for c in range(2, 7):
            cell = ws_dash.cell(row=r, column=c)
            cell.fill = fill
            cell.font = Font(name="Segoe UI", size=9, color=TEXT_DARK)
            cell.border = THIN_BORDER
        ws_dash.cell(row=r, column=3).alignment = Alignment(horizontal="center", vertical="center")
        for c_usd in (4, 5, 6):
            ws_dash.cell(row=r, column=c_usd).number_format = "$#,##0"

    # Gráfico 1: Barras Empilhadas EUA vs Internacional por Gênero (H9)
    bar_gen = BarChart()
    bar_gen.type = "bar"
    bar_gen.grouping = "stacked"
    bar_gen.overlap = 100
    bar_gen.title = "Bilheteria EUA vs. Internacional por Gênero"
    bar_gen.style = 10
    bar_gen.width = 18.5
    bar_gen.height = 9.0
    bar_gen.add_data(Reference(ws_dash, min_col=4, max_col=5, min_row=10, max_row=18), titles_from_data=True)
    bar_gen.set_categories(Reference(ws_dash, min_col=2, min_row=11, max_row=18))
    if len(bar_gen.series) >= 2:
        bar_gen.series[0].graphicalProperties.solidFill = BLUE_ACCENT
        bar_gen.series[1].graphicalProperties.solidFill = GOLD_ACCENT
    ws_dash.add_chart(bar_gen, "H9")

    # Gráfico 2: Rosca Participação por Gênero (H24)
    donut = DoughnutChart()
    donut.title = "Participação de Mercado por Gênero (%)"
    donut.style = 10
    donut.width = 18.5
    donut.height = 9.0
    donut.add_data(Reference(ws_dash, min_col=6, min_row=10, max_row=18), titles_from_data=True)
    donut.set_categories(Reference(ws_dash, min_col=2, min_row=11, max_row=18))
    ws_dash.add_chart(donut, "H24")

    # Gráfico 3: Colunas Sazonalidade por Trimestre (B28)
    col_trim = BarChart()
    col_trim.type = "col"
    col_trim.grouping = "clustered"
    col_trim.title = "Bilheteria Mundial por Trimestre (Q1–Q4)"
    col_trim.style = 10
    col_trim.width = 17.0
    col_trim.height = 9.0
    col_trim.add_data(Reference(ws_dash, min_col=6, max_col=6, min_row=22, max_row=26), titles_from_data=True)
    col_trim.set_categories(Reference(ws_dash, min_col=2, min_row=23, max_row=26))
    if len(col_trim.series) >= 1:
        col_trim.series[0].graphicalProperties.solidFill = BLUE_ACCENT
    ws_dash.add_chart(col_trim, "B28")

    # Gráfico 4: Top 15 Filmes EUA vs Internacional (H40)
    bar_filmes = BarChart()
    bar_filmes.type = "bar"
    bar_filmes.grouping = "stacked"
    bar_filmes.overlap = 100
    bar_filmes.title = "Top 15 Filmes: Bilheteria EUA vs. Internacional"
    bar_filmes.style = 10
    bar_filmes.width = 18.5
    bar_filmes.height = 11.5
    bar_filmes.add_data(Reference(ws_fato, min_col=9, max_col=10, min_row=1, max_row=last_fato), titles_from_data=True)
    bar_filmes.set_categories(Reference(ws_fato, min_col=4, min_row=2, max_row=last_fato))
    if len(bar_filmes.series) >= 2:
        bar_filmes.series[0].graphicalProperties.solidFill = BLUE_ACCENT
        bar_filmes.series[1].graphicalProperties.solidFill = GOLD_ACCENT
    ws_dash.add_chart(bar_filmes, "H40")

    dash_widths = {
        1: 3, 2: 20, 3: 8, 4: 18, 5: 18, 6: 18, 7: 4,
        8: 16, 9: 16, 10: 16, 11: 16, 12: 16, 13: 16, 14: 3,
    }
    for col_idx, width in dash_widths.items():
        ws_dash.column_dimensions[get_column_letter(col_idx)].width = width

    wb.save(output_path)
    print(f"Workbook com imagens e gráficos salvo em: {output_path}")


if __name__ == "__main__":
    main()
