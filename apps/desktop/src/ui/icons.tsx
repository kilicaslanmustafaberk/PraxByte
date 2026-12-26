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
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16",
  note: "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4",
  book: "M4 5a2 2 0 0 1 2-2h5v16H6a2 2 0 0 0-2 2zM20 5a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2z",
  map: "M5 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM19 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 7h6l4 4v4M5 9v5l3 3h9",
  plus: "M12 5v14M5 12h14",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-2.1 1.2l-.3 2h-4l-.3-2a7 7 0 0 1-2.1-1.2l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-3l-1.6-1.2 2-3.4 1.9.7a7 7 0 0 1 2.1-1.2l.3-2h4l.3 2a7 7 0 0 1 2.1 1.2l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 3z",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01",
  fullscreen: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  exitFullscreen: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
  chevronDown: "M6 9l6 6 6-6",
  back: "M15 5l-7 7 7 7",
  forward: "M9 5l7 7-7 7",
  close: "M6 6l12 12M18 6 6 18",
  layout: "M4 5h16v14H4zM10 5v14M10 12h10",
  desktop: "M3 5h18v11H3zM8 20h8M12 16v4",
  exit: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
  warning: "M12 4 2.5 20h19zM12 10v4.5M12 17.5h.01",
  play: "M8 5v14l11-7z",
  bookmark: "M6 4h12v16l-6-4.5L6 20z",
  // 8086 laboratuvarı (0.6C.14H)
  chip: "M7 7h10v10H7zM10 10h4v4h-4zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4",
  // Deney şişesi: laboratuvar merkezi (0.9.1)
  lab: "M9.5 3h5M10.5 3v6.5L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L13.5 9.5V3M7.8 14.5h8.4",
  table: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 10v9",
  terminal: "M3.5 5h17v14h-17zM7 9.5l3 2.5-3 2.5M12.5 15H17",
  pause: "M8 5v14M16 5v14",
  stop: "M6 6h12v12H6z",
  build: "M4 20l8-8M14 4l6 6-4 4-6-6zM12 6l6 6",
  stepInto: "M12 3v11M7.5 9.5 12 14l4.5-4.5M12 20.5h.01",
  stepOver: "M4 13a8 8 0 0 1 15.2-3.2M20 4.5v5.5h-5.5M12 19.5h.01",
  stepBack: "M20 13A8 8 0 0 0 4.8 9.8M4 4.5v5.5h5.5M12 19.5h.01",
  runToCursor: "M5 5v14l8-7zM17 5v14",
  save: "M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6",
  indent: "M4 5h16M10 10h10M10 14.5h10M4 19h16M4 9.5l3 2.7-3 2.7",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  copy: "M8 8h11v12H8zM5 16V4h11",
  lightbulb:
    "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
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
