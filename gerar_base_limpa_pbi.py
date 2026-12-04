from pathlib import Path
import pandas as pd


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    input_path = base_dir / "filmes_mais_assistidos_2026.xlsx"
    if not input_path.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {input_path}")

    out_dir = base_dir / "powerbi_cinema_2026"
    out_dir.mkdir(parents=True, exist_ok=True)

    # Ler aba Base_Filmes_2026 ignorando a linha de totalização
    df = pd.read_excel(input_path, sheet_name="Base_Filmes_2026")
    df = df[df["Rank"].astype(str).str.strip().str.upper() != "TOTAL"].copy()
    df = df.dropna(subset=["Título (PT)", "Bilheteria Mundial (USD)"]).copy()

    # Tipagem explícita: inteiros, datas, texto e valores monetários
    df["Rank"] = pd.to_numeric(df["Rank"], errors="coerce").astype("int64")
    for col_txt in [
        "Título (PT)",
        "Título Original",
        "Distribuidora",
        "Gênero Completo",
        "Gênero Principal",
    ]:
        df[col_txt] = df[col_txt].astype(str).str.strip()

    df["Data Lançamento"] = pd.to_datetime(df["Data Lançamento"], errors="coerce")

    for col_num in [
        "Bilheteria Mundial (USD)",
        "Bilheteria EUA (USD)",
        "Bilheteria Internacional (USD)",
    ]:
        df[col_num] = pd.to_numeric(df[col_num], errors="coerce").astype("float64")

    # Recalcular percentuais como decimais (0.0 a 1.0) sem nulos
    df["% EUA"] = (
        df["Bilheteria EUA (USD)"] / df["Bilheteria Mundial (USD)"]
    ).round(6)
    df["% Internacional"] = (
        df["Bilheteria Internacional (USD)"] / df["Bilheteria Mundial (USD)"]
    ).round(6)

    # Colunas calculadas solicitadas
    df["Faixa_Bilheteria"] = df["Bilheteria Mundial (USD)"].apply(
        lambda v: "Clube US$ 1 Bi+" if v >= 1_000_000_000 else "Abaixo de US$ 1 Bi"
    )
    df["Trimestre"] = "Q" + df["Data Lançamento"].dt.quarter.astype(str)

    # Exportar CSV limpo (UTF-8 com BOM, datas ISO)
    csv_path = out_dir / "base_limpa_pbi.csv"
    df_csv = df.copy()
    df_csv["Data Lançamento"] = df_csv["Data Lançamento"].dt.strftime("%Y-%m-%d")
    df_csv.to_csv(csv_path, index=False, encoding="utf-8-sig")

    # Exportar XLSX limpo com formatação explícita para Power BI
    xlsx_path = out_dir / "base_limpa_pbi.xlsx"
    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, sheet_name="Base_Filmes_2026", index=False)
        ws = writer.sheets["Base_Filmes_2026"]

        # Aplicar formatos numéricos nas colunas
        for row in range(2, ws.max_row + 1):
            ws.cell(row=row, column=1).number_format = "0"
            ws.cell(row=row, column=7).number_format = "yyyy-mm-dd"
            for col_usd in (8, 9, 10):
                ws.cell(row=row, column=col_usd).number_format = "$#,##0"
            for col_pct in (11, 12):
                ws.cell(row=row, column=col_pct).number_format = "0.0%"

        for col in ws.columns:
            max_len = max(len(str(c.value or "")) for c in col)
            ws.column_dimensions[col[0].column_letter].width = min(max_len + 4, 42)

    print(f"Exportado: {csv_path} ({len(df)} linhas)")
    print(f"Exportado: {xlsx_path} ({len(df)} linhas)")


if __name__ == "__main__":
    main()

