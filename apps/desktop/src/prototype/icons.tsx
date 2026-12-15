/** Ölçeklenebilir çizgi simgeler (SVG). Renk currentColor'dan gelir. */
const paths = {
  home: "M3 11.5 12 4l9 7.5M5.5 9.5V20h5v-6h3v6h5V9.5",
  undo: "M9 6 4 11l5 5M4 11h10a5 5 0 0 1 0 10h-4",
  redo: "M15 6l5 5-5 5M20 11H10a5 5 0 0 0 0 10h4",
  panelLeft: "M4 5h16v14H4zM9.5 5v14",
  panelRight: "M4 5h16v14H4zM14.5 5v14",
  panelBottom: "M4 5h16v14H4zM4 14.5h16",
  expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  reset: "M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5",
  previous: "M15 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  restart: "M5 5v14M19 6l-9 6 9 6z",
  file: "M6 3h8l4 4v14H6zM14 3v4h4",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={paths[name]} />
    </svg>
  );
}
