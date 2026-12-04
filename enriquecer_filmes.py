from copy import copy
from datetime import datetime
from pathlib import Path
import openpyxl
import pandas as pd


def calcular_trimestre(data_valor: object) -> str:
    """Retorna Q1, Q2, Q3 ou Q4 a partir da data de lançamento."""
    if isinstance(data_valor, datetime):
        mes = data_valor.month
    else:
        dt = pd.to_datetime(data_valor, errors="coerce")
        if pd.isna(dt):
            return ""
        mes = int(dt.month)

    trimestre = (mes - 1) // 3 + 1
    return f"Q{trimestre}"


def copiar_estilo_celula(origem: openpyxl.cell.Cell, destino: openpyxl.cell.Cell) -> None:
    """Copia fonte, preenchimento, borda e alinhamento de uma célula de referência."""
    if origem.has_style:
        destino.font = copy(origem.font)
        destino.fill = copy(origem.fill)
        destino.border = copy(origem.border)
        destino.alignment = copy(origem.alignment)


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    input_path = base_dir / "filmes_mais_assistidos_2026.xlsx"
    if not input_path.exists():
        alt_path = base_dir / "base de dados" / "filmes_mais_assistidos_2026.xlsx"
        if alt_path.exists():
            input_path = alt_path
        else:
            raise FileNotFoundError(
                f"Arquivo não encontrado em {input_path} nem em {alt_path}"
            )

    output_path = base_dir / "filmes_2026_enriquecido.xlsx"

    # Carrega o workbook preservando formatação monetária, fórmulas e demais abas
    wb = openpyxl.load_workbook(input_path)
    ws = wb["Base_Filmes_2026"]

    # Mapear colunas pelo cabeçalho da linha 1
    headers = {str(ws.cell(row=1, column=col).value).strip(): col for col in range(1, ws.max_column + 1)}
    col_rank = headers["Rank"]
    col_data = headers["Data Lançamento"]
    col_bilheteria = headers["Bilheteria Mundial (USD)"]

    # Novas colunas ao final da tabela
    col_trimestre = ws.max_column + 1
    col_status = ws.max_column + 2

    ref_header = ws.cell(row=1, column=ws.max_column)
    header_trimestre = ws.cell(row=1, column=col_trimestre, value="Trimestre_Lancamento")
    header_status = ws.cell(row=1, column=col_status, value="Status_Bilhao")
    copiar_estilo_celula(ref_header, header_trimestre)
    copiar_estilo_celula(ref_header, header_status)

    # Preencher linhas de dados e preservar a linha TOTAL
    linhas_processadas = 0
    for row in range(2, ws.max_row + 1):
        rank_val = ws.cell(row=row, column=col_rank).value
        data_val = ws.cell(row=row, column=col_data).value
        bilheteria_val = ws.cell(row=row, column=col_bilheteria).value

        ref_cell_style = ws.cell(row=row, column=col_rank)
        cell_trimestre = ws.cell(row=row, column=col_trimestre)
        cell_status = ws.cell(row=row, column=col_status)
        copiar_estilo_celula(ref_cell_style, cell_trimestre)
        copiar_estilo_celula(ref_cell_style, cell_status)

        if str(rank_val).strip().upper() == "TOTAL" or data_val is None or bilheteria_val is None:
            continue

        cell_trimestre.value = calcular_trimestre(data_val)
        cell_status.value = (
            "Acima de $1B" if float(bilheteria_val) >= 1_000_000_000 else "Abaixo de $1B"
        )
        linhas_processadas += 1

    # Ajustar largura das novas colunas
    letra_trimestre = openpyxl.utils.get_column_letter(col_trimestre)
    letra_status = openpyxl.utils.get_column_letter(col_status)
    ws.column_dimensions[letra_trimestre].width = 23
    ws.column_dimensions[letra_status].width = 18

    wb.save(output_path)
    print(f"Arquivo enriquecido salvo em: {output_path}")
    print(f"Total de filmes processados: {linhas_processadas}")


if __name__ == "__main__":
    main()

