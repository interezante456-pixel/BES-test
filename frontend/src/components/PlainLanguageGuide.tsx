"use client";

import React, { useEffect, useState } from 'react';
import { BookOpen, Volume2, VolumeX } from 'lucide-react';
import { useAccessibilityStore } from '@/store/useAccessibilityStore';
import {
  getPlainLanguageSummary,
  isSpeechSupported,
  speakSpanish,
  stopSpanishSpeech,
} from '@/lib/plain-language.helper';

interface PlainLanguageGuideProps {
  notificacion: any;
}

export const PlainLanguageGuide: React.FC<PlainLanguageGuideProps> = ({ notificacion }) => {
  const plainLanguage = useAccessibilityStore((s) => s.plainLanguage);
  const [manualOpen, setManualOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechAvailable, setSpeechAvailable] = useState(false);

  const isExpanded = plainLanguage || manualOpen;
  const guide = getPlainLanguageSummary(notificacion);

  useEffect(() => {
    setSpeechAvailable(isSpeechSupported());
  }, []);

  useEffect(() => {
    setSpeaking(false);
    stopSpanishSpeech();
    return () => {
      stopSpanishSpeech();
    };
  }, [notificacion?.id]);

  const handleToggleSpeech = () => {
    if (speaking) {
      stopSpanishSpeech();
      setSpeaking(false);
      return;
    }
    const started = speakSpanish(
      guide.lecturaVoz,
      () => setSpeaking(true),
      () => setSpeaking(false)
    );
    if (started) setSpeaking(true);
  };

  if (!isExpanded) {
    return (
      <div className="flex items-center justify-between gap-2 px-4 py-2 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl">
        <span className="text-[11px] font-semibold text-emerald-300">
          Asistencia en Lenguaje Claro (ODS 10) disponible
        </span>
        <button
          type="button"
          onClick={() => setManualOpen(true)}
          className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 underline cursor-pointer"
        >
          Mostrar guía rápida
        </button>
      </div>
    );
  }

  const accentClasses =
    guide.level === 'CRITICA'
      ? 'border-rose-500/30 bg-rose-500/[0.06]'
      : guide.level === 'FISCALIZACION'
      ? 'border-amber-500/30 bg-amber-500/[0.06]'
      : 'border-emerald-500/25 bg-emerald-500/[0.05]';

  return (
    <section
      aria-label="Guía rápida en Lenguaje Claro ODS 10"
      className={`rounded-2xl border p-3.5 sm:p-4 space-y-2 ${accentClasses}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            Lenguaje Claro · ODS 10
          </span>
          <span className="text-xs font-bold text-white truncate">{guide.tituloClaro}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {speechAvailable && (
            <button
              type="button"
              onClick={handleToggleSpeech}
              aria-label={speaking ? 'Detener lectura en voz alta' : 'Escuchar resumen en voz alta'}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                speaking
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-white/5 hover:bg-white/10 text-emerald-300 border-emerald-500/30'
              }`}
            >
              {speaking ? (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Detener voz</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Escuchar</span>
                </>
              )}
            </button>
          )}

          {!plainLanguage && (
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="text-[11px] font-semibold text-gray-300 hover:text-white cursor-pointer"
            >
              Ocultar
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        <div className="bg-black/20 rounded-xl p-2.5 border border-white/5">
          <p className="text-[11px] font-bold text-gray-300 uppercase tracking-wider mb-0.5">
            ¿Qué significa?
          </p>
          <p className="text-xs text-gray-200 leading-relaxed">{guide.queSignifica}</p>
        </div>
        <div className="bg-black/20 rounded-xl p-2.5 border border-white/5">
          <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
            ¿Qué hacer ahora?
          </p>
          <p className="text-xs text-gray-200 leading-relaxed">{guide.accionSugerida}</p>
        </div>
      </div>
    </section>
  );
};
