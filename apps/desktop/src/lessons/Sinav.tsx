import { useEffect, useMemo, useRef, useState } from "react";
import { cevAd, metinler, yerel } from "../dil";
import { useYardimBaglami } from "../ogretmen/baglam";
import { useProfileState } from "../profile/store";
import {
  oku,
  ozetEkle,
  type SoruKaydi,
  sonucIsle,
  yaz,
} from "../sorular/kayit";
import {
  alanlar,
  benzerSorular,
  type Kimlik,
  type SinavOturumu,
  type SinavSecimi,
  type Soru,
  type SoruTipi,
  sinavHavuzu,
  sinavSec,
  sinavSonucu,
  tamamlaDenetle,
  type Yanit,
  yanitlandi,
} from "../sorular/sinav";
import type { HataSorusu, SoruDili, TahminSorusu } from "../sorular/tip";
import { dersCalismalari, type Uygulama } from "../uygulamalar/tip";
import { YUKLE } from "../uygulamalar/yukle";
import { CATALOG, type LessonMeta } from "./catalog";
import { type Dizin, type SoruTuru, ZORLUKLAR, type Zorluk } from "./dizin";
import { Code, FillInput, SoruVerisi, WriteInput } from "./Exercises";
import { konular, Secim } from "./Filtreler";
import { dersKarsilastirmalari } from "./karsilastirmalar";
import { egitimRengi } from "./kodRengi";
import type { Ogrenme } from "./ogrenme";
import { havuz } from "./pratikPlani";
import { soruGecerli, soruOzeti } from "./soru";
import {
  Secenekler,
  SORULAR,
  SoruKodu,
  SoruTablolari,
  soruDili,
} from "./soruParcalari";
import { SorguMetni } from "./tsql/Gorunum";
import type { FillExercise, WriteExercise } from "./types";

const rastgele = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};
const VARSAYILAN: SinavSecimi = {
  moduller: [],
  zorluk: "",
  tipler: [],
  adet: 10,
  dakika: 0,
  tamamlanan: false,
};
const TIPLER: SoruTipi[] = ["hata", "tahmin", "ders", "tamamla"];
const saat = (sn: number) =>
  `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}`;

interface Banka {
  HATALAR: HataSorusu[];
  TAHMINLER: TahminSorusu[];
}
/** Kimlikten sorunun kendisi. İçeriği değişmiş ya da kaldırılmış soru null olur. */
async function soruAc(k: Kimlik, b: Banka): Promise<Soru | null> {
  if (k.tip === "hata") {
    const q = b.HATALAR.find((x) => x.id === k.id);
    return q ? { tip: "hata", ders: q.ders, q } : null;
  }
  if (k.tip === "tahmin") {
    const q = b.TAHMINLER.find((x) => x.id === k.id);
    return q ? { tip: "tahmin", ders: q.ders, q } : null;
  }
  const c = await CATALOG.find((l) => l.id === k.ders)?.load();
  const q = c?.exercises
    .find((g) => g.id === k.soru && g.version === k.surum)
    ?.make(k.seed);
  if (!q || !soruGecerli(q) || (k.ozet && soruOzeti(q) !== k.ozet)) return null;
  if (q.kind === "choice") return { tip: "ders", ders: k.ders, q };
  return q.kind === "fill" || q.kind === "write"
    ? { tip: "tamamla", ders: k.ders, q }
    : null;
}

interface Props {
  dizin: Dizin;
  ogrenme: Ogrenme;
  dil: string;
  onDers: (l: LessonMeta) => void;
  onCalisma: (id: string) => void;
  onKarsilastir: (id: string) => void;
}

/** Sınav modu (0.9.4): sınav sürerken doğru cevap gösterilmez; yarım kalan sınav kaldığı yerden sürer. */
export default function Sinav(props: Props) {
  const dil = soruDili(props.dil);
  const m = metinler().sinav;
  const ms = metinler().soru;
  const profil = useProfileState().active?.id ?? "";
  const [banka, setBanka] = useState<Banka | null>(null);
  const [kayit, setKayit] = useState(() => oku(profil, dil));
  const [acik, setAcik] = useState<{
    o: SinavOturumu;
    sorular: Soru[];
    not: string;
    /** Bitirmeden önce yanıtlanmış banka soruları (0.9.5). */
    bilinen?: Set<string>;
  } | null>(null);
  const [secim, setSecim] = useState(kayit.sinav?.secim ?? VARSAYILAN);
  const [bekliyor, setBekliyor] = useState(false);
  const [uyari, setUyari] = useState("");
  const [sigmadi, setSigmadi] = useState(false);
  const baslik = useRef<HTMLHeadingElement>(null);
  const adim = acik ? `${acik.o.yer}|${acik.o.bitti}` : "";
  const ilk = useRef(adim);
  const surer = !!acik && !acik.o.bitti;
  useYardimBaglami(
    () => (surer ? { yer: "sinav", dil, sinav: true } : null),
    [surer, dil],
  );
  useEffect(() => {
    let canli = true;
    SORULAR[dil]().then(
      (b) => canli && setBanka(b),
      () => canli && setUyari(ms.acilamadi),
    );
    return () => {
      canli = false;
    };
  }, [dil, ms]);
  useEffect(() => {
    if (ilk.current === adim) return;
    ilk.current = adim;
    baslik.current?.focus({ preventScroll: true });
    baslik.current?.scrollIntoView({ block: "nearest" });
  }, [adim]);

  const { durum } = props.ogrenme;
  const dersler = useMemo(
    () => CATALOG.filter((l) => l.course.id === dil),
    [dil],
  );
  const havuzKur = (secim: SinavSecimi) => {
    if (!banka) return [];
    const tamam = new Set(
      (durum?.progress ?? []).filter((p) => p.completed).map((p) => p.lessonId),
    );
    const ders = (turler: SoruTuru[]) =>
      havuz(
        props.dizin,
        dersler,
        { dil, moduller: [], zorluk: "", turler, adet: 0, kaynak: "tum" },
        [],
        new Set(),
      );
    return sinavHavuzu(
      secim,
      dersler,
      { hatalar: banka.HATALAR, tahminler: banka.TAHMINLER },
      ders(["choice"]),
      tamam,
      ders(["fill", "write"]),
    );
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: havuzKur yalnız bu değerleri okur
  const adaylar = useMemo(
    () => havuzKur(secim),
    [banka, durum, props.dizin, dersler, dil, secim],
  );

  const sakla = (k: SoruKaydi) => {
    setKayit(k);
    setSigmadi(!yaz(profil, dil, k));
  };
  const surekli = (o: SinavOturumu | null) =>
    sakla({ ...oku(profil, dil), sinav: o });

  const ac = async (o: SinavOturumu, b: Banka, yeni: boolean) => {
    const l = await Promise.all(o.sorular.map((k) => soruAc(k, b)));
    const tut = l.flatMap((s, i) => (s ? [i] : []));
    const cikan = l.length - tut.length;
    if (!tut.length) throw new Error("soru yok");
    const once = tut.filter((i) => i < o.yer).length;
    const n: SinavOturumu = {
      ...o,
      sorular: tut.map((i) => {
        const k = o.sorular[i] as Kimlik;
        const s = l[i];
        return k.tip === "ders" && (s?.tip === "ders" || s?.tip === "tamamla")
          ? { ...k, ozet: soruOzeti(s.q) }
          : k;
      }),
      yanitlar: tut.map((i) => o.yanitlar[i] ?? {}),
      yer: Math.min(once, tut.length - 1),
      isaret: tut.flatMap((i, j) => (o.isaret?.includes(i) ? [j] : [])),
    };
    return {
      o: n,
      sorular: tut.map((i) => l[i] as Soru),
      not: cikan && !yeni ? m.degisti(cikan) : "",
    };
  };
  const calistir = async (is: () => Promise<void>) => {
    setBekliyor(true);
    setUyari("");
    try {
      await is();
    } catch {
      setUyari(m.hazirlanamadi);
    } finally {
      setBekliyor(false);
    }
  };
  const basla = (sorular: Kimlik[], tekrar: boolean) =>
    void calistir(async () => {
      if (!banka) return;
      const a = await ac(
        {
          secim,
          sorular,
          yanitlar: sorular.map(() => ({})),
          yer: 0,
          kalan: secim.dakika ? sorular.length * secim.dakika * 60 : null,
          bitti: false,
          ...(tekrar && { tekrar }),
        },
        banka,
        true,
      );
      surekli(a.o);
      setAcik(a);
    });
  const bitir = (a: NonNullable<typeof acik>, not = "") => {
    const r = sinavSonucu(a.sorular, a.o.yanitlar, CATALOG);
    const simdi = Date.now();
    const bilinen = new Set(Object.keys(oku(profil, dil).sonuc));
    let k: SoruKaydi = { ...oku(profil, dil), sinav: null };
    a.sorular.forEach((s, i) => {
      const d = r.durumlar[i];
      if (d === "bos" || d === "belirsiz") return;
      const kim = a.o.sorular[i];
      if (s.tip === "hata" || s.tip === "tahmin")
        k = sonucIsle(k, s.q.id, s.ders, d === "dogru", simdi);
      else if (kim?.tip === "ders")
        props.ogrenme.deneme({
          lessonId: s.ders,
          exerciseId: kim.soru,
          generator: kim.surum,
          seed: kim.seed,
          digest: soruOzeti(s.q),
          ok: d === "dogru",
          helped: false,
          reason: null,
        });
    });
    sakla(
      ozetEkle(k, {
        zaman: simdi,
        ...r.toplam,
        ...(a.o.tekrar && { tekrar: true }),
      }),
    );
    setAcik({ ...a, o: { ...a.o, bitti: true }, not, bilinen });
  };

  const kayitUyarisi = sigmadi && (
    <p className="pb-notice pb-notice-warn" role="alert">
      {ms.kayitYok}
    </p>
  );
  if (acik?.o.bitti)
    return (
      <div className="pb-lesson-page pb-soru">
        <h1 ref={baslik} tabIndex={-1}>
          {m.sonuc}
        </h1>
        {acik.not && (
          <p className="pb-notice" role="note">
            {acik.not}
          </p>
        )}
        {uyari && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {uyari}
          </p>
        )}
        {kayitUyarisi}
        <Sonuc
          {...acik}
          dil={dil}
          onDers={props.onDers}
          onCalisma={props.onCalisma}
          onKarsilastir={props.onKarsilastir}
          bekliyor={bekliyor}
          onTekrar={(eksik) =>
            basla(
              benzerSorular(
                eksik,
                acik.o.sorular,
                havuzKur(VARSAYILAN),
                rastgele,
              ),
              true,
            )
          }
          onYeni={() => setAcik(null)}
        />
      </div>
    );
  if (acik)
    return (
      <div className="pb-lesson-page pb-soru">
        <h1 ref={baslik} tabIndex={-1}>
          {ms.sira(acik.o.yer + 1, acik.sorular.length)}
        </h1>
        {acik.not && (
          <p className="pb-notice" role="note">
            {acik.not}
          </p>
        )}
        {kayitUyarisi}
        <Kosu
          {...acik}
          dil={dil}
          onDegis={(o, kaydet) => {
            setAcik({ ...acik, o });
            if (kaydet) surekli(o);
          }}
          onAra={(o) => {
            surekli(o);
            setAcik(null);
          }}
          onBitir={(o, sureden) =>
            bitir({ ...acik, o }, sureden ? m.sureBitti : "")
          }
        />
      </div>
    );

  const yarim = kayit.sinav;
  const degistir = (d: Partial<SinavSecimi>) => {
    setUyari("");
    setSecim({ ...secim, ...d });
  };
  const isaretle = <T extends string>(l: T[], x: T) =>
    l.includes(x) ? l.filter((y) => y !== x) : [...l, x];
  return (
    <div className="pb-lesson-page pb-soru">
      <h1 ref={baslik} tabIndex={-1}>
        {m.baslik}
      </h1>
      <p className="pb-lesson-summary">{m.giris}</p>
      <p className="pb-lesson-summary">{m.not}</p>
      {uyari && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {uyari}
        </p>
      )}
      {kayitUyarisi}
      {yarim ? (
        <section className="pb-card" aria-labelledby="pb-sinav-yarim">
          <h2 id="pb-sinav-yarim">{m.yarim}</h2>
          <p>
            {m.yarimAlt(
              yarim.yanitlar.filter((y) => Object.keys(y).length).length,
              yarim.sorular.length,
            )}
            {yarim.kalan !== null && ` ${m.kalan(saat(yarim.kalan))}`}
          </p>
          <div className="pb-uyg-dugmeler">
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={bekliyor || !banka}
              onClick={() =>
                void calistir(async () => {
                  if (banka) setAcik(await ac(yarim, banka, false));
                })
              }
            >
              {m.surdur}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={bekliyor || !banka}
              onClick={() =>
                void calistir(async () => {
                  if (banka) bitir(await ac(yarim, banka, false));
                })
              }
            >
              {m.yarimBitir}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={bekliyor}
              onClick={() => surekli(null)}
            >
              {m.yarimSil}
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="pb-filtreler">
            <Secim
              ad={m.adet}
              deger={String(secim.adet)}
              secenekler={["10", "20", "30", "50"].map((n) => [n, n])}
              degistir={(n) => degistir({ adet: Number(n) })}
            />
            <Secim
              ad={ms.zorluk}
              deger={secim.zorluk}
              secenekler={[
                ["", ms.karisik],
                ...ZORLUKLAR.map((z): [string, string] => [z, cevAd(z)]),
              ]}
              degistir={(z) => degistir({ zorluk: z as Zorluk | "" })}
            />
            <Secim
              ad={m.sure}
              deger={String(secim.dakika)}
              secenekler={[
                ["0", m.suresiz],
                ...[1, 2, 3].map((n): [string, string] => [
                  String(n),
                  m.dakika(n),
                ]),
              ]}
              degistir={(n) => degistir({ dakika: Number(n) })}
            />
            <Secim
              ad={m.kaynak}
              deger={secim.tamamlanan ? "t" : ""}
              secenekler={[
                ["", m.tum],
                ["t", m.tamamlanan],
              ]}
              degistir={(x) => degistir({ tamamlanan: x === "t" })}
            />
          </div>
          <fieldset className="pb-coklu">
            <legend>{m.turler}</legend>
            {TIPLER.map((t) => (
              <label key={t}>
                <input
                  type="checkbox"
                  checked={secim.tipler.includes(t)}
                  onChange={() =>
                    degistir({ tipler: isaretle(secim.tipler, t) })
                  }
                />
                {m.tipler[t]}
              </label>
            ))}
          </fieldset>
          <fieldset className="pb-coklu">
            <legend>{m.konular}</legend>
            {konular(dil).map(([kod, ad]) => (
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
            {bekliyor || !banka
              ? m.hazirlaniyor
              : adaylar.length
                ? m.var(adaylar.length, secim.adet)
                : m.yok}
          </p>
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={bekliyor || !adaylar.length}
            onClick={() =>
              basla(sinavSec(adaylar, secim.adet, rastgele), false)
            }
          >
            {m.basla}
          </button>
        </>
      )}
      {kayit.gecmis.length > 0 && (
        <section aria-labelledby="pb-sinav-gecmis">
          <h2 id="pb-sinav-gecmis">{m.gecmis}</h2>
          <ul className="pb-oneri">
            {kayit.gecmis
              .slice(-5)
              .reverse()
              .map((g) => (
                <li key={g.zaman} className="pb-oneri-satir">
                  <span>
                    {new Date(g.zaman).toLocaleString(yerel(), {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </span>
                  <span className="pb-lesson-summary">
                    {m.gecmisSatir(g.dogru, g.toplam)}
                    {g.tekrar && ` · ${m.tekrarSinavi}`}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Sorunun kodu ve verileri; doğru cevaba ilişkin hiçbir iz taşımaz. */
function SoruMetni(props: {
  s: Soru;
  dil: SoruDili;
  y: Yanit;
  degistir?: (y: Yanit) => void;
  no: number;
}) {
  const { s, dil, y } = props;
  const m = metinler().soru;
  const degis = (id: string) => (x: string) =>
    props.degistir?.({ ...y, [id]: x });
  const l = alanlar(s);
  const Bosluk =
    s.tip === "tamamla" && s.q.kind === "fill" ? FillInput : WriteInput;
  return (
    <>
      {s.tip === "ders" || s.tip === "tamamla" ? (
        <>
          <SoruVerisi ex={s.q} />
          {s.tip === "tamamla" && props.degistir ? (
            <Bosluk
              // Tür, bileşenle birlikte s.q.kind değerinden seçilir.
              ex={s.q as FillExercise & WriteExercise}
              value={l.map((a) => y[a.id] ?? "")}
              onChange={(v) =>
                props.degistir?.(
                  Object.fromEntries(
                    v.flatMap((x, i) => (x ? [[`b${i}`, x]] : [])),
                  ),
                )
              }
              onEnter={() => {}}
            />
          ) : dil === "tsql" ? (
            <SorguMetni satirlar={s.q.code} />
          ) : (
            <Code lines={s.q.code} dil={egitimRengi(dil)} />
          )}
          {s.q.input && s.q.input.length > 0 && (
            <pre className="pb-io">{s.q.input.join("\n")}</pre>
          )}
        </>
      ) : (
        s.tip === "hata" && (
          <>
            <dl className="pb-soru-bilgi">
              <div>
                <dt>{m.amac}</dt>
                <dd>{s.q.amac}</dd>
              </div>
              {s.q.girdi && (
                <div>
                  <dt>{m.girdi}</dt>
                  <dd>
                    <pre>{s.q.girdi}</pre>
                  </dd>
                </div>
              )}
              <div>
                <dt>{m.beklenen}</dt>
                <dd>
                  <pre>{s.q.sonuc}</pre>
                </dd>
              </div>
            </dl>
            <p className="pb-soru-belirti">{m.belirti[s.q.tur]?.[dil]}</p>
          </>
        )
      )}
      {(s.tip === "hata" || s.tip === "tahmin") && (
        <SoruKodu
          kod={s.q.kod}
          dil={dil}
          ad={s.tip === "hata" ? m.satirSec : s.q.soru}
          devre={s.tip === "tahmin" ? s.q.devre : undefined}
          sec={
            s.tip === "hata" && props.degistir
              ? {
                  grup: `s${props.no}.satir`,
                  secili: y.satir ?? "",
                  degistir: degis("satir"),
                }
              : undefined
          }
        />
      )}
      {props.degistir &&
        l
          .filter(
            (a) =>
              a.secenekler.length && (a.id !== "satir" || s.tip !== "hata"),
          )
          .map((a) => (
            <Secenekler
              key={a.id}
              grup={`s${props.no}.${a.id}`}
              ad={a.ad || m.nedenSec}
              secenekler={a.secenekler}
              secili={y[a.id] ?? ""}
              degistir={degis(a.id)}
              kod={s.tip === "tahmin"}
            />
          ))}
      {dil === "tsql" && (s.tip === "hata" || s.tip === "tahmin") && (
        <SoruTablolari kod={s.q.kod} />
      )}
    </>
  );
}

function Kosu(props: {
  o: SinavOturumu;
  sorular: Soru[];
  dil: SoruDili;
  onDegis: (o: SinavOturumu, kaydet: boolean) => void;
  onAra: (o: SinavOturumu) => void;
  onBitir: (o: SinavOturumu, sureden: boolean) => void;
}) {
  const { o, sorular } = props;
  const m = metinler().sinav;
  const [soruyor, setSoruyor] = useState(false);
  const son = useRef(props);
  son.current = props;
  const sureli = o.kalan !== null;
  // Süre yalnız sınav ekranı açıkken işler; bilgisayar uyursa geçen süre sayılmaz.
  useEffect(() => {
    if (!sureli) return;
    const t = window.setInterval(() => {
      const p = son.current;
      const kalan = (p.o.kalan ?? 0) - 1;
      if (kalan <= 0) {
        window.clearInterval(t);
        p.onBitir({ ...p.o, kalan: 0 }, true);
      } else p.onDegis({ ...p.o, kalan }, kalan % 10 === 0);
    }, 1000);
    return () => window.clearInterval(t);
  }, [sureli]);
  const s = sorular[o.yer];
  if (!s) return null;
  const dolu = (i: number) => {
    const q = sorular[i];
    return !!q && yanitlandi(q, o.yanitlar[i]);
  };
  const isaret = o.isaret ?? [];
  const isaretli = isaret.includes(o.yer);
  const bos = sorular.filter((_, i) => !dolu(i)).length;
  const git = (yer: number) => {
    setSoruyor(false);
    props.onDegis({ ...o, yer }, true);
  };
  const ders = CATALOG.find((l) => l.id === s.ders);
  return (
    <>
      <p className="pb-lesson-num">
        {ders?.module.title}
        {o.kalan !== null && (
          <span className="pb-sinav-sure">{m.kalan(saat(o.kalan))}</span>
        )}
      </p>
      <SoruMetni
        key={o.yer}
        no={o.yer}
        s={s}
        dil={props.dil}
        y={o.yanitlar[o.yer] ?? {}}
        degistir={(y) =>
          props.onDegis(
            { ...o, yanitlar: o.yanitlar.map((x, i) => (i === o.yer ? y : x)) },
            true,
          )
        }
      />
      <div className="pb-uyg-dugmeler">
        <button
          type="button"
          className="pb-button"
          disabled={o.yer === 0}
          onClick={() => git(o.yer - 1)}
        >
          {m.onceki}
        </button>
        {o.yer < sorular.length - 1 && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            onClick={() => git(o.yer + 1)}
          >
            {m.sonraki}
          </button>
        )}
        <button
          type="button"
          className={
            o.yer === sorular.length - 1
              ? "pb-button pb-button-primary"
              : "pb-button"
          }
          onClick={() =>
            bos || isaret.length ? setSoruyor(true) : props.onBitir(o, false)
          }
        >
          {m.bitir}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => props.onAra(o)}
        >
          {m.ara}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-pressed={isaretli}
          onClick={() =>
            props.onDegis(
              {
                ...o,
                isaret: isaretli
                  ? isaret.filter((x) => x !== o.yer)
                  : [...isaret, o.yer],
              },
              true,
            )
          }
        >
          {isaretli ? m.isaretKaldir : m.isaretle}
        </button>
      </div>
      {soruyor && (
        <div className="pb-notice" role="alert">
          <p>{m.bosVar(bos, isaret.length)}</p>
          <div className="pb-uyg-dugmeler">
            <button
              type="button"
              className="pb-button"
              onClick={() => setSoruyor(false)}
            >
              {m.don}
            </button>
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onBitir(o, false)}
            >
              {m.bitir}
            </button>
          </div>
        </div>
      )}
      <nav className="pb-sinav-yol" aria-label={m.sorular}>
        {sorular.map((_, i) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: soru sırası sabit
            key={i}
            type="button"
            data-dolu={dolu(i) || undefined}
            data-isaret={isaret.includes(i) || undefined}
            aria-current={i === o.yer ? "step" : undefined}
            aria-label={m.soru(i + 1, dolu(i), isaret.includes(i))}
            onClick={() => git(i)}
          >
            {i + 1}
          </button>
        ))}
      </nav>
    </>
  );
}

function Sonuc(props: {
  o: SinavOturumu;
  sorular: Soru[];
  dil: SoruDili;
  bilinen?: Set<string>;
  bekliyor: boolean;
  onDers: (l: LessonMeta) => void;
  onCalisma: (id: string) => void;
  onKarsilastir: (id: string) => void;
  onTekrar: (eksik: Kimlik[]) => void;
  onYeni: () => void;
}) {
  const { o, sorular } = props;
  const [calismalar, setCalismalar] = useState<Uygulama[]>([]);
  useEffect(() => {
    let canli = true;
    // Öneri yüklenemezse sonuç yine eksiksiz görünür.
    YUKLE[props.dil]?.().then(
      (x) => canli && setCalismalar(x.UYGULAMALAR),
      () => {},
    );
    return () => {
      canli = false;
    };
  }, [props.dil]);
  const dersler = CATALOG.filter((l) => l.course.id === props.dil);
  const m = metinler().sinav;
  const ms = metinler().soru;
  const r = useMemo(
    () => sinavSonucu(sorular, o.yanitlar, CATALOG),
    [sorular, o],
  );
  const t = r.toplam;
  const eksik = o.sorular.filter((_, i) => r.durumlar[i] !== "dogru");
  const eski = sorular.map((s) => !!props.bilinen?.has(s.q.id));
  const ilk = sorular.flatMap((_, i) => (eski[i] ? [] : [r.durumlar[i]]));
  const yaz = (s: Soru, id: string, v: string | undefined) =>
    !v ? m.bos : s.tip === "hata" && id === "satir" ? ms.satir(Number(v)) : v;
  return (
    <>
      <p>{m.ozet(t.dogru, t.toplam, r.yuzde)}</p>
      {o.tekrar ? (
        <p>{m.tekrarNot}</p>
      ) : (
        ilk.length < sorular.length && (
          <p>
            {m.ilk(
              ilk.filter((d) => d === "dogru").length,
              ilk.length,
              sorular.length - ilk.length,
            )}
          </p>
        )
      )}
      {t.belirsiz > 0 && <p>{m.belirsizNot(t.belirsiz)}</p>}
      <p className="pb-lesson-summary">{m.not}</p>
      <dl className="pb-sayilar">
        {(["dogru", "yanlis", "bos", "belirsiz"] as const).map((d) => (
          <div key={d} data-durum={d}>
            <dt>{m[d]}</dt>
            <dd>{t[d]}</dd>
          </div>
        ))}
      </dl>
      <p className="pb-lesson-summary">
        {m.sayilarToplam(t.dogru, t.yanlis, t.bos, t.belirsiz, t.toplam)}
      </p>
      <h2>{m.konulara}</h2>
      <div className="pb-tablo-kaydir">
        <table className="pb-lesson-table">
          <thead>
            <tr>
              {[m.konu, m.dogru, m.yanlis, m.bos, m.belirsiz].map((x) => (
                <th key={x} scope="col">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.konular.map((k) => (
              <tr key={k.ad}>
                <th scope="row">{k.ad}</th>
                <td>{`${k.dogru} / ${k.toplam}`}</td>
                <td>{k.yanlis}</td>
                <td>{k.bos}</td>
                <td>{k.belirsiz}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {r.tekrar.length > 0 && (
        <>
          <h2>{m.tekrar}</h2>
          <p className="pb-lesson-summary">{m.tekrarAlt}</p>
          <ul className="pb-oneri pb-sinav-oneri">
            {r.tekrar.map((l) => {
              const ornek = dersKarsilastirmalari(l.id)[0];
              const is = dersCalismalari(calismalar, dersler, l.id, 1)[0]?.u;
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    className="pb-metin-dugme"
                    onClick={() => props.onDers(l)}
                  >
                    {m.oneriDers(l.title)}
                  </button>
                  {ornek && (
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => props.onKarsilastir(ornek.id)}
                    >
                      {m.oneriOrnek(ornek.baslik)}
                    </button>
                  )}
                  {is && (
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => props.onCalisma(is.id)}
                    >
                      {m.oneriIs(is.ad)}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="pb-uyg-dugmeler">
        {eksik.length > 0 && (
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={props.bekliyor}
            onClick={() => props.onTekrar(eksik)}
          >
            {m.yanlisTekrar(eksik.length)}
          </button>
        )}
        <button
          type="button"
          className={eksik.length ? "pb-button" : "pb-button pb-button-primary"}
          onClick={props.onYeni}
        >
          {m.yeni}
        </button>
      </div>
      <h2>{m.incele}</h2>
      <div className="pb-sinav-incele">
        {sorular.map((s, i) => {
          const d = r.durumlar[i] ?? "bos";
          const y = o.yanitlar[i] ?? {};
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: soru sırası sabit
            <details key={i} data-durum={d}>
              <summary>{`${ms.sira(i + 1, sorular.length)} · ${m[d]}`}</summary>
              <SoruMetni s={s} dil={props.dil} y={y} no={i} />
              <dl className="pb-soru-bilgi">
                {alanlar(s).map((a) => (
                  <div key={a.id}>
                    <dt>
                      {a.ad ||
                        (s.tip === "tamamla"
                          ? m.bosluk(Number(a.id.slice(1)) + 1)
                          : a.id === "satir"
                            ? ms.satirSec
                            : ms.nedenSec)}
                    </dt>
                    <dd>{`${m.senin}: ${yaz(s, a.id, y[a.id])}`}</dd>
                    <dd>{`${m.dogruYanit}: ${yaz(s, a.id, a.dogru)}`}</dd>
                  </div>
                ))}
              </dl>
              {s.tip === "hata" && (
                <pre className="pb-soru-fark">
                  <del>{s.q.kod[s.q.satir - 1]?.trim()}</del>
                  {"\n"}
                  <ins>{s.q.duzeltmeler[0]?.trim()}</ins>
                </pre>
              )}
              {s.tip === "tamamla" && (d === "yanlis" || d === "belirsiz") && (
                <p>{tamamlaDenetle(s.q, y).message}</p>
              )}
              {s.tip === "ders" || s.tip === "tamamla" ? (
                s.q.solution.map((x, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: aynı cümle birden çok adımda geçebilir
                  <p key={j}>{x}</p>
                ))
              ) : (
                <p>{s.q.aciklama}</p>
              )}
            </details>
          );
        })}
      </div>
    </>
  );
}
