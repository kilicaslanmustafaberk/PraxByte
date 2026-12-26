import type { ReactNode } from "react";
import { cev } from "../dil";

/**
 * Özgün, yerel SVG geometrik avatarlar. Her biri farklı sembol ve renk taşır; renk körlüğünde
 * de sembolle ayırt edilir. Dışarıdan resim veya emoji yüklenmez.
 * Sayı Rust tarafındaki AVATAR_COUNT ile aynı olmalı.
 */
interface AvatarDef {
  label: string;
  color: string;
  shape: ReactNode;
}

const line = {
  fill: "none",
  strokeWidth: 6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export const AVATARS: readonly AvatarDef[] = [
  {
    label: cev("Yeşil daire"),
    color: "#a6ee91",
    shape: <circle cx="32" cy="32" r="13" />,
  },
  {
    label: cev("Mavi üçgen"),
    color: "#7cc4ff",
    shape: <path d="M32 17 47 45H17Z" />,
  },
  {
    label: cev("Turuncu kare"),
    color: "#ffb86b",
    shape: <rect x="19" y="19" width="26" height="26" rx="3" />,
  },
  {
    label: cev("Mor elmas"),
    color: "#c9a7ff",
    shape: <path d="M32 15 49 32 32 49 15 32Z" />,
  },
  {
    label: cev("Turkuaz altıgen"),
    color: "#5fe0d2",
    shape: <path d="M32 16 46 24v16l-14 8-14-8V24Z" />,
  },
  {
    label: cev("Pembe halka"),
    color: "#ff8fb8",
    shape: <circle cx="32" cy="32" r="12" fill="none" strokeWidth="7" />,
  },
  {
    label: cev("Sarı artı"),
    color: "#ffe27a",
    shape: <path d="M27 16h10v11h11v10H37v11H27V37H16V27h11Z" />,
  },
  {
    label: cev("Kırmızı yıldız"),
    color: "#ff7b72",
    shape: <path d="m32 15 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z" />,
  },
  {
    label: cev("Lacivert dalga"),
    color: "#9fb4ff",
    shape: (
      <>
        <path d="M14 38c6-10 12-10 18 0s12 10 18 0" {...line} />
        <path d="M14 26c6-10 12-10 18 0s12 10 18 0" {...line} opacity=".55" />
      </>
    ),
  },
  {
    label: cev("Açık yeşil köşeli ayraç"),
    color: "#d6f5a8",
    shape: <path d="M26 18 14 32l12 14M38 18l12 14-12 14" {...line} />,
  },
];

export const AVATAR_COUNT = AVATARS.length;

const pick = (i: number): AvatarDef => AVATARS[i] ?? (AVATARS[0] as AvatarDef);

export function avatarLabel(index: number): string {
  return pick(index).label;
}

export function Avatar({ index, size = 40 }: { index: number; size?: number }) {
  const a = pick(index);
  return (
    <svg
      className="pb-avatar"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="16" fill="#1d2420" />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        fill="none"
        stroke={a.color}
        strokeOpacity=".35"
        strokeWidth="2"
      />
      <g fill={a.color} stroke={a.color}>
        {a.shape}
      </g>
    </svg>
  );
}
