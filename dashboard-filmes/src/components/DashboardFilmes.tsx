"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Film,
  Globe2,
  TrendingUp,
  Trophy,
  Filter,
  RotateCcw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Sun,
  Moon,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { FILMES_2026, Filme } from "../data/filmes2026";
import { useAnimatedNumber } from "../hooks/useAnimatedNumber";
import FilmeModal from "./FilmeModal";

type SortKey =
  | "rank"
  | "tituloPt"
  | "distribuidora"
  | "generoPrincipal"
  | "diretor"
  | "bilheteriaEua"
  | "bilheteriaInternacional"
  | "bilheteriaMundial"
  | "pctInternacional";

type SortDirection = "asc" | "desc";

const GENRE_COLORS: Record<string, string> = {
  Ação: "#3b82f6",
  Aventura: "#f59e0b",
  Animação: "#06b6d4",
  Biografia: "#eab308",
  Comédia: "#ec4899",
  "Ficção Científica": "#6366f1",
  Esporte: "#10b981",
  Terror: "#ef4444",
};

const FALLBACK_COLORS = [
  "#3b82f6",
  "#f59e0b",
  "#10b981",
  "#06b6d4",
  "#6366f1",
  "#ec4899",
  "#ef4444",
  "#8b5cf6",
];

function formatUsdCompact(value: number): string {
  if (value >= 1_000_000_000) {
    return `US$ ${(value / 1_000_000_000).toFixed(2).replace(".", ",")} bi`;
  }
  if (value >= 1_000_000) {
    return `US$ ${(value / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  }
  if (value === 0) return "US$ 0";
  return `US$ ${Math.round(value).toLocaleString("pt-BR")}`;
}

function formatUsdFull(value: number): string {
  return `US$ ${Math.round(value).toLocaleString("pt-BR")}`;
}

interface BarTooltipProps {
  active?: boolean;
  isDark: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    payload?: {
      tituloPt: string;
      distribuidora: string;
      bilheteriaMundial: number;
      pctEua: number;
      pctInternacional: number;
    };
  }>;
}

function StackedBarTooltip({ active, payload, isDark }: BarTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div
      className={`rounded-xl border p-3.5 text-xs shadow-xl backdrop-blur-md ${
        isDark
          ? "border-zinc-700 bg-zinc-900/95 text-zinc-100"
          : "border-slate-200 bg-white/95 text-slate-900"
      }`}
    >
      <p className="text-sm font-semibold">{item.tituloPt}</p>
      <p
        className={`mb-2 ${isDark ? "text-zinc-400" : "text-slate-500"}`}
      >
        {item.distribuidora}
      </p>
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const isEua = entry.name?.includes("EUA");
          const pct = isEua ? item.pctEua : item.pctInternacional;
          return (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.name}:
              </span>
              <span className="font-mono font-medium">
                {formatUsdFull(Number(entry.value ?? 0))} (
                {pct.toFixed(1).replace(".", ",")}%)
              </span>
            </div>
          );
        })}
        <div
          className={`mt-1.5 flex items-center justify-between gap-4 border-t pt-1.5 ${
            isDark ? "border-zinc-700" : "border-slate-200"
          }`}
        >
          <span>Total Mundial:</span>
          <span
            className={`font-mono font-semibold ${
              isDark ? "text-amber-400" : "text-blue-600"
            }`}
          >
            {formatUsdFull(item.bilheteriaMundial)}
          </span>
        </div>
      </div>
    </div>
  );
}

interface DonutTooltipProps {
  active?: boolean;
  isDark: boolean;
  totalReceita: number;
  payload?: Array<{
    name?: string;
    value?: number;
    payload?: {
      genero: string;
      receita: number;
      qtd: number;
      color: string;
    };
  }>;
}

function DonutTooltip({
  active,
  payload,
  isDark,
  totalReceita,
}: DonutTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  const share = totalReceita > 0 ? (item.receita / totalReceita) * 100 : 0;

  return (
    <div
      className={`rounded-xl border p-3 text-xs shadow-xl backdrop-blur-md ${
        isDark
          ? "border-zinc-700 bg-zinc-900/95 text-zinc-100"
          : "border-slate-200 bg-white/95 text-slate-900"
      }`}
    >
      <div className="mb-1 flex items-center gap-2 font-semibold">
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: item.color }}
        />
        {item.genero}
      </div>
      <p className="font-mono font-medium">{formatUsdFull(item.receita)}</p>
      <p className={isDark ? "text-zinc-400" : "text-slate-500"}>
        {share.toFixed(1).replace(".", ",")}% da receita • {item.qtd}{" "}
        {item.qtd === 1 ? "filme" : "filmes"}
      </p>
    </div>
  );
}

export default function DashboardFilmes() {
  const [isDark, setIsDark] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGeneros, setSelectedGeneros] = useState<string[]>([]);
  const [selectedDistribuidora, setSelectedDistribuidora] =
    useState<string>("Todas");
  const [minBilheteria, setMinBilheteria] = useState<number>(0);

  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [filmeSelecionado, setFilmeSelecionado] = useState<Filme | null>(null);

  const distribuidoras = useMemo(() => {
    const unique = Array.from(
      new Set(FILMES_2026.map((f) => f.distribuidora))
    ).sort((a, b) => a.localeCompare(b, "pt-BR"));
    return ["Todas", ...unique];
  }, []);

  const generosDisponiveis = useMemo(() => {
    return Array.from(new Set(FILMES_2026.map((f) => f.generoPrincipal))).sort(
      (a, b) => a.localeCompare(b, "pt-BR")
    );
  }, []);

  // Filmes filtrados pelos controles (exceto gênero, usado opcionalmente, ou todos os filtros)
  const filmesFiltrados = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FILMES_2026.filter((filme) => {
      const matchSearch =
        !q ||
        filme.tituloPt.toLowerCase().includes(q) ||
        filme.tituloOriginal.toLowerCase().includes(q);
      const matchGenero =
        selectedGeneros.length === 0 ||
        selectedGeneros.includes(filme.generoPrincipal);
      const matchDistribuidora =
        selectedDistribuidora === "Todas" ||
        filme.distribuidora === selectedDistribuidora;
      const matchMinBilheteria = filme.bilheteriaMundial >= minBilheteria;
      return (
        matchSearch &&
        matchGenero &&
        matchDistribuidora &&
        matchMinBilheteria
      );
    });
  }, [searchQuery, selectedGeneros, selectedDistribuidora, minBilheteria]);

  const filmesOrdenados = useMemo(() => {
    const copy = [...filmesFiltrados];
    copy.sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      let comp = 0;
      if (typeof valA === "number" && typeof valB === "number") {
        comp = valA - valB;
      } else {
        comp = String(valA).localeCompare(String(valB), "pt-BR");
      }
      return sortDirection === "asc" ? comp : -comp;
    });
    return copy;
  }, [filmesFiltrados, sortKey, sortDirection]);

  const kpis = useMemo(() => {
    if (filmesFiltrados.length === 0) {
      return {
        totalMundial: 0,
        ticketMedio: 0,
        pctInternacional: 0,
        lider: null as Filme | null,
      };
    }
    const totalMundial = filmesFiltrados.reduce(
      (acc, f) => acc + f.bilheteriaMundial,
      0
    );
    const totalInternacional = filmesFiltrados.reduce(
      (acc, f) => acc + f.bilheteriaInternacional,
      0
    );
    const ticketMedio = totalMundial / filmesFiltrados.length;
    const pctInternacional = (totalInternacional / totalMundial) * 100;
    const lider = filmesFiltrados.reduce((best, curr) =>
      curr.bilheteriaMundial > best.bilheteriaMundial ? curr : best
    );

    return {
      totalMundial,
      ticketMedio,
      pctInternacional,
      lider,
    };
  }, [filmesFiltrados]);

  // Valores animados para os KPIs
  const animTotalMundial = useAnimatedNumber(kpis.totalMundial);
  const animTicketMedio = useAnimatedNumber(kpis.ticketMedio);
  const animPctIntl = useAnimatedNumber(kpis.pctInternacional);
  const animLiderValor = useAnimatedNumber(kpis.lider?.bilheteriaMundial ?? 0);

  // Dados para o Gráfico de Barras Empilhadas Horizontais
  const barChartData = useMemo(() => {
    return [...filmesFiltrados]
      .sort((a, b) => b.bilheteriaMundial - a.bilheteriaMundial)
      .map((f) => ({
        ...f,
        nomeCurto:
          f.tituloPt.length > 22 ? `${f.tituloPt.slice(0, 21)}…` : f.tituloPt,
      }));
  }, [filmesFiltrados]);

  // Dados para o Gráfico de Rosca (agrupados por Gênero Principal, mantendo todos os gêneros do recorte de busca/distribuidora/slider para permitir alternar seleção na rosca)
  const donutData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseSemGenero = FILMES_2026.filter((filme) => {
      const matchSearch =
        !q ||
        filme.tituloPt.toLowerCase().includes(q) ||
        filme.tituloOriginal.toLowerCase().includes(q);
      const matchDistribuidora =
        selectedDistribuidora === "Todas" ||
        filme.distribuidora === selectedDistribuidora;
      const matchMinBilheteria = filme.bilheteriaMundial >= minBilheteria;
      return matchSearch && matchDistribuidora && matchMinBilheteria;
    });

    const map = new Map<string, { receita: number; qtd: number }>();
    for (const f of baseSemGenero) {
      const prev = map.get(f.generoPrincipal) ?? { receita: 0, qtd: 0 };
      map.set(f.generoPrincipal, {
        receita: prev.receita + f.bilheteriaMundial,
        qtd: prev.qtd + 1,
      });
    }

    return Array.from(map.entries())
      .map(([genero, info], idx) => ({
        genero,
        receita: info.receita,
        qtd: info.qtd,
        color:
          GENRE_COLORS[genero] ??
          FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
      }))
      .sort((a, b) => b.receita - a.receita);
  }, [searchQuery, selectedDistribuidora, minBilheteria]);

  const totalDonutReceita = useMemo(
    () => donutData.reduce((acc, d) => acc + d.receita, 0),
    [donutData]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedGeneros.length > 0 ||
    selectedDistribuidora !== "Todas" ||
    minBilheteria > 0;

  function toggleGenero(genero: string) {
    setSelectedGeneros((prev) =>
      prev.includes(genero)
        ? prev.filter((g) => g !== genero)
        : [...prev, genero]
    );
  }

  function resetFilters() {
    setSearchQuery("");
    setSelectedGeneros([]);
    setSelectedDistribuidora("Todas");
    setMinBilheteria(0);
  }

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDirection(
        key === "rank" ||
          key === "tituloPt" ||
          key === "distribuidora" ||
          key === "generoPrincipal" ||
          key === "diretor"
          ? "asc"
          : "desc"
      );
    }
  }

  function renderSortIcon(key: SortKey) {
    if (sortKey !== key) {
      return (
        <ArrowUpDown
          className={`h-3.5 w-3.5 ${
            isDark ? "text-zinc-500" : "text-slate-400"
          }`}
        />
      );
    }
    const activeColor = isDark ? "text-amber-400" : "text-blue-600";
    return sortDirection === "asc" ? (
      <ArrowUp className={`h-3.5 w-3.5 ${activeColor}`} />
    ) : (
      <ArrowDown className={`h-3.5 w-3.5 ${activeColor}`} />
    );
  }

  // Tokens de tema para manter consistência visual
  const pageBg = isDark
    ? "bg-zinc-950 text-zinc-100"
    : "bg-[#F8FAFC] text-slate-900";
  const cardSurface = isDark
    ? "border-zinc-800/90 bg-zinc-900/70 backdrop-blur-md shadow-lg shadow-black/20"
    : "border-slate-200/90 bg-white shadow-sm";
  const mutedText = isDark ? "text-zinc-400" : "text-slate-500";
  const axisTickColor = isDark ? "#a1a1aa" : "#475569";
  const gridStrokeColor = isDark ? "#27272a" : "#e2e8f0";
  const barEuaColor = isDark ? "#38bdf8" : "#2563eb";
  const barIntlColor = isDark ? "#f59e0b" : "#d97706";

  const barChartHeight = Math.max(320, barChartData.length * 36 + 60);

  return (
    <div className={`min-h-screen transition-colors duration-300 ${pageBg}`}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Cabeçalho com Alternância de Tema */}
        <header
          className={`mb-8 flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between ${
            isDark ? "border-zinc-800" : "border-slate-200"
          }`}
        >
          <div>
            <div
              className={`mb-2 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                isDark
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                  : "border-blue-200 bg-blue-50 text-blue-700"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Box Office Analytics • Cinema Mundial 2026
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Dashboard de Bilheteria Cinematográfica
            </h1>
            <p className={`mt-1 text-sm ${mutedText}`}>
              Explore receitas domésticas e internacionais, filtre por gênero ou
              estúdio e clique em qualquer filme para abrir o Raio-X completo.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={
                isDark ? "Ativar Modo Claro" : "Ativar Modo Escuro"
              }
              className={`group relative inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                isDark
                  ? "border-zinc-700 bg-zinc-900 text-amber-300 hover:border-amber-500/50 hover:bg-zinc-800"
                  : "border-slate-200 bg-white text-slate-700 shadow-sm hover:border-blue-300 hover:bg-slate-50"
              }`}
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <Sun
                  className={`absolute h-4 w-4 text-amber-500 transition-all duration-300 ${
                    isDark
                      ? "rotate-90 scale-0 opacity-0"
                      : "rotate-0 scale-100 opacity-100"
                  }`}
                />
                <Moon
                  className={`absolute h-4 w-4 text-sky-400 transition-all duration-300 ${
                    isDark
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-90 scale-0 opacity-0"
                  }`}
                />
              </span>
              <span>{isDark ? "Modo Escuro" : "Modo Claro"}</span>
            </button>
          </div>
        </header>

        {/* Barra de Controles e Filtros em Tempo Real */}
        <section
          aria-label="Filtros e busca em tempo real"
          className={`mb-8 rounded-2xl border p-5 transition-colors duration-300 ${cardSurface}`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div
              className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${mutedText}`}
            >
              <Filter
                className={`h-3.5 w-3.5 ${
                  isDark ? "text-sky-400" : "text-blue-600"
                }`}
              />
              Filtros e Busca em Tempo Real
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  isDark
                    ? "border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-800"
                    : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpar filtros
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* Busca instantânea */}
            <div>
              <label
                htmlFor="busca-titulo"
                className="mb-1.5 block text-xs font-medium"
              >
                Buscar por Título
              </label>
              <div className="relative">
                <Search
                  className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${mutedText}`}
                />
                <input
                  id="busca-titulo"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Ex: A Odisseia, Homem-Aranha..."
                  className={`w-full rounded-xl border py-2.5 pl-9 pr-3.5 text-sm outline-none transition ${
                    isDark
                      ? "border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                      : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                  }`}
                />
              </div>
            </div>

            {/* Distribuidora */}
            <div>
              <label
                htmlFor="filtro-distribuidora"
                className="mb-1.5 block text-xs font-medium"
              >
                Distribuidora
              </label>
              <select
                id="filtro-distribuidora"
                value={selectedDistribuidora}
                onChange={(e) => setSelectedDistribuidora(e.target.value)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                  isDark
                    ? "border-zinc-700 bg-zinc-950 text-zinc-100 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    : "border-slate-200 bg-slate-50 text-slate-900 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20"
                }`}
              >
                {distribuidoras.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist === "Todas" ? "Todas as distribuidoras" : dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Range Slider de Bilheteria Mínima */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                <label
                  htmlFor="slider-bilheteria"
                  className="flex items-center gap-1.5"
                >
                  <SlidersHorizontal
                    className={`h-3.5 w-3.5 ${
                      isDark ? "text-amber-400" : "text-blue-600"
                    }`}
                  />
                  Bilheteria Mundial Mínima
                </label>
                <span
                  className={`font-mono font-semibold ${
                    isDark ? "text-amber-400" : "text-blue-600"
                  }`}
                >
                  {minBilheteria === 0
                    ? "Sem mínimo"
                    : formatUsdCompact(minBilheteria)}
                </span>
              </div>
              <input
                id="slider-bilheteria"
                type="range"
                min={0}
                max={2000000000}
                step={50000000}
                value={minBilheteria}
                onChange={(e) => setMinBilheteria(Number(e.target.value))}
                className={`mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg ${
                  isDark
                    ? "bg-zinc-800 accent-amber-400"
                    : "bg-slate-200 accent-blue-600"
                }`}
              />
              <div
                className={`mt-1 flex justify-between font-mono text-[10px] ${mutedText}`}
              >
                <span>US$ 0</span>
                <span>US$ 1 bi</span>
                <span>US$ 2 bi</span>
              </div>
            </div>
          </div>

          {/* Multi-select de Gênero Principal */}
          <div className="mt-4 pt-4 border-t border-dashed border-zinc-700/30">
            <span className={`mb-2 block text-xs font-medium ${mutedText}`}>
              Gênero Principal (seleção múltipla):
            </span>
            <div className="flex flex-wrap gap-2">
              {generosDisponiveis.map((genero) => {
                const isSelected = selectedGeneros.includes(genero);
                const dotColor = GENRE_COLORS[genero] ?? "#3b82f6";
                return (
                  <button
                    key={genero}
                    type="button"
                    onClick={() => toggleGenero(genero)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                      isSelected
                        ? isDark
                          ? "border-sky-400 bg-sky-500/20 text-sky-200 shadow-sm shadow-sky-500/20"
                          : "border-blue-600 bg-blue-600 text-white shadow-sm"
                        : isDark
                          ? "border-zinc-700/80 bg-zinc-950/60 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800"
                          : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: isSelected && !isDark ? "#ffffff" : dotColor,
                      }}
                    />
                    {genero}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4 KPIs Animados */}
        <section
          aria-label="Indicadores principais"
          className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <div
            className={`rounded-2xl border p-5 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}
              >
                Bilheteria Total Filtrada
              </span>
              <div
                className={`rounded-lg p-2 ${
                  isDark
                    ? "bg-sky-500/15 text-sky-400"
                    : "bg-blue-50 text-blue-600"
                }`}
              >
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {formatUsdCompact(animTotalMundial)}
            </p>
            <p className={`mt-1 text-xs ${mutedText}`}>
              {filmesFiltrados.length}{" "}
              {filmesFiltrados.length === 1
                ? "produção no recorte"
                : "produções no recorte"}
            </p>
          </div>

          <div
            className={`rounded-2xl border p-5 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}
              >
                Ticket Médio por Filme
              </span>
              <div
                className={`rounded-lg p-2 ${
                  isDark
                    ? "bg-indigo-500/15 text-indigo-400"
                    : "bg-indigo-50 text-indigo-600"
                }`}
              >
                <Film className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {formatUsdCompact(animTicketMedio)}
            </p>
            <p className={`mt-1 text-xs ${mutedText}`}>
              Média mundial do recorte atual
            </p>
          </div>

          <div
            className={`rounded-2xl border p-5 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}
              >
                Participação Internacional
              </span>
              <div
                className={`rounded-lg p-2 ${
                  isDark
                    ? "bg-amber-500/15 text-amber-400"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                <Globe2 className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-mono text-2xl font-bold tabular-nums">
              {animPctIntl.toFixed(1).replace(".", ",")}%
            </p>
            <p className={`mt-1 text-xs ${mutedText}`}>
              Média ponderada fora dos EUA
            </p>
          </div>

          <div
            className={`rounded-2xl border p-5 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}
              >
                Filme Líder
              </span>
              <div
                className={`rounded-lg p-2 ${
                  isDark
                    ? "bg-amber-500/15 text-amber-400"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                <Trophy className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 truncate text-lg font-bold">
              {kpis.lider ? kpis.lider.tituloPt : "—"}
            </p>
            <p
              className={`mt-1 font-mono text-xs font-semibold tabular-nums ${
                isDark ? "text-amber-400" : "text-blue-600"
              }`}
            >
              {kpis.lider ? formatUsdCompact(animLiderValor) : "Sem dados"}
            </p>
          </div>
        </section>

        {/* Visualizações Dinâmicas (Recharts) */}
        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Gráfico de Barras Empilhadas Horizontais */}
          <div
            className={`rounded-2xl border p-5 sm:p-6 lg:col-span-7 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  Bilheteria EUA vs. Internacional
                </h2>
                <p className={`text-xs ${mutedText}`}>
                  Barras empilhadas horizontais comparando receita doméstica e
                  externa
                </p>
              </div>
              <span className={`text-xs ${mutedText}`}>
                {barChartData.length} filmes
              </span>
            </div>

            {barChartData.length === 0 ? (
              <div
                className={`flex h-72 items-center justify-center rounded-xl border border-dashed text-sm ${
                  isDark
                    ? "border-zinc-700 text-zinc-400"
                    : "border-slate-300 text-slate-500"
                }`}
              >
                Nenhum filme encontrado para os filtros aplicados.
              </div>
            ) : (
              <div style={{ height: `${barChartHeight}px` }} className="w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={barChartData}
                    layout="vertical"
                    margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={gridStrokeColor}
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      stroke={axisTickColor}
                      fontSize={11}
                      tickFormatter={(val: number) =>
                        val >= 1_000_000_000
                          ? `$${(val / 1_000_000_000).toFixed(1)}B`
                          : `$${(val / 1_000_000).toFixed(0)}M`
                      }
                    />
                    <YAxis
                      type="category"
                      dataKey="nomeCurto"
                      stroke={axisTickColor}
                      fontSize={11}
                      width={145}
                    />
                    <Tooltip
                      content={<StackedBarTooltip isDark={isDark} />}
                      cursor={{
                        fill: isDark
                          ? "rgba(255, 255, 255, 0.05)"
                          : "rgba(15, 23, 42, 0.04)",
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      height={32}
                      wrapperStyle={{
                        fontSize: "12px",
                        color: axisTickColor,
                      }}
                    />
                    <Bar
                      dataKey="bilheteriaEua"
                      name="Bilheteria EUA"
                      stackId="bilheteria"
                      fill={barEuaColor}
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="bilheteriaInternacional"
                      name="Bilheteria Internacional"
                      stackId="bilheteria"
                      fill={barIntlColor}
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Gráfico de Rosca (Donut) Interativo */}
          <div
            className={`flex flex-col rounded-2xl border p-5 sm:p-6 lg:col-span-5 transition-colors duration-300 ${cardSurface}`}
          >
            <div className="mb-3">
              <h2 className="text-lg font-semibold">
                Receita por Gênero Principal
              </h2>
              <p className={`text-xs ${mutedText}`}>
                Clique em uma fatia da rosca para filtrar ou remover o gênero
              </p>
            </div>

            {donutData.length === 0 ? (
              <div
                className={`flex flex-1 items-center justify-center rounded-xl border border-dashed text-sm ${
                  isDark
                    ? "border-zinc-700 text-zinc-400"
                    : "border-slate-300 text-slate-500"
                }`}
              >
                Sem dados para exibir.
              </div>
            ) : (
              <>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData}
                        dataKey="receita"
                        nameKey="genero"
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={98}
                        paddingAngle={3}
                        onClick={(_data, index: number) => {
                          const item = donutData[index];
                          if (item?.genero) toggleGenero(item.genero);
                        }}
                        className="cursor-pointer outline-none"
                      >
                        {donutData.map((entry) => {
                          const isAnySelected = selectedGeneros.length > 0;
                          const isSelected = selectedGeneros.includes(
                            entry.genero
                          );
                          return (
                            <Cell
                              key={entry.genero}
                              fill={entry.color}
                              opacity={
                                !isAnySelected || isSelected ? 1 : 0.3
                              }
                              stroke={
                                isSelected
                                  ? isDark
                                    ? "#ffffff"
                                    : "#0f172a"
                                  : "transparent"
                              }
                              strokeWidth={isSelected ? 2.5 : 0}
                            />
                          );
                        })}
                      </Pie>
                      <Tooltip
                        content={
                          <DonutTooltip
                            isDark={isDark}
                            totalReceita={totalDonutReceita}
                          />
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legenda interativa da rosca */}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {donutData.map((item) => {
                    const isSelected = selectedGeneros.includes(item.genero);
                    return (
                      <button
                        key={item.genero}
                        type="button"
                        onClick={() => toggleGenero(item.genero)}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-left text-xs transition ${
                          isSelected
                            ? isDark
                              ? "border-sky-400/60 bg-sky-500/15 text-white"
                              : "border-blue-500 bg-blue-50 text-blue-900"
                            : isDark
                              ? "border-zinc-800 bg-zinc-950/50 text-zinc-300 hover:bg-zinc-800/70"
                              : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate">{item.genero}</span>
                        </span>
                        <span className="ml-1 font-mono text-[11px] opacity-80">
                          {formatUsdCompact(item.receita)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Tabela Inteligente */}
        <section
          aria-label="Tabela detalhada de filmes"
          className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${cardSurface}`}
        >
          <div
            className={`flex flex-col gap-1 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
              isDark ? "border-zinc-800" : "border-slate-200"
            }`}
          >
            <div>
              <h2 className="text-lg font-semibold">
                Ranking e Detalhamento das Produções
              </h2>
              <p className={`text-xs ${mutedText}`}>
                Clique nos cabeçalhos para ordenar ou clique em qualquer linha
                para abrir o Raio-X da Produção
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />% EUA
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" />%
                Internacional
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead
                className={`text-xs uppercase tracking-wider ${
                  isDark
                    ? "bg-zinc-950/80 text-zinc-400"
                    : "bg-slate-50 text-slate-500"
                }`}
              >
                <tr>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("rank")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Rank {renderSortIcon("rank")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("tituloPt")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Filme {renderSortIcon("tituloPt")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("diretor")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Diretor {renderSortIcon("diretor")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("distribuidora")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Distribuidora {renderSortIcon("distribuidora")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("generoPrincipal")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Gênero {renderSortIcon("generoPrincipal")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("bilheteriaEua")}
                      className="inline-flex items-center justify-end gap-1 font-semibold hover:opacity-80"
                    >
                      EUA (USD) {renderSortIcon("bilheteriaEua")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("bilheteriaInternacional")}
                      className="inline-flex items-center justify-end gap-1 font-semibold hover:opacity-80"
                    >
                      Intl. (USD) {renderSortIcon("bilheteriaInternacional")}
                    </button>
                  </th>
                  <th className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("bilheteriaMundial")}
                      className="inline-flex items-center justify-end gap-1 font-semibold hover:opacity-80"
                    >
                      Mundial (USD) {renderSortIcon("bilheteriaMundial")}
                    </button>
                  </th>
                  <th className="min-w-[170px] px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => handleSort("pctInternacional")}
                      className="inline-flex items-center gap-1 font-semibold hover:opacity-80"
                    >
                      Distribuição EUA / Intl.{" "}
                      {renderSortIcon("pctInternacional")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody
                className={`divide-y ${
                  isDark ? "divide-zinc-800/80" : "divide-slate-200"
                }`}
              >
                {filmesOrdenados.length === 0 ? (
                  <tr>
                    <td colSpan={9} className={`px-4 py-10 text-center ${mutedText}`}>
                      Nenhum filme corresponde aos filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  filmesOrdenados.map((filme) => (
                    <tr
                      key={filme.rank}
                      onClick={() => setFilmeSelecionado(filme)}
                      className={`cursor-pointer transition ${
                        isDark
                          ? "hover:bg-zinc-800/50"
                          : "hover:bg-blue-50/60"
                      }`}
                    >
                      <td
                        className={`px-4 py-3.5 font-mono text-xs ${mutedText}`}
                      >
                        #{filme.rank}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold">{filme.tituloPt}</div>
                        <div className={`text-xs ${mutedText}`}>
                          {filme.tituloOriginal} ({filme.anoLancamento})
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs">{filme.diretor}</td>
                      <td className="px-4 py-3.5 text-xs">
                        {filme.distribuidora}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            isDark
                              ? "border-zinc-700 bg-zinc-800/80 text-zinc-200"
                              : "border-slate-200 bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                GENRE_COLORS[filme.generoPrincipal] ?? "#3b82f6",
                            }}
                          />
                          {filme.generoPrincipal}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono text-xs ${
                          isDark ? "text-sky-400" : "text-blue-600"
                        }`}
                      >
                        {formatUsdCompact(filme.bilheteriaEua)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono text-xs ${
                          isDark ? "text-amber-400" : "text-amber-600"
                        }`}
                      >
                        {formatUsdCompact(filme.bilheteriaInternacional)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs font-bold">
                        {formatUsdFull(filme.bilheteriaMundial)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="mb-1 flex justify-between font-mono text-[10px]">
                          <span
                            className={isDark ? "text-sky-400" : "text-blue-600"}
                          >
                            {filme.pctEua.toFixed(0)}%
                          </span>
                          <span
                            className={
                              isDark ? "text-amber-400" : "text-amber-600"
                            }
                          >
                            {filme.pctInternacional.toFixed(0)}%
                          </span>
                        </div>
                        <div
                          className={`flex h-2 w-full overflow-hidden rounded-full ${
                            isDark ? "bg-zinc-800" : "bg-slate-200"
                          }`}
                        >
                          <div
                            className="bg-sky-500 transition-all duration-300"
                            style={{ width: `${filme.pctEua}%` }}
                          />
                          <div
                            className="bg-amber-500 transition-all duration-300"
                            style={{ width: `${filme.pctInternacional}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Modal / Drawer Lateral de Raio-X da Produção */}
      <FilmeModal
        filme={filmeSelecionado}
        isDark={isDark}
        onClose={() => setFilmeSelecionado(null)}
      />
    </div>
  );
}
