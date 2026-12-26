import { useLayoutEffect, useRef, useState } from "react";
import { metinler } from "../dil";
import {
  dizilisKodu,
  karisikSira,
  type SiralaSorusu,
  siraDogru,
  yerindeSatir,
} from "../sorular/sirala";
import type { SoruDili } from "../sorular/tip";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import {
  Satir,
  SonrakiDugmeler,
  SoruKodu,
  SoruTablolari,
} from "./soruParcalari";

/**
 * Satır sıralama sorusu (0.9.5). Girinti cevabı ele vermesin diye satırlar soldan hizalı gösterilir. Aynı sonucu
 * veren her sıra doğrudur; yanlışta baştan kaç satırın yerinde olduğu söylenir.
 */
export default function SatirSirala(props: {
  q: SiralaSorusu;
  dil: SoruDili;
  sonMu: boolean;
  /** Yalnız bir kez, soru bitince: ilk denemede doğruysa true. */
  onSonuc: (ok: boolean) => void;
  onSonraki: () => void;
  onBenzer?: () => void;
  ders: LessonMeta | undefined;
  onDers: (l: LessonMeta) => void;
}) {
  const { q, dil } = props;
  const m = metinler().soru;
  const [sira, setSira] = useState(() => karisikSira(q));
  const [ileti, setIleti] = useState("");
  const [yanildi, setYanildi] = useState(false);
  const [bitti, setBitti] = useState<"" | "dogru" | "goster">("");
  const alan = useRef<HTMLDivElement>(null);
  // Satır yer değiştirince odak satırla birlikte gider.
  const odak = useRef<{ satir: number; yon: number } | null>(null);
  useLayoutEffect(() => {
    const o = odak.current;
    odak.current = null;
    if (bitti)
      alan.current?.querySelector<HTMLElement>(".pb-soru-aciklama")?.focus();
    if (!o) return;
    const li = alan.current?.querySelector(`[data-satir="${o.satir}"]`);
    const d = li?.querySelectorAll<HTMLButtonElement>("button");
    const [su, oteki] = o.yon < 0 ? [d?.[0], d?.[1]] : [d?.[1], d?.[0]];
    (su?.disabled ? oteki : su)?.focus();
  });
  const tasi = (yer: number, yon: number) => {
    const y = yer + yon;
    if (y < 0 || y >= sira.length) return;
    const l = [...sira];
    const satir = l[yer] ?? 0;
    l[yer] = l[y] ?? 0;
    l[y] = satir;
    odak.current = { satir, yon };
    setSira(l);
    setIleti(m.tasindi(y + 1, l.length));
  };
  const bitir = (nasil: "dogru" | "goster", ok: boolean) => {
    setIleti("");
    setBitti(nasil);
    props.onSonuc(ok);
  };
  const kontrol = () => {
    if (siraDogru(q, sira)) return bitir("dogru", !yanildi);
    setYanildi(true);
    setIleti(m.diziYanlis(yerindeSatir(q, sira)));
  };
  const sabit = (l: string[]) =>
    l.map((s, i) => (
      // biome-ignore lint/suspicious/noArrayIndexKey: sabit satırlar yer değiştirmez
      <p key={i}>
        <Satir s={s.trim()} dil={dil} />
      </p>
    ));
  const tam = dizilisKodu(
    q,
    q.satirlar.map((_, i) => i),
  );
  return (
    <div ref={alan}>
      <dl className="pb-soru-bilgi">
        <div>
          <dt>{m.amac}</dt>
          <dd>{q.amac}</dd>
        </div>
        <div>
          <dt>{m.beklenen}</dt>
          <dd>
            <pre>{q.sonuc}</pre>
          </dd>
        </div>
      </dl>
      {bitti ? (
        <SoruKodu kod={tam} dil={dil} ad={m.cevap} />
      ) : (
        <fieldset className="pb-sirala">
          <legend>{m.diziSor}</legend>
          <p className="pb-lesson-summary">{m.diziYardim}</p>
          {sabit(q.bas)}
          <ol>
            {sira.map((s, yer) => {
              const metin = (q.satirlar[s] ?? "").trim();
              return (
                <li key={s} data-satir={s}>
                  <Satir s={metin} dil={dil} />
                  {[-1, 1].map((yon) => (
                    <button
                      key={yon}
                      type="button"
                      className="pb-icon-button"
                      aria-label={yon < 0 ? m.yukari(metin) : m.asagi(metin)}
                      disabled={yon < 0 ? !yer : yer === sira.length - 1}
                      onClick={() => tasi(yer, yon)}
                      onKeyDown={(e) => {
                        const y =
                          e.key === "ArrowUp"
                            ? -1
                            : e.key === "ArrowDown"
                              ? 1
                              : 0;
                        if (!y || !e.altKey) return;
                        e.preventDefault();
                        tasi(yer, y);
                      }}
                    >
                      <span data-yon={yon}>
                        <Icon name="forward" size={16} />
                      </span>
                    </button>
                  ))}
                </li>
              );
            })}
          </ol>
          {sabit(q.son)}
        </fieldset>
      )}
      <p className="pb-soru-ileti" role="status">
        {ileti}
      </p>
      {bitti ? (
        <section
          className="pb-soru-aciklama"
          tabIndex={-1}
          aria-label={bitti === "goster" ? m.cevap : m.dogru}
        >
          <h2>{bitti === "goster" ? m.cevap : m.dogru}</h2>
          {bitti === "dogru" && sira.some((s, i) => s !== i) && (
            <p>{m.baskaSira}</p>
          )}
          <p>{q.aciklama}</p>
          <SonrakiDugmeler
            {...props}
            onBenzer={
              yanildi || bitti === "goster" ? props.onBenzer : undefined
            }
          />
        </section>
      ) : (
        <div className="pb-uyg-dugmeler">
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={kontrol}
          >
            {m.kontrol}
          </button>
          <button
            type="button"
            className="pb-button"
            onClick={() => bitir("goster", false)}
          >
            {m.goster}
          </button>
        </div>
      )}
      {dil === "tsql" && <SoruTablolari kod={tam} />}
    </div>
  );
}
