# Pacote Power BI Desktop — Cinema Executivo 2026

Este pacote contém todos os arquivos necessários para importar os dados da aba `Base_Filmes_2026` (sem a linha `TOTAL`) e montar um dashboard executivo no **Power BI Desktop**.

---

## Conteúdo da Pasta `powerbi_cinema_2026/`

| Arquivo | Descrição |
| :--- | :--- |
| `base_filmes_2026_limpa.csv` | Base tratada em UTF-8 (15 filmes, sem linha `TOTAL`, com `% EUA`, `% Internacional`, `Trimestre_Lancamento`, `Mes_Lancamento`, `Status_Bilhao` e `Mercado_Dominante`). |
| `base_filmes_2026_limpa.xlsx` | Versão Excel da base tratada (aba `Base_Filmes_2026`). |
| `dim_calendario_2026.csv` | Tabela dimensão calendário (01/01/2026 a 31/12/2026) para análises temporais. |
| `power_query_m.pq` | Script Power Query (M) pronto para conectar diretamente ao arquivo original `filmes_mais_assistidos_2026.xlsx`. |
| `medidas_dax.dax` | Medidas DAX prontas (receita total, ticket médio, mediana, participação %, filmes > $1B, filme líder). |
| `tema_cinema_executivo.json` | Tema visual escuro executivo (azul elétrico e dourado) para importar no Power BI Desktop. |

---

## Passo a Passo de Montagem no Power BI Desktop

### 1. Importar os Dados (escolha uma opção)
- **Opção A (Mais rápida — arquivos limpos):**
  1. Em **Página Inicial > Obter Dados > Texto/CSV** (ou **Pasta de Trabalho do Excel**), selecione `base_filmes_2026_limpa.csv` (ou `base_filmes_2026_limpa.xlsx`).
  2. Importe também `dim_calendario_2026.csv` e, na guia **Modelo**, relacione `dim_calendario_2026[Data]` (1) → `Base_Filmes_2026[Data Lançamento]` (*).
- **Opção B (Conexão direta com o Excel original via Power Query M):**
  1. Em **Página Inicial > Obter Dados > Consulta Nula**.
  2. Abra **Editor Avançado**, cole o conteúdo de `power_query_m.pq` e renomeie a consulta para `Base_Filmes_2026`.

### 2. Aplicar o Tema Executivo
1. Acesse **Exibição > Temas** (seta suspensa) **> Procurar temas**.
2. Selecione `tema_cinema_executivo.json`.

### 3. Criar as Medidas DAX
1. Na tabela `Base_Filmes_2026`, clique em **Nova medida** e cole as fórmulas de `medidas_dax.dax`.
2. Formate as medidas monetárias como **Moeda (`$`)** com `0` casas decimais e as medidas de participação (`% Participacao EUA` e `% Participacao Internacional`) como **Porcentagem (`0,0%`)**.

### 4. Layout Sugerido do Dashboard Executivo (`1280 × 720`)
- **Topo (4 Cartões de KPI):**
  - `Bilheteria Mundial Total`
  - `Ticket Medio por Filme`
  - `% Participacao Internacional`
  - `Filme Lider` (com `Receita Filme Lider` no subtítulo/dica)
- **Lateral Esquerda (Segmentações de Dados / Slicers):**
  - `Gênero Principal`
  - `Distribuidora`
  - `Trimestre_Lancamento`
  - `Status_Bilhao`
- **Área Central Superior (Gráficos):**
  - **Gráfico de Barras Empilhadas:** Eixo Y = `Título (PT)`, Eixo X = `Bilheteria EUA Total` e `Bilheteria Internacional Total`.
  - **Gráfico de Rosca:** Legenda = `Gênero Principal`, Valores = `Bilheteria Mundial Total`.
- **Área Central Inferior (Tabela Detalhada):**
  - Colunas: `Rank`, `Título (PT)`, `Distribuidora`, `Gênero Principal`, `Trimestre_Lancamento`, `Status_Bilhao`, `Bilheteria EUA (USD)`, `Bilheteria Internacional (USD)`, `Bilheteria Mundial (USD)` e `% Internacional`.

