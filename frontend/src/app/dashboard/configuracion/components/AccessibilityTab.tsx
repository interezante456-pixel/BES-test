"use client";

import React from 'react';
import { Accessibility, Contrast, Sparkles, BookOpen, Type, RotateCcw, ShieldCheck } from 'lucide-react';
import { useAccessibilityStore } from '@/store/useAccessibilityStore';
import { AccessibilitySwitchRow, FONT_SCALE_OPTIONS } from '@/components/AccessibilityControls';

export const AccessibilityTab: React.FC = () => {
  const {
    fontScale,
    highContrast,
    reduceMotion,
    plainLanguage,
    setFontScale,
    toggleHighContrast,
    toggleReduceMotion,
    togglePlainLanguage,
    resetPreferences,
  } = useAccessibilityStore();

  return (
    <div className="bg-[#111827] rounded-3xl border border-white/5 p-7 sm:p-9 space-y-8 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Accessibility className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <span>Accesibilidad e Inclusión Digital</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              ODS 10 · WCAG 2.1 AA
            </span>
          </div>
          <p className="text-gray-400 text-xs sm:text-sm mt-1.5">
            Personaliza la legibilidad visual, el contraste y la asistencia en lenguaje claro para reducir barreras de uso.
          </p>
        </div>

        <button
          type="button"
          onClick={resetPreferences}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 transition-all self-start cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Restablecer valores</span>
        </button>
      </div>

      {/* Selector de escala de texto */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
          <Type className="w-4 h-4 text-indigo-400" aria-hidden="true" />
          <span>Escala Tipográfica Global</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {FONT_SCALE_OPTIONS.map((opt) => {
            const active = fontScale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFontScale(opt.value)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-indigo-600/20 border-indigo-400 text-white shadow-sm ring-1 ring-indigo-400/40'
                    : 'bg-white/[0.02] border-white/10 text-gray-300 hover:bg-white/[0.05]'
                }`}
              >
                <p className="text-sm font-bold">{opt.shortLabel}</p>
                <p className="text-[11px] text-gray-400 mt-1">{opt.fullLabel}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Preferencias conmutables */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          <span>Adaptaciones Visuales y de Comprensión</span>
        </h3>
        <div className="space-y-3">
          <AccessibilitySwitchRow
            title="Modo Alto Contraste"
            description="Aumenta el contraste de textos secundarios y bordes para personas con baja visión."
            checked={highContrast}
            onToggle={toggleHighContrast}
            icon={<Contrast className="w-5 h-5" />}
          />
          <AccessibilitySwitchRow
            title="Reducir Animaciones y Movimiento"
            description="Detiene indicadores parpadeantes y transiciones rápidas (compatible con prefers-reduced-motion)."
            checked={reduceMotion}
            onToggle={toggleReduceMotion}
            icon={<Sparkles className="w-5 h-5" />}
          />
          <AccessibilitySwitchRow
            title="Guía Automática en Lenguaje Claro para MYPEs"
            description="Traduce actos tributarios y laborales (Coactiva, Orden de Pago, Inductiva, SUNAFIL) a pasos simples con lectura por voz."
            checked={plainLanguage}
            onToggle={togglePlainLanguage}
            icon={<BookOpen className="w-5 h-5" />}
          />
        </div>
      </div>

      {/* Resumen de aporte ODS 10 */}
      <div className="p-5 bg-emerald-500/[0.04] border border-emerald-500/20 rounded-2xl space-y-2">
        <h3 className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
          Alineación del Sistema con el ODS 10 (Reducción de las Desigualdades)
        </h3>
        <p className="text-xs text-gray-300 leading-relaxed">
          Esta plataforma integra estándares <strong>WCAG 2.1 AA</strong> (navegación por teclado, etiquetas ARIA y síntesis de voz nativa),
          traducción en lenguaje claro para prevenir indefensión tributaria/laboral en MYPEs y alertas ligeras multicanal para entornos de conectividad limitada.
        </p>
      </div>
    </div>
  );
};
