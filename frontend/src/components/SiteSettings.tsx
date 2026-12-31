'use client';

import React, { createContext, useContext } from 'react';
import { Palette, SiteCopy, SiteSettings } from '@/lib/siteSettings';

const SiteSettingsContext = createContext<SiteSettings | null>(null);

export function SiteSettingsProvider({
  value,
  children,
}: {
  value: SiteSettings;
  children: React.ReactNode;
}) {
  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function useSiteCopy(): Partial<SiteCopy> {
  return useContext(SiteSettingsContext)?.copy || {};
}

const hexToRgba = (hex: string, alpha: number) => {
  const normalized = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return hex;
  const value = Number.parseInt(normalized, 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

const isColor = (value?: string) => Boolean(value && /^[#\w(),.%\s/-]+$/.test(value));

const paletteCss = (palette: Palette) => {
  const entries: Record<string, string> = {
    '--bg-main': palette.background,
    '--bg-surface': palette.surface,
    '--bg-surface-elevated': palette.elevated,
    '--text-primary': palette.text,
    '--text-secondary': palette.secondary,
    '--text-muted': palette.muted,
    '--text-accent': palette.textAccent,
    '--accent-primary': palette.accent,
    '--accent-secondary': palette.accentSecondary,
    '--accent-success': palette.success,
    '--accent-glow': hexToRgba(palette.accent, 0.25),
    '--border-active': hexToRgba(palette.accent, 0.5),
  };
  return Object.entries(entries)
    .filter(([, color]) => isColor(color))
    .map(([name, color]) => `${name}:${color}`)
    .join(';');
};

// Plain CSS, so the server-rendered page already has the right colors.
export function SiteAppearance() {
  const settings = useSiteSettings();
  if (!settings) return null;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `html:root{${paletteCss(settings.colors)}}html:root[data-theme="light"]{${paletteCss(settings.light)}}`,
      }}
    />
  );
}
