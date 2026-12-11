import {
  BookOpen,
  Camera,
  Code2,
  Compass,
  Cpu,
  Drama,
  HeartHandshake,
  Music,
  Palette,
  Rocket,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { ClubEmblemKind } from '../types/platform';

interface ClubEmblemProps {
  kind: ClubEmblemKind;
  monogram: string;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}

const ICON_MAP: Record<ClubEmblemKind, typeof Cpu> = {
  robotics: Cpu,
  computing: Code2,
  'classical-music': Music,
  dance: Sparkles,
  literary: BookOpen,
  sports: Trophy,
  entrepreneurship: Rocket,
  outreach: HeartHandshake,
  photography: Camera,
  astronomy: Compass,
  dramatics: Drama,
  design: Palette,
};

export function ClubEmblem({
  kind,
  monogram,
  variant = 'light',
  size = 'md',
}: ClubEmblemProps) {
  const Icon = ICON_MAP[kind];
  const dims = size === 'sm' ? 'h-10 w-10' : 'h-12 w-12';
  const iconDims = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';

  if (variant === 'dark') {
    return (
      <div
        className={`relative flex shrink-0 items-center justify-center border border-white/15 bg-[#101116] text-white ${dims}`}
        aria-hidden="true"
      >
        <span className="absolute top-0 left-0 h-1.5 w-1.5 bg-[#922E32]" />
        <Icon className={`${iconDims} text-white/90`} strokeWidth={1.6} />
        <span className="sr-only">{monogram}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border border-[#101116]/15 bg-[#101116] text-white ${dims}`}
      aria-hidden="true"
    >
      <span className="absolute top-0 left-0 h-1.5 w-1.5 bg-[#922E32]" />
      <Icon className={`${iconDims} text-white/95`} strokeWidth={1.6} />
      <span className="sr-only">{monogram}</span>
    </div>
  );
}
