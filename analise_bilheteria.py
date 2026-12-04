from pathlib import Path
import pandas as pd


def main() -> None:
    base_dir = Path(__file__).resolve().parent
    excel_path = base_dir / "base de dados" / "filmes_mais_assistidos_2026.xlsx"
    output_md_path = base_dir / "analise_bilheteria.md"

    # Leitura da aba Base_Filmes_2026
    df = pd.read_excel(excel_path, sheet_name="Base_Filmes_2026")

    # Ignorar a linha de totalização no final (Rank == 'TOTAL' ou título ausente)
    df = df[df["Rank"].astype(str).str.strip().str.upper() != "TOTAL"].copy()
    df = df.dropna(subset=["Título (PT)", "Bilheteria Mundial (USD)"]).copy()

    # Garantir tipos numéricos nas colunas financeiras
    colunas_numericas = [
        "Bilheteria Mundial (USD)",
        "Bilheteria EUA (USD)",
        "Bilheteria Internacional (USD)",
    ]
    for col in colunas_numericas:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Calcular % Internacional diretamente a partir dos valores em USD
    df["% Internacional Calculado"] = (
        df["Bilheteria Internacional (USD)"] / df["Bilheteria Mundial (USD)"]
    ) * 100

    # Estatísticas de bilheteria mundial por gênero principal
    stats_genero = (
        df.groupby("Gênero Principal", as_index=False)["Bilheteria Mundial (USD)"]
        .agg(
            Quantidade="count",
            Media="mean",
            Mediana="median",
            Desvio_Padrao="std",
        )
        .sort_values(by="Media", ascending=False)
    )

    # Filmes com mais de 65% da receita vinda do mercado internacional
    filmes_intl_65 = df[df["% Internacional Calculado"] > 65].sort_values(
        by="% Internacional Calculado", ascending=False
    )

    # Formatação de moeda e percentual para o relatório Markdown
    def fmt_usd(valor: float) -> str:
        if pd.isna(valor):
            return "N/A (apenas 1 filme)"
        return f"US$ {valor:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")

    def fmt_pct(valor: float) -> str:
        return f"{valor:.2f}%".replace(".", ",")

    linhas_md = [
        "# Análise de Bilheteria — Filmes Mais Assistidos 2026",
        "",
        f"**Fonte:** `{excel_path.name}` (aba `Base_Filmes_2026`)  ",
        f"**Total de filmes analisados:** {len(df)} (linha `TOTAL` ignorada)",
        "",
        "---",
        "",
        "## 1. Estatísticas de Bilheteria Mundial por Gênero Principal",
        "",
        "| Gênero Principal | Qtd. Filmes | Média (USD) | Mediana (USD) | Desvio Padrão (USD) |",
        "| :--- | :---: | ---: | ---: | ---: |",
    ]

    for _, row in stats_genero.iterrows():
        linhas_md.append(
            f"| {row['Gênero Principal']} | {int(row['Quantidade'])} | "
            f"{fmt_usd(row['Media'])} | {fmt_usd(row['Mediana'])} | {fmt_usd(row['Desvio_Padrao'])} |"
        )

    linhas_md.extend(
        [
            "",
            "> **Nota:** O desvio padrão amostral (`ddof=1`) retorna `N/A` para gêneros com apenas 1 filme na amostra.",
            "",
            "---",
            "",
            "## 2. Filmes com Mais de 65% da Receita no Mercado Internacional",
            "",
            f"Foram identificados **{len(filmes_intl_65)}** filmes com participação internacional superior a 65% da bilheteria mundial:",
            "",
            "| Rank | Título (PT) | Gênero Principal | Bilheteria Mundial (USD) | Bilheteria Internacional (USD) | % Internacional |",
            "| :---: | :--- | :--- | ---: | ---: | ---: |",
        ]
    )

    for _, row in filmes_intl_65.iterrows():
        linhas_md.append(
            f"| {int(row['Rank'])} | {row['Título (PT)']} | {row['Gênero Principal']} | "
            f"{fmt_usd(row['Bilheteria Mundial (USD)'])} | "
            f"{fmt_usd(row['Bilheteria Internacional (USD)'])} | "
            f"{fmt_pct(row['% Internacional Calculado'])} |"
        )

    linhas_md.append("")
    output_md_path.write_text("\n".join(linhas_md), encoding="utf-8")

    print(f"Relatório gerado com sucesso em: {output_md_path}")
    print("\n--- Estatísticas por Gênero Principal ---")
    print(stats_genero.to_string(index=False))
    print("\n--- Filmes com > 65% de Receita Internacional ---")
    print(
        filmes_intl_65[
            ["Rank", "Título (PT)", "Gênero Principal", "% Internacional Calculado"]
        ].to_string(index=False)
    )


if __name__ == "__main__":
    main()

