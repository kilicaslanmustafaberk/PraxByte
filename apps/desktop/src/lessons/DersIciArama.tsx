import { type RefObject, useEffect, useRef, useState } from "react";
import { metinler } from "../dil";
import { Icon } from "../ui/icons";
import { eslesmeler, type Parca } from "./dersIci.ts";

const BLOK =
  "p, li, td, th, h1, h2, h3, h4, summary, dt, dd, pre, label, button, div";
const boya = (ad: string, r: Range[]) => {
  if (r.length) CSS.highlights.set(ad, new Highlight(...r));
  else CSS.highlights.delete(ad);
};

/** Dersin görünen metninde arar; metne dokunmaz, eşleşmeleri tarayıcının vurgusuyla gösterir (0.9.4). */
export function DersIciArama(props: { alan: RefObject<HTMLElement | null> }) {
  const t = metinler().dersArama;
  const [acik, setAcik] = useState(false);
  const [sorgu, setSorgu] = useState("");
  const [liste, setListe] = useState<Range[]>([]);
  const [sira, setSira] = useState(0);
  const dugme = useRef<HTMLButtonElement>(null);

  useEffect(
    () => () => {
      boya("ders-arama", []);
      boya("ders-arama-secili", []);
    },
    [],
  );
  const git = (l: Range[], i: number) => {
    setListe(l);
    setSira(i);
    boya("ders-arama", l);
    const r = l[i];
    boya("ders-arama-secili", r ? [r] : []);
    if (!r) return;
    const e = r.startContainer.parentElement;
    // Kapalı bölümdeki eşleşme, bölüm açılınca görünür.
    for (
      let d = e?.closest("details");
      d;
      d = d.parentElement?.closest("details")
    )
      d.open = true;
    e?.scrollIntoView({ block: "center" });
  };
  const ara = (s: string) => {
    setSorgu(s);
    const kok = props.alan.current;
    if (!kok) return;
    const dugumler: Text[] = [];
    const parcalar: Parca[] = [];
    const w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode as Text;
      const e = n.parentElement;
      // Arama kutusu ve soruların kapalı ipucu ile çözümleri aranmaz.
      if (
        !e ||
        e.closest(".pb-ders-ici, select, .pb-ex details:not([open])") ||
        !n.data.trim()
      )
        continue;
      dugumler.push(n);
      parcalar.push({ yazi: n.data, blok: e.closest(BLOK) });
    }
    const l = eslesmeler(parcalar, s).map(([a, ay, b, by]) => {
      const r = document.createRange();
      r.setStart(dugumler[a] as Text, ay);
      r.setEnd(dugumler[b] as Text, by);
      return r;
    });
    git(l, 0);
  };
  const kapat = () => {
    setAcik(false);
    setSorgu("");
    git([], 0);
    requestAnimationFrame(() => dugme.current?.focus());
  };
  const ilerle = (y: number) =>
    liste.length && git(liste, (sira + y + liste.length) % liste.length);

  if (!acik)
    return (
      <div className="pb-ders-ici-ac">
        <button
          ref={dugme}
          type="button"
          className="pb-button"
          onClick={() => setAcik(true)}
        >
          <Icon name="search" size={16} />
          {t.ac}
        </button>
      </div>
    );
  return (
    <search className="pb-ders-ici">
      <input
        // biome-ignore lint/a11y/noAutofocus: kutuyu öğrenci kendisi açtı
        autoFocus
        type="search"
        aria-label={t.ac}
        placeholder={t.yaz}
        value={sorgu}
        maxLength={60}
        spellCheck={false}
        onChange={(e) => ara(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            ilerle(e.shiftKey ? -1 : 1);
          } else if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            kapat();
          }
        }}
      />
      <span role="status">
        {sorgu.trim().length < 2
          ? t.kisa
          : liste.length
            ? t.sayi(sira + 1, liste.length)
            : t.yok}
      </span>
      <button
        type="button"
        className="pb-button"
        disabled={liste.length < 2}
        onClick={() => ilerle(-1)}
      >
        {t.onceki}
      </button>
      <button
        type="button"
        className="pb-button"
        disabled={liste.length < 2}
        onClick={() => ilerle(1)}
      >
        {t.sonraki}
      </button>
      <button type="button" className="pb-button" onClick={kapat}>
        {t.kapat}
      </button>
    </search>
  );
}
