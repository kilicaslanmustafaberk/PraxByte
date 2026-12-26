import { useState } from "react";
import { HATA_REHBERI, HATIRLA, hataMaddesi } from "../cpplab/hataRehberi.ts";
import { cev, metinler } from "../dil";
import { GIT_HATALARI, gitHatasi } from "../gitdepo/hataRehberi.ts";
import { JS_HATALARI, jsHatasi } from "../jslab/hataAciklama.ts";
import { ASM_HATALARI, asmHatasi } from "../lab/hataRehberi.ts";
import { WEB_HATALARI, webHatasi } from "../weblab/hataRehberi.ts";
import { CATALOG, type LessonMeta } from "./catalog";
import { DILLER, Secim } from "./Filtreler";
import { hataAra, type RehberMaddesi } from "./hataArama.ts";
import { hataSayilari, hataSil } from "./hataSayaci.ts";
import { PY_HATALARI, pyHatasi } from "./python/hataRehberi.ts";
import { RenkliKod, soruDili } from "./soruParcalari";
import { SQL_HATALARI, sqlHatasi } from "./tsql/hataRehberi.ts";

const REHBER: Record<
  string,
  [RehberMaddesi[], (s: string) => { id: string } | undefined]
> = {
  cpp: [
    HATA_REHBERI.map((m) => ({ ...m, hatirla: HATIRLA[m.id] })),
    // Derleyici çıktısı "main.cpp:3:5: error: ..." biçimindedir; kalıplar iletinin başına bakar.
    (s) => hataMaddesi(s.trim().replace(/^.*?\b(?:error|warning):\s*/i, "")),
  ],
  asm8086: [[...ASM_HATALARI], asmHatasi],
  tsql: [[...SQL_HATALARI], sqlHatasi],
  javascript: [[...JS_HATALARI], jsHatasi],
  web: [WEB_HATALARI, webHatasi],
  git: [GIT_HATALARI, gitHatasi],
  python: [PY_HATALARI, pyHatasi],
};

const ORNEK: Record<string, string> = {
  cpp: "expected ';'",
  asm8086: "symbol not defined",
  tsql: "Msg 207",
  javascript: "is not defined",
  web: "ortalanmıyor",
  git: "rejected",
  python: "is not defined",
};

/** Bütün eğitimlerin hata iletilerini tek yerde arar (0.9.4). Yapay zekâ yoktur; metin yalnız yerelde eşleştirilir. */
export default function HataRehberi(props: {
  profil: string;
  dil: string;
  onDers: (m: LessonMeta) => void;
}) {
  const t = metinler().hatalar;
  const [dil, setDil] = useState(REHBER[props.dil] ? props.dil : "cpp");
  const [q, setQ] = useState("");
  const [maddeler, bul] = REHBER[dil] ?? [[], () => undefined];
  const [, yenile] = useState(0);
  const l = hataAra(maddeler, bul, q);
  const sik = hataSayilari(props.profil, dil)
    .flatMap(([id, n]) => {
      const m = maddeler.find((x) => x.id === id);
      return m ? [{ m, n }] : [];
    })
    .slice(0, 5);
  return (
    <div className="pb-lesson-page pb-genis">
      <h1>{t.baslik}</h1>
      <p className="pb-lesson-summary">{t.giris}</p>
      {dil === "tsql" && <p className="pb-demo-note">{t.sql}</p>}
      <div className="pb-filtreler">
        <Secim
          ad={cev("Dil")}
          deger={dil}
          secenekler={DILLER}
          degistir={setDil}
        />
        <label className="pb-secim pb-hata-ara">
          <span>{t.ara}</span>
          <input
            type="search"
            value={q}
            maxLength={500}
            placeholder={t.ornek(ORNEK[dil] ?? "")}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>
      {!q && sik.length > 0 && (
        <section className="pb-card" aria-labelledby="pb-sik-hata">
          <h2 id="pb-sik-hata">{t.sik}</h2>
          <ol>
            {sik.map(({ m, n }) => (
              <li key={m.id}>
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => setQ(m.ad)}
                >
                  {m.ad}
                </button>
                {` · ${t.derleme(n)}`}
              </li>
            ))}
          </ol>
          <p className="pb-demo-note">{t.sikNot}</p>
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              hataSil(props.profil, dil);
              yenile((x) => x + 1);
            }}
          >
            {t.sikSil}
          </button>
        </section>
      )}
      <p role="status">{l.length ? t.adet(l.length) : t.yok}</p>
      {l.map((m) => {
        const ders = CATALOG.find((x) => x.id === m.ders);
        return (
          <details
            key={`${m.id}-${l.length === 1}`}
            className="pb-hata-madde"
            open={l.length === 1 || undefined}
          >
            <summary>
              <strong>{m.ad}</strong>
              {m.uyari && <small>{t.uyari}</small>}
              {m.ileti && <code lang="en">{`${m.no?.[0]}: ${m.ileti}`}</code>}
            </summary>
            <p>
              <b>{t.anlam}</b> {m.anlam}
            </p>
            <p>
              <b>{t.neden}:</b> {m.neden}
            </p>
            {m.hatirla && (
              <p>
                <b>{t.hatirla}:</b> {m.hatirla}
              </p>
            )}
            <div className="pb-hata-ornek">
              {(
                [
                  [t.hatali, m.yanlis],
                  [t.dogru, m.dogru],
                ] as const
              ).map(([ad, kod]) => (
                <div key={ad}>
                  <span>{ad}</span>
                  <RenkliKod kod={kod} dil={soruDili(dil)} />
                </div>
              ))}
            </div>
            {ders && (
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => props.onDers(ders)}
              >
                {t.ders(ders.title)}
              </button>
            )}
          </details>
        );
      })}
    </div>
  );
}
