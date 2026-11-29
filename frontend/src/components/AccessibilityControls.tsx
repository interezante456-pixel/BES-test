"use client";

import React from 'react';
import { FontScale } from '@/store/useAccessibilityStore';

export const FONT_SCALE_OPTIONS: { value: FontScale; shortLabel: string; fullLabel: string }[] = [
  { value: 'normal', shortLabel: 'A (100%)', fullLabel: 'Tamaño normal (100%)' },
  { value: 'large', shortLabel: 'A+ (112%)', fullLabel: 'Texto grande (112%)' },
  { value: 'xlarge', shortLabel: 'A++ (125%)', fullLabel: 'Texto extra grande (125%)' },
];

interface AccessibilitySwitchRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
  compact?: boolean;
}

export const AccessibilitySwitchRow: React.FC<AccessibilitySwitchRowProps> = ({
  title,
  description,
  checked,
  onToggle,
  icon,
  compact = false,
}) => (
  <div
    className={`flex items-center justify-between gap-3 bg-white/[0.02] border border-white/5 rounded-2xl ${
      compact ? 'p-3' : 'p-4 sm:p-5'
    }`}
  >
    <div className="flex items-start gap-2.5 min-w-0">
      <div className="mt-0.5 text-indigo-400 shrink-0" aria-hidden="true">
        {icon}
      </div>
      <div className="min-w-0">
        <p className={`${compact ? 'text-xs' : 'text-sm'} font-bold text-white leading-snug`}>
          {title}
        </p>
        <p className="text-[11px] text-gray-400 leading-snug mt-0.5">{description}</p>
      </div>
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 cursor-pointer ${
        checked ? 'bg-indigo-600' : 'bg-gray-600'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);
