from pathlib import Path
import pandas as pd


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    input_path = base_dir / "filmes_mais_assistidos_2026.xlsx"
    if not input_path.exists():
        raise FileNotFoundError(f"Arquivo não encontrado: {input_path}")

    out_dir = base_dir / "powerbi_cinema_2026"
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Ler aba Base_Filmes_2026 ignorando a linha TOTAL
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
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # 2. Recalcular percentuais e adicionar colunas executivas
    df["% EUA"] = (df["Bilheteria EUA (USD)"] / df["Bilheteria Mundial (USD)"]).round(4)
    df["% Internacional"] = (
        df["Bilheteria Internacional (USD)"] / df["Bilheteria Mundial (USD)"]
    ).round(4)
    df["Trimestre_Lancamento"] = "Q" + df["Data Lançamento"].dt.quarter.astype(str)
    df["Mes_Lancamento"] = df["Data Lançamento"].dt.month
    df["Status_Bilhao"] = df["Bilheteria Mundial (USD)"].apply(
        lambda v: "Acima de $1B" if v >= 1_000_000_000 else "Abaixo de $1B"
    )
    df["Mercado_Dominante"] = df["% Internacional"].apply(
        lambda p: "Internacional (>65%)"
        if p > 0.65
        else ("Internacional" if p >= 0.5 else "Doméstico (EUA)")
    )

    # Exportar CSV (UTF-8 com BOM para compatibilidade direta no Power BI / Excel)
    csv_path = out_dir / "base_filmes_2026_limpa.csv"
    df_csv = df.copy()
    df_csv["Data Lançamento"] = df_csv["Data Lançamento"].dt.strftime("%Y-%m-%d")
    df_csv.to_csv(csv_path, index=False, encoding="utf-8-sig")

    # Exportar XLSX limpo
    xlsx_path = out_dir / "base_filmes_2026_limpa.xlsx"
    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, sheet_name="Base_Filmes_2026", index=False)

    # 3. Gerar tabela Dim_Calendario_2026 para inteligência de tempo no Power BI
    datas = pd.date_range("2026-01-01", "2026-12-31", freq="D")
    meses_pt = {
        1: "Janeiro",
        2: "Fevereiro",
        3: "Março",
        4: "Abril",
        5: "Maio",
        6: "Junho",
        7: "Julho",
        8: "Agosto",
        9: "Setembro",
        10: "Outubro",
        11: "Novembro",
        12: "Dezembro",
    }
    df_cal = pd.DataFrame(
        {
            "Data": datas.strftime("%Y-%m-%d"),
            "Ano": datas.year,
            "Mes_Num": datas.month,
            "Mes_Nome": [meses_pt[m] for m in datas.month],
            "Mes_Ano": [f"{meses_pt[m][:3]}/{y}" for m, y in zip(datas.month, datas.year)],
            "Trimestre": "Q" + datas.quarter.astype(str),
            "Semestre": ["S1" if m <= 6 else "S2" for m in datas.month],
        }
    )
    cal_csv_path = out_dir / "dim_calendario_2026.csv"
    df_cal.to_csv(cal_csv_path, index=False, encoding="utf-8-sig")

    print(f"Arquivos gerados em: {out_dir}")
    print(f"- {csv_path.name}: {len(df)} filmes")
    print(f"- {xlsx_path.name}: {len(df)} filmes")
    print(f"- {cal_csv_path.name}: {len(df_cal)} dias")


if __name__ == "__main__":
    main()

