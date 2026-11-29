"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Accessibility, Contrast, Sparkles, BookOpen, Type, RotateCcw, X } from 'lucide-react';
import { useAccessibilityStore } from '@/store/useAccessibilityStore';
import { AccessibilitySwitchRow, FONT_SCALE_OPTIONS } from './AccessibilityControls';

export const AccessibilityToolbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const hasCustomPrefs =
    fontScale !== 'normal' || highContrast || reduceMotion || !plainLanguage;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="relative p-2 md:p-2.5 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors cursor-pointer"
        aria-label="Opciones de accesibilidad e inclusión ODS 10"
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Accesibilidad e Inclusión (ODS 10)"
      >
        <Accessibility className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
        {hasCustomPrefs && (
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#111827]"
          />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Panel de accesibilidad e inclusión digital ODS 10"
          className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#111827]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 z-50 text-left space-y-3"
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
            <div>
              <h2 className="font-bold text-white text-sm flex items-center gap-2">
                <Accessibility className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Accesibilidad (ODS 10)</span>
              </h2>
              <p className="text-[11px] text-gray-400 mt-0.5">
                Ajustes de lectura, contraste e inclusión MYPE
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar panel de accesibilidad"
              className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Escala de texto */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
              <span>Tamaño de texto</span>
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {FONT_SCALE_OPTIONS.map((opt) => {
                const active = fontScale === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    aria-label={opt.fullLabel}
                    onClick={() => setFontScale(opt.value)}
                    className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-400 shadow-sm'
                        : 'bg-white/[0.03] text-gray-300 border-white/10 hover:bg-white/[0.07]'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <AccessibilitySwitchRow
              compact
              title="Alto contraste"
              description="Refuerza textos y bordes para baja visión."
              checked={highContrast}
              onToggle={toggleHighContrast}
              icon={<Contrast className="w-4 h-4" />}
            />
            <AccessibilitySwitchRow
              compact
              title="Movimiento reducido"
              description="Desactiva pulsos y animaciones rápidas."
              checked={reduceMotion}
              onToggle={toggleReduceMotion}
              icon={<Sparkles className="w-4 h-4" />}
            />
            <AccessibilitySwitchRow
              compact
              title="Guía Lenguaje Claro MYPE"
              description="Explica actos SUNAT/SUNAFIL sin jerga."
              checked={plainLanguage}
              onToggle={togglePlainLanguage}
              icon={<BookOpen className="w-4 h-4" />}
            />
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={resetPreferences}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-gray-300 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Restablecer</span>
            </button>
            <Link
              href="/dashboard/configuracion"
              onClick={() => setOpen(false)}
              className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Abrir en Configuración →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
