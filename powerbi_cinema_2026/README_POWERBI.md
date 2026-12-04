# Guia de Arquitetura e Bookmarks — Power BI Cinema 2026

Este guia descreve como montar o dashboard executivo de bilheteria no **Power BI Desktop** em tela **16:9 (1280 × 720)** utilizando os arquivos da pasta `powerbi_cinema_2026/`.

---

## 1. Carga de Dados e Medidas

### Opção A — Carga Direta (Recomendada)
1. No Power BI Desktop, clique em **Página Inicial > Obter Dados > Pasta de Trabalho do Excel** (ou **Texto/CSV**).
2. Selecione `base_limpa_pbi.xlsx` (aba `Base_Filmes_2026`) ou `base_limpa_pbi.csv`.
3. Verifique na guia **Dados** que `Data Lançamento` está como **Data**, `Rank` como **Número Inteiro**, os valores em USD como **Moeda (`$`)** e `% EUA` / `% Internacional` como **Porcentagem**.

### Opção B — Conexão Dinâmica via Power Query M
1. Clique em **Obter Dados > Consulta Nula > Editor Avançado**.
2. Cole o conteúdo de `transformacao_power_query.m`, ajuste `CaminhoArquivo` se necessário e renomeie a consulta para `Base_Filmes_2026`.

### Criação das Medidas DAX
1. Na tabela `Base_Filmes_2026`, crie as medidas listadas em `medidas_dax.txt`.
2. Formatação recomendada:
   - `Bilheteria Mundial`, `Bilheteria EUA`, `Bilheteria Internacional`, `Ticket Médio`: **Moeda (`$ #,##0`)**
   - `Share Internacional %`, `Share EUA %`: **Porcentagem (`0,0%`)**
   - `Variação vs Média (%)`: **Porcentagem (`+0,0%;-0,0%;0,0%`)**
   - `Qtd Filmes Clube 1B`: **Número Inteiro (`#,##0`)**

---

## 2. Arquitetura e Disposição dos Visuais (Tela 16:9 — 1280 × 720)

Configure a página em **Formatar página > Configurações da tela > Tipo: 16:9 (1280 × 720)**.

```text
+-----------------------------------------------------------------------------------+
| TÍTULO: Box Office 2026 | Slicers: [Gênero] [Distribuidora] [Trimestre] | [🌙/☀️] |  y: 12..64
+---------------+---------------+---------------+---------------+-------------------+
| Bilheteria    | Ticket Médio  | Share Intl. % | Clube US$ 1B+ | Filme Líder       |  y: 76..166
| Mundial       |               |               |               |                   |
+---------------+---------------+---------------+---------------+-------------------+
|                                               |                                   |
|  BARRAS EMPILHADAS HORIZONTAIS (EUA vs Intl.) |  ROSCA (DONUT) POR GÊNERO         |  y: 180..430
|  Eixo Y: Título (PT)                          |  Legenda: Gênero Principal        |
|  Eixo X: Bilheteria EUA + Bilheteria Intl.    |  Valores: Bilheteria Mundial      |
+-----------------------------------------------+-----------------------------------+
|                                               |                                   |
|  COLUNAS AGRUPADAS POR DISTRIBUIDORA          |  TABELA DETALHADA + FORMATAÇÃO    |  y: 444..704
|  Eixo X: Distribuidora                        |  Rank, Título, Gênero, Faixa,     |
|  Eixo Y: Bilheteria Mundial                   |  Mundial, % Intl., Var. vs Média  |
+-----------------------------------------------+-----------------------------------+
```

### Detalhamento dos Visuais
1. **Cabeçalho (`y = 12, h = 52`):**
   - Caixa de texto com o título `"Box Office Analytics • Cinema 2026"`.
   - 3 Segmentações de Dados (estilo Suspenso/Dropdown): `Gênero Principal`, `Distribuidora` e `Trimestre`.
   - Botões de alternância de tema (Claro / Escuro) no canto superior direito.
2. **Faixa de KPIs no Topo (`y = 76, h = 90`):**
   - **Cartão 1:** `Bilheteria Mundial`
   - **Cartão 2:** `Ticket Médio`
   - **Cartão 3:** `Share Internacional %` (dica: adicione `Share EUA %` nas Dicas de Ferramenta)
   - **Cartão 4:** `Qtd Filmes Clube 1B`
   - **Cartão 5:** `Filme Líder`
3. **Gráfico de Barras Empilhadas Horizontais (`x = 16, y = 180, w = 680, h = 250`):**
   - **Eixo Y:** `Título (PT)` (ordenado por `Bilheteria Mundial` decrescente)
   - **Eixo X:** `Bilheteria EUA` (`#3B82F6` / `#2563EB`) e `Bilheteria Internacional` (`#F59E0B` / `#D97706`)
4. **Gráfico de Rosca por Gênero (`x = 712, y = 180, w = 552, h = 250`):**
   - **Legenda:** `Gênero Principal`
   - **Valores:** `Bilheteria Mundial`
5. **Gráfico de Colunas por Distribuidora (`x = 16, y = 444, w = 520, h = 260`):**
   - **Eixo X:** `Distribuidora`
   - **Eixo Y:** `Bilheteria Mundial`
6. **Tabela com Formatação Condicional (`x = 552, y = 444, w = 712, h = 260`):**
   - **Colunas:** `Rank`, `Título (PT)`, `Gênero Principal`, `Faixa_Bilheteria`, `Bilheteria Mundial`, `% Internacional`, `Variação vs Média (%)`.
   - **Formatação Condicional recomendada:**
     - Em `Bilheteria Mundial`: **Barras de dados** em azul (`#3B82F6`).
     - Em `Variação vs Média (%)`: **Cor da fonte** com regra (`>= 0` em verde `#10B981`, `< 0` em vermelho `#EF4444`).
     - Em `% Internacional`: **Cor da tela de fundo** ou **Ícones** destacando filmes acima de `65%`.

---

## 3. Como Configurar Alternância entre Tema Claro e Escuro com Bookmarks

1. **Importe o tema base:** em **Exibição > Temas > Procurar temas**, importe `tema_cinema_dark.json` (ou `tema_cinema_light.json` conforme o padrão inicial desejado).
2. **Crie os dois conjuntos visuais (ou cartões de fundo):**
   - Como o Power BI Desktop não troca o arquivo JSON de tema dinamicamente via Bookmark, a técnica profissional recomendada é agrupar os elementos estilizados de cada tema no **Painel de Seleção** (`Exibição > Seleção`):
     - Grupo **`Grupo_Dark`** (fundo `#0F172A`, cartões `#1E293B`, textos `#F8FAFC` e botão **"☀️ Modo Claro"** visível).
     - Grupo **`Grupo_Light`** (fundo `#F8FAFC`, cartões `#FFFFFF`, textos `#0F172A` e botão **"🌙 Modo Escuro"** visível).
   - *Alternativa enxuta:* usar **duas páginas** (`Visão Geral - Dark` usando `tema_cinema_dark.json` e `Visão Geral - Light` usando `tema_cinema_light.json` ou formatação manual) conectadas por Bookmarks de página.
3. **Crie os Indicadores (Bookmarks):**
   - Abra **Exibição > Indicadores (Bookmarks)**.
   - Deixe apenas `Grupo_Dark` visível (oculte `Grupo_Light`), clique em **Adicionar**, renomeie para **`Tema_Dark`** e desmarque **Dados** (mantenha **Exibição** marcada para preservar os filtros do usuário ao trocar de tema!).
   - Inverta a visibilidade (oculte `Grupo_Dark`, mostre `Grupo_Light`), clique em **Adicionar**, renomeie para **`Tema_Light`** e também desmarque **Dados**.
4. **Vincule aos Botões:**
   - No botão **"☀️ Modo Claro"** (visível no modo escuro): **Ação > Tipo: Indicador > Indicador: `Tema_Light`**.
   - No botão **"🌙 Modo Escuro"** (visível no modo claro): **Ação > Tipo: Indicador > Indicador: `Tema_Dark`**.

