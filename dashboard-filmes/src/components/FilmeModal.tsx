"use client";

import React, { useEffect } from "react";
import {
  X,
  Film,
  Calendar,
  Building2,
  Clapperboard,
  DollarSign,
  TrendingUp,
  Globe2,
  Flag,
} from "lucide-react";
import { Filme } from "../data/filmes2026";

interface FilmeModalProps {
  filme: Filme | null;
  isDark: boolean;
  onClose: () => void;
}

function formatUsdFull(value: number): string {
  return `US$ ${Math.round(value).toLocaleString("pt-BR")}`;
}

function formatDateBr(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

export default function FilmeModal({ filme, isDark, onClose }: FilmeModalProps) {
  useEffect(() => {
    if (!filme) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filme, onClose]);

  if (!filme) return null;

  const lucroBruto = filme.bilheteriaMundial - filme.orcamento;
  const roiPct = (lucroBruto / filme.orcamento) * 100;
  const multiplicador = filme.bilheteriaMundial / filme.orcamento;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/65 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-filme-titulo"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`relative h-full w-full max-w-xl overflow-y-auto shadow-2xl transition-transform duration-300 ${
          isDark
            ? "border-l border-zinc-800 bg-zinc-950 text-zinc-100"
            : "border-l border-slate-200 bg-white text-slate-900"
        }`}
      >
        {/* Pôster estilizado em gradiente */}
        <div
          className={`relative flex min-h-56 flex-col justify-end bg-gradient-to-br ${filme.posterGradiente} p-6 text-white`}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white/90 backdrop-blur transition hover:bg-black/80 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative z-10">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 backdrop-blur">
                Rank #{filme.rank}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/20 px-2.5 py-0.5 text-xs font-medium text-sky-200 backdrop-blur">
                {filme.generoCompleto}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
                {filme.anoLancamento}
              </span>
            </div>

            <h2
              id="modal-filme-titulo"
              className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              {filme.tituloPt}
            </h2>
            <p className="mt-0.5 text-sm italic text-zinc-300">
              {filme.tituloOriginal}
            </p>
          </div>
        </div>

        {/* Conteúdo do Raio-X */}
        <div className="space-y-6 p-6">
          {/* Sinopse */}
          <div>
            <h3
              className={`mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
                isDark ? "text-amber-400" : "text-blue-600"
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Sinopse da Produção
            </h3>
            <p
              className={`text-sm leading-relaxed ${
                isDark ? "text-zinc-300" : "text-slate-600"
              }`}
            >
              {filme.sinopse}
            </p>
          </div>

          {/* Ficha Técnica */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div
              className={`rounded-xl border p-3.5 ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div
                className={`mb-1 flex items-center gap-1.5 text-xs ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                <Clapperboard className="h-3.5 w-3.5 text-sky-500" />
                Direção
              </div>
              <p className="text-sm font-semibold">{filme.diretor}</p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div
                className={`mb-1 flex items-center gap-1.5 text-xs ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                <Building2 className="h-3.5 w-3.5 text-amber-500" />
                Distribuidora
              </div>
              <p className="text-sm font-semibold">{filme.distribuidora}</p>
            </div>

            <div
              className={`rounded-xl border p-3.5 ${
                isDark
                  ? "border-zinc-800 bg-zinc-900/70"
                  : "border-slate-200 bg-slate-50"
              }`}
            >
              <div
                className={`mb-1 flex items-center gap-1.5 text-xs ${
                  isDark ? "text-zinc-400" : "text-slate-500"
                }`}
              >
                <Calendar className="h-3.5 w-3.5 text-emerald-500" />
                Lançamento
              </div>
              <p className="text-sm font-semibold">
                {formatDateBr(filme.dataLancamento)}
              </p>
            </div>
          </div>

          {/* Orçamento, Receita e ROI */}
          <div>
            <h3
              className={`mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider ${
                isDark ? "text-amber-400" : "text-blue-600"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Raio-X Financeiro & ROI
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900/70"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <span
                  className={`flex items-center gap-1.5 text-xs ${
                    isDark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  <DollarSign className="h-3.5 w-3.5" />
                  Orçamento Estimado
                </span>
                <p className="mt-1 font-mono text-lg font-bold">
                  {formatUsdFull(filme.orcamento)}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900/70"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <span
                  className={`flex items-center gap-1.5 text-xs ${
                    isDark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                  Bilheteria Mundial
                </span>
                <p className="mt-1 font-mono text-lg font-bold text-emerald-500">
                  {formatUsdFull(filme.bilheteriaMundial)}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900/70"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <span
                  className={`text-xs ${
                    isDark ? "text-zinc-400" : "text-slate-500"
                  }`}
                >
                  Saldo Bruto (Bilheteria - Orçamento)
                </span>
                <p className="mt-1 font-mono text-lg font-bold text-sky-500">
                  {formatUsdFull(lucroBruto)}
                </p>
              </div>

              <div
                className={`rounded-xl border p-4 ${
                  isDark
                    ? "border-amber-500/30 bg-amber-500/10"
                    : "border-amber-200 bg-amber-50"
                }`}
              >
                <span
                  className={`text-xs ${
                    isDark ? "text-amber-300" : "text-amber-700"
                  }`}
                >
                  ROI / Multiplicador
                </span>
                <p
                  className={`mt-1 font-mono text-lg font-bold ${
                    isDark ? "text-amber-400" : "text-amber-600"
                  }`}
                >
                  +{roiPct.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}% (
                  {multiplicador.toFixed(1).replace(".", ",")}x)
                </p>
              </div>
            </div>
          </div>

          {/* Comparativo Doméstico vs Internacional */}
          <div
            className={`rounded-2xl border p-4 ${
              isDark
                ? "border-zinc-800 bg-zinc-900/70"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-sky-500">
              Distribuição de Mercado (EUA vs. Internacional)
            </h3>

            <div className="mb-3 flex h-4 w-full overflow-hidden rounded-full bg-slate-700/30">
              <div
                className="bg-sky-500 transition-all duration-500"
                style={{ width: `${filme.pctEua}%` }}
                title={`EUA: ${filme.pctEua.toFixed(1)}%`}
              />
              <div
                className="bg-amber-400 transition-all duration-500"
                style={{ width: `${filme.pctInternacional}%` }}
                title={`Internacional: ${filme.pctInternacional.toFixed(1)}%`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-sky-500">
                  <Flag className="h-3.5 w-3.5" />
                  Doméstico (EUA) • {filme.pctEua.toFixed(1).replace(".", ",")}%
                </div>
                <p className="mt-1 font-mono font-semibold">
                  {formatUsdFull(filme.bilheteriaEua)}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center justify-end gap-1.5 text-xs text-amber-500">
                  <Globe2 className="h-3.5 w-3.5" />
                  Internacional •{" "}
                  {filme.pctInternacional.toFixed(1).replace(".", ",")}%
                </div>
                <p className="mt-1 font-mono font-semibold">
                  {formatUsdFull(filme.bilheteriaInternacional)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

