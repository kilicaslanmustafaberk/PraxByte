import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { readSession, writeSession } from "../session";
import { CATALOG, type LessonMeta } from "./catalog";
import {
  type Dizin,
  type SoruTuru,
  TUR_ADLARI,
  ZORLUKLAR,
  type Zorluk,
} from "./dizin";
import { DILLER, konular, Secim } from "./Filtreler";
import type { Ogrenme } from "./ogrenme";
import {
  gecerliOturum,
  havuz,
  type Kaynak,
  oturumSonucu,
  type PratikOturumu,
  type PratikSecimi,
  type PratikSorusu,
  siradaki,
  yanitIsle,
} from "./pratikPlani";
import SoruKarti from "./SoruKarti";
import { soruGecerli, soruOzeti } from "./soru";

/** Süren oturum yalnız uygulama açıkken durur; verilen yanıtlar profile zaten işlenmiştir. */
const ANAHTAR = "praxbyte.pratik";
const TURLER = Object.keys(TUR_ADLARI) as SoruTuru[];

const rastgele = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};

function acikOturum(): PratikOturumu | null {
  const o = readSession<unknown>(ANAHTAR);
  return gecerliOturum(o) ? o : null;
}

const varsayilan = (dil: string): PratikSecimi => ({
  dil,
  moduller: [],
  zorluk: "",
  turler: [],
  adet: 10,
  kaynak: "tum",
});

/** Karışık pratik (0.8.7B). Süre, puan ve günlük hedef yoktur. */
export default function Pratik(props: {
  dizin: Dizin;
  ogrenme: Ogrenme;
  dil: string;
  onDers: (m: LessonMeta) => void;
  onYanlislar: () => void;
}) {
  const { dizin, ogrenme } = props;
  const [oturum, setOturum] = useState(acikOturum);
  const [secim, setSecim] = useState<PratikSecimi>(
    () => oturum?.secim ?? varsayilan(props.dil),
  );
  const [bekliyor, setBekliyor] = useState(false);
  const [uyari, setUyari] = useState<string | null>(null);
  // Yeni soru ve sonuç baştan görünür; ekran okuyucu ve klavye de oradan sürer.
  const baslik = useRef<HTMLHeadingElement>(null);
  const adim = oturum ? `${oturum.sorular.length}|${oturum.bitti}` : "";
  const ilkAdim = useRef(adim);
  useEffect(() => {
    if (ilkAdim.current === adim) return;
    ilkAdim.current = adim;
    baslik.current?.focus({ preventScroll: true });
    baslik.current?.scrollIntoView({ block: "center" });
  }, [adim]);

  const kaydet = (o: PratikOturumu | null) => {
    writeSession(ANAHTAR, o);
    setOturum(o);
  };
  const gecmis = ogrenme.durum?.history ?? [];
  const calisilan = useMemo(() => {
    const d = ogrenme.durum;
    return new Set([
      ...(d?.history ?? []).map((h) => h.lessonId),
      ...(d?.activity ?? []).filter((a) => a.lastAt).map((a) => a.lessonId),
      ...(d?.progress ?? []).filter((p) => p.completed).map((p) => p.lessonId),
    ]);
  }, [ogrenme.durum]);
  const adaylar = useMemo(
    () => havuz(dizin, CATALOG, secim, gecmis, calisilan),
    [dizin, secim, gecmis, calisilan],
  );

  /** Sıradaki soruyu seçer ve göstermeden önce doğru yanıtının kabul edildiğini denetler. */
  const ekle = async (o: PratikOturumu) => {
    setBekliyor(true);
    setUyari(null);
    try {
      const n = o.sorular.length;
      let yeni: PratikSorusu | null = null;
      if (o.liste) yeni = o.liste[n] ?? null;
      else {
        const aday =
          o.secim === secim
            ? adaylar
            : havuz(dizin, CATALOG, o.secim, gecmis, calisilan);
        const ozetler = new Set<string>();
        for (const s of o.sorular) {
          const g = await uretec(s);
          if (g) ozetler.add(soruOzeti(g.make(s.seed)));
        }
        const kayit = new Map(
          gecmis.map((h) => [
            `${h.lessonId}|${h.exerciseId}|${h.seed}|${h.generator}`,
            h.digest,
          ]),
        );
        // Uygun çıkmayan soru bu seçimde yeniden önerilmez.
        const atlanan: PratikSorusu[] = [];
        for (let deneme = 0; deneme < 25 && !yeni; deneme++) {
          const s = siradaki(aday, [...atlanan, ...o.sorular], rastgele);
          if (!s) break;
          atlanan.push(s);
          const ex = (await uretec(s))?.make(s.seed);
          const ozet = kayit.get(`${s.ders}|${s.soru}|${s.seed}|${s.surum}`);
          // İçeriği değişmiş eski yanlış, aynı soruymuş gibi sorulmaz.
          if (ex && ozet && ozet !== soruOzeti(ex)) continue;
          // Yeni değerlerle aynı soru çıkarsa başka değer denenir; son denemede kabul edilir.
          const yinelenen = !!ex && ozetler.has(soruOzeti(ex));
          if (ex && soruGecerli(ex) && (!yinelenen || deneme >= 20)) yeni = s;
        }
      }
      if (yeni)
        kaydet({
          ...o,
          sorular: [...o.sorular, yeni],
          yanitlar: [...o.yanitlar, null],
        });
      else if (n) kaydet({ ...o, bitti: true });
      else setUyari("Bu seçime uyan soru bulunamadı. Seçimi genişlet.");
    } catch {
      setUyari("Soru hazırlanamadı. Yeniden dene.");
    } finally {
      setBekliyor(false);
    }
  };
  const basla = (s: PratikSecimi, liste?: PratikSorusu[]) =>
    void ekle({
      secim: s,
      sorular: [],
      yanitlar: [],
      bitti: false,
      ...(liste ? { liste } : {}),
    });

  if (oturum?.bitti)
    return (
      <Sonuc
        baslik={baslik}
        oturum={oturum}
        uyari={uyari}
        bekliyor={bekliyor}
        onDers={props.onDers}
        onTekrar={(liste) => basla(oturum.secim, liste)}
        onYeni={() => {
          setSecim(oturum.secim);
          kaydet(null);
        }}
        onYanlislar={props.onYanlislar}
      />
    );

  if (oturum) {
    const n = oturum.sorular.length;
    const soru = oturum.sorular[n - 1] as PratikSorusu;
    const yanit = oturum.yanitlar[n - 1] ?? null;
    const hedef = oturum.liste?.length ?? oturum.secim.adet;
    const son = hedef > 0 && n >= hedef;
    const m = CATALOG.find((l) => l.id === soru.ders);
    return (
      <div className="pb-lesson-page">
        <h1 ref={baslik} tabIndex={-1}>
          Karışık pratik
        </h1>
        <p className="pb-lesson-num" role="status">
          {`Soru ${n}${hedef ? ` / ${hedef}` : ""}`}
          {m && ` · ${m.course.title} · ${m.module.title}`}
        </p>
        <SoruKarti
          key={n}
          soru={soru}
          tekrar={oturum.secim.kaynak === "yanlis" || !!oturum.liste}
          sabit
          onAttempt={(q, y) => {
            kaydet({
              ...oturum,
              yanitlar: [
                ...oturum.yanitlar.slice(0, -1),
                yanitIsle(yanit, y.ok, y.helped),
              ],
            });
            ogrenme.deneme({
              lessonId: q.ders,
              exerciseId: q.soru,
              generator: q.surum,
              ...y,
            });
          }}
        />
        {uyari && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {uyari}
          </p>
        )}
        <div className="pb-ex-actions">
          {!son && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={bekliyor}
              onClick={() => void ekle(oturum)}
            >
              {yanit ? "Sonraki soru" : "Boş bırak ve geç"}
            </button>
          )}
          <button
            type="button"
            className={son ? "pb-button pb-button-primary" : "pb-button"}
            disabled={bekliyor}
            onClick={() => kaydet({ ...oturum, bitti: true })}
          >
            Pratiği bitir
          </button>
          {m && (
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onDers(m)}
            >
              Derse git
            </button>
          )}
        </div>
      </div>
    );
  }

  const degistir = (d: Partial<PratikSecimi>) => {
    setUyari(null);
    setSecim({ ...secim, ...d });
  };
  const isaretle = <T extends string>(liste: T[], x: T) =>
    liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x];
  const dilinTurleri = TURLER.filter((t) =>
    CATALOG.some(
      (l) =>
        l.course.id === secim.dil &&
        dizin.dersler[l.id]?.sorular.some((q) => q.turler.includes(t)),
    ),
  );
  const farkli = new Set(adaylar.map((a) => `${a.ders}|${a.soru}|${a.seed}`));
  const yanlistan = secim.kaynak === "yanlis";
  return (
    <div className="pb-lesson-page">
      <h1 ref={baslik} tabIndex={-1}>
        Karışık pratik
      </h1>
      <p className="pb-lesson-summary">
        Seçtiğin konulardan karışık sorular çöz. Süre sınırı yok; istediğin
        soruyu boş geçebilir, istediğin an bitirebilirsin.
      </p>
      <div className="pb-filtreler">
        <Secim
          ad="Dil"
          deger={secim.dil}
          secenekler={DILLER}
          degistir={(dil) =>
            setSecim({ ...secim, dil, moduller: [], turler: [] })
          }
        />
        <Secim
          ad="Sorular"
          deger={secim.kaynak}
          secenekler={[
            ["tum", "Tüm konulardan"],
            ["calisilan", "Yalnız çalıştığım derslerden"],
            ["yanlis", "Yalnız yanlış sorularım"],
          ]}
          degistir={(k) => degistir({ kaynak: k as Kaynak })}
        />
        <Secim
          ad="Zorluk"
          deger={secim.zorluk}
          secenekler={[
            ["", "Karışık"],
            ...ZORLUKLAR.map((z): [string, string] => [z, z]),
          ]}
          degistir={(z) => degistir({ zorluk: z as Zorluk | "" })}
        />
        <Secim
          ad="Soru sayısı"
          deger={String(secim.adet)}
          secenekler={[
            ["5", "5 soru"],
            ["10", "10 soru"],
            ["20", "20 soru"],
            ["0", "Serbest"],
          ]}
          degistir={(a) => degistir({ adet: Number(a) })}
        />
      </div>
      <fieldset className="pb-coklu">
        <legend>Soru türü (seçmezsen hepsi)</legend>
        {dilinTurleri.map((t) => (
          <label key={t}>
            <input
              type="checkbox"
              checked={secim.turler.includes(t)}
              onChange={() => degistir({ turler: isaretle(secim.turler, t) })}
            />
            {TUR_ADLARI[t]}
          </label>
        ))}
      </fieldset>
      <fieldset className="pb-coklu">
        <legend>Konular (seçmezsen hepsi)</legend>
        {konular(secim.dil).map(([kod, ad]) => (
          <label key={kod}>
            <input
              type="checkbox"
              checked={secim.moduller.includes(kod)}
              onChange={() =>
                degistir({ moduller: isaretle(secim.moduller, kod) })
              }
            />
            {ad}
          </label>
        ))}
      </fieldset>
      <p className="pb-lesson-summary" role="status">
        {farkli.size === 0
          ? yanlistan
            ? "Bu seçimde düzeltilmemiş yanlış soru yok."
            : secim.kaynak === "calisilan"
              ? "Bu seçimde çalıştığın ders yok. Önce bir ders aç ya da “Tüm konulardan” seç."
              : "Bu seçime uyan soru yok."
          : yanlistan
            ? `${farkli.size} yanlış soru, aynı değerlerle yeniden sorulacak.`
            : `${farkli.size} farklı alıştırma; her soruda yeni değerler üretilir.`}
      </p>
      {uyari && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {uyari}
        </p>
      )}
      <button
        type="button"
        className="pb-button pb-button-primary"
        disabled={bekliyor || farkli.size === 0}
        onClick={() => basla(secim)}
      >
        Pratiğe başla
      </button>
    </div>
  );
}

async function uretec(s: PratikSorusu) {
  const c = await CATALOG.find((l) => l.id === s.ders)?.load();
  return c?.exercises.find((g) => g.id === s.soru && g.version === s.surum);
}

function Sonuc(props: {
  baslik: RefObject<HTMLHeadingElement | null>;
  oturum: PratikOturumu;
  uyari: string | null;
  bekliyor: boolean;
  onDers: (m: LessonMeta) => void;
  onTekrar: (liste: PratikSorusu[]) => void;
  onYeni: () => void;
  onYanlislar: () => void;
}) {
  const s = useMemo(() => oturumSonucu(props.oturum, CATALOG), [props.oturum]);
  const t = s.toplam;
  const kutular: [string, number][] = [
    ["Doğru", t.dogru],
    ["Yanlış", t.yanlis],
    ...(t.cozumle ? [["Çözüme bakılan", t.cozumle] as [string, number]] : []),
    ["Boş", t.bos],
  ];
  return (
    <div className="pb-lesson-page">
      <h1 ref={props.baslik} tabIndex={-1}>
        Pratik sonucu
      </h1>
      <p className="pb-lesson-summary">
        Doğru ve yanlış, her sorudaki ilk yanıtına göre sayılır.
        {t.duzelen > 0 &&
          ` Yanlış yanıtladığın ${t.duzelen} soruyu sonra doğru çözdün.`}
      </p>
      <dl className="pb-sayilar">
        {kutular.map(([ad, n]) => (
          <div key={ad}>
            <dt>{ad}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <h2>Konulara göre</h2>
      <div className="pb-tablo-kaydir">
        <table className="pb-lesson-table">
          <thead>
            <tr>
              <th scope="col">Konu</th>
              <th scope="col">Doğru</th>
              <th scope="col">Yanlış</th>
              <th scope="col">Çözüme bakılan</th>
              <th scope="col">Boş</th>
            </tr>
          </thead>
          <tbody>
            {s.konular.map((k) => (
              <tr key={k.baslik}>
                <th scope="row">{k.baslik}</th>
                <td>{`${k.dogru} / ${k.toplam}`}</td>
                <td>{k.yanlis}</td>
                <td>{k.cozumle}</td>
                <td>{k.bos}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {s.oneri.length > 0 && (
        <>
          <h2>Tekrar önerilen dersler</h2>
          <ul className="pb-oneri">
            {s.oneri.flatMap((k) =>
              [...k.dersler].map((id) => {
                const m = CATALOG.find((l) => l.id === id);
                return (
                  m && (
                    <li key={id} className="pb-oneri-satir">
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => props.onDers(m)}
                      >
                        {m.title}
                      </button>
                      <span className="pb-lesson-summary">{k.baslik}</span>
                    </li>
                  )
                );
              }),
            )}
          </ul>
        </>
      )}
      {props.uyari && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {props.uyari}
        </p>
      )}
      <div className="pb-ex-actions">
        {s.yanlislar.length > 0 && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={props.bekliyor}
            onClick={() => props.onTekrar(s.yanlislar)}
          >
            {`Yanlışları yeniden çöz (${s.yanlislar.length})`}
          </button>
        )}
        <button
          type="button"
          className={
            s.yanlislar.length ? "pb-button" : "pb-button pb-button-primary"
          }
          onClick={props.onYeni}
        >
          Yeni pratik
        </button>
        <button type="button" className="pb-button" onClick={props.onYanlislar}>
          Tüm yanlışlarım
        </button>
      </div>
    </div>
  );
}
