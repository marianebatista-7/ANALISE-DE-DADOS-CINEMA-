// ============================================================================
// Script Power Query (M) — Base_Filmes_2026
// Como usar no Power BI Desktop:
//   1. Página Inicial > Obter Dados > Consulta Nula (Blank Query)
//   2. Abra o Editor Avançado (Advanced Editor) e cole este código
//   3. Ajuste o caminho do arquivo Excel abaixo se necessário
// ============================================================================
let
    CaminhoArquivo = "D:\MARIANE\Trabalho para entrega\filmes_mais_assistidos_2026.xlsx",
    Fonte = Excel.Workbook(File.Contents(CaminhoArquivo), null, true),
    Base_Filmes_2026_Sheet = Fonte{[Item="Base_Filmes_2026", Kind="Sheet"]}[Data],
    #"Cabeçalhos Promovidos" = Table.PromoteHeaders(Base_Filmes_2026_Sheet, [PromoteAllScalars=true]),

    // Ignorar a linha TOTAL no final e registros sem título
    #"Linhas Filtradas" = Table.SelectRows(
        #"Cabeçalhos Promovidos",
        each Text.Upper(Text.Trim(Text.From([Rank]))) <> "TOTAL" and [#"Título (PT)"] <> null
    ),

    // Remover colunas de fórmula não em cache para recalcular com precisão
    #"Colunas Removidas" = Table.RemoveColumns(#"Linhas Filtradas", {"% EUA", "% Internacional"}),

    // Tipagem explícita das colunas
    #"Tipo Alterado" = Table.TransformColumnTypes(
        #"Colunas Removidas",
        {
            {"Rank", Int64.Type},
            {"Título (PT)", type text},
            {"Título Original", type text},
            {"Distribuidora", type text},
            {"Gênero Completo", type text},
            {"Gênero Principal", type text},
            {"Data Lançamento", type date},
            {"Bilheteria Mundial (USD)", type number},
            {"Bilheteria EUA (USD)", type number},
            {"Bilheteria Internacional (USD)", type number}
        }
    ),

    // Colunas calculadas executivas
    #"% EUA Adicionado" = Table.AddColumn(
        #"Tipo Alterado",
        "% EUA",
        each [#"Bilheteria EUA (USD)"] / [#"Bilheteria Mundial (USD)"],
        Percentage.Type
    ),
    #"% Internacional Adicionado" = Table.AddColumn(
        #"% EUA Adicionado",
        "% Internacional",
        each [#"Bilheteria Internacional (USD)"] / [#"Bilheteria Mundial (USD)"],
        Percentage.Type
    ),
    #"Trimestre Adicionado" = Table.AddColumn(
        #"% Internacional Adicionado",
        "Trimestre_Lancamento",
        each "Q" & Text.From(Date.QuarterOfYear([#"Data Lançamento"])),
        type text
    ),
    #"Status Bilhao Adicionado" = Table.AddColumn(
        #"Trimestre Adicionado",
        "Status_Bilhao",
        each if [#"Bilheteria Mundial (USD)"] >= 1000000000 then "Acima de $1B" else "Abaixo de $1B",
        type text
    )
in
    #"Status Bilhao Adicionado"

