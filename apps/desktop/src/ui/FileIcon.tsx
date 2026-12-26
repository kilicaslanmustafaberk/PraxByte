import type { LanguageId } from "../editor/types";

/**
 * Dile göre dosya simgesi. PraxByte için çizilmiş basit belge biçimi ve kısa etiket;
 * dil veya ürün logosu kullanılmaz (lisans güvenli). Renkler DESIGN_SYSTEM dil vurgularıdır.
 */
const BADGE: Record<LanguageId, { text: string; color: string }> = {
  c: { text: "C", color: "#A8B9CC" },
  cpp: { text: "C++", color: "#78B7FF" },
  javascript: { text: "JS", color: "#E8D36F" },
  python: { text: "PY", color: "#9CC8F0" },
  sql: { text: "SQL", color: "#6FC3F0" },
  asm8086: { text: "ASM", color: "#4FD8D0" },
  html: { text: "HTML", color: "#F0A080" },
  css: { text: "CSS", color: "#9FB4FF" },
};

export function FileIcon({
  language,
  size = 18,
}: {
  language: LanguageId;
  size?: number;
}) {
  const b = BADGE[language];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      className="pb-file-icon"
    >
      <path
        d="M6 2.5h8.5l4 4V21.5H6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
        opacity="0.7"
      />
      <rect x="2" y="12" width="20" height="8.5" rx="2" fill={b.color} />
      <text
        x="12"
        y="18.6"
        textAnchor="middle"
        fontSize={b.text.length > 2 ? "6.4" : "7.4"}
        fontWeight="700"
        fontFamily="Segoe UI, sans-serif"
        fill="#101211"
      >
        {b.text}
      </text>
    </svg>
  );
}

/**
 * Dosya adı. Yer darsa yalnız ad kısmı kısaltılır; uzantı her zaman görünür.
 * Tam ad araç ipucunda (title) görünür. Görünen iki parça ekran okuyucudan gizlenir; ekran
 * okuyucu tam adı tek parça okur (esnek kutu parçaları arasına boşluk eklemesin diye).
 */
export function FileName({ name }: { name: string }) {
  const dot = name.lastIndexOf(".");
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : "";
  return (
    <span className="pb-file-name" title={name}>
      <span className="pb-file-base" aria-hidden="true">
        {base}
      </span>
      <span className="pb-file-ext" aria-hidden="true">
        {ext}
      </span>
      <span className="pb-sr">{name}</span>
    </span>
  );
}
