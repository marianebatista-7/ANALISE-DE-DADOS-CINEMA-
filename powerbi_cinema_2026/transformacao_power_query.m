// ============================================================================
// Script Power Query M — Base_Filmes_2026
// Colar em: Página Inicial > Obter Dados > Consulta Nula > Editor Avançado
// ============================================================================
let
    CaminhoArquivo = "D:\MARIANE\Trabalho para entrega\filmes_mais_assistidos_2026.xlsx",
    Fonte = Excel.Workbook(File.Contents(CaminhoArquivo), null, true),
    Base_Filmes_2026_Sheet = Fonte{[Item="Base_Filmes_2026", Kind="Sheet"]}[Data],
    #"Cabeçalhos Promovidos" = Table.PromoteHeaders(Base_Filmes_2026_Sheet, [PromoteAllScalars=true]),

    // Limpeza de nulos e remoção da linha de totalização (TOTAL)
    #"Linhas Validacao" = Table.SelectRows(
        #"Cabeçalhos Promovidos",
        each [Rank] <> null
            and Text.Upper(Text.Trim(Text.From([Rank]))) <> "TOTAL"
            and [#"Título (PT)"] <> null
            and Text.Trim(Text.From([#"Título (PT)"])) <> ""
            and [#"Bilheteria Mundial (USD)"] <> null
    ),

    // Remover colunas de fórmula sem cache para recalcular com precisão
    #"Colunas Antigas Removidas" = Table.RemoveColumns(#"Linhas Validacao", {"% EUA", "% Internacional"}),

    // Tipagem explícita das colunas originais
    #"Tipo Alterado" = Table.TransformColumnTypes(
        #"Colunas Antigas Removidas",
        {
            {"Rank", Int64.Type},
            {"Título (PT)", type text},
            {"Título Original", type text},
            {"Distribuidora", type text},
            {"Gênero Completo", type text},
            {"Gênero Principal", type text},
            {"Data Lançamento", type date},
            {"Bilheteria Mundial (USD)", Currency.Type},
            {"Bilheteria EUA (USD)", Currency.Type},
            {"Bilheteria Internacional (USD)", Currency.Type}
        }
    ),

    // Recálculo seguro dos percentuais
    #"% EUA Calculado" = Table.AddColumn(
        #"Tipo Alterado",
        "% EUA",
        each [#"Bilheteria EUA (USD)"] / [#"Bilheteria Mundial (USD)"],
        Percentage.Type
    ),
    #"% Internacional Calculado" = Table.AddColumn(
        #"% EUA Calculado",
        "% Internacional",
        each [#"Bilheteria Internacional (USD)"] / [#"Bilheteria Mundial (USD)"],
        Percentage.Type
    ),

    // Colunas calculadas solicitadas: Faixa_Bilheteria e Trimestre
    #"Faixa_Bilheteria Adicionada" = Table.AddColumn(
        #"% Internacional Calculado",
        "Faixa_Bilheteria",
        each if [#"Bilheteria Mundial (USD)"] >= 1000000000 then "Clube US$ 1 Bi+" else "Abaixo de US$ 1 Bi",
        type text
    ),
    #"Trimestre Adicionado" = Table.AddColumn(
        #"Faixa_Bilheteria Adicionada",
        "Trimestre",
        each "Q" & Text.From(Date.QuarterOfYear([#"Data Lançamento"])),
        type text
    )
in
    #"Trimestre Adicionado"

