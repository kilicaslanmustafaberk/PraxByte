import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { IN_TAURI } from "../app/platform";
import { cev, cevAd, yerel } from "../dil";
import type { SessionKey } from "../profile/api";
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
  type PratikKaydi,
  pratikAcik,
  pratikAcikMi,
  pratikOku,
  pratikYaz,
} from "./pratikKaydi";
import {
  EN_COK_SORU,
  havuz,
  type Kaynak,
  oturumSonucu,
  type PratikOturumu,
  type PratikSecimi,
  type PratikSorusu,
  siradaki,
  sonSoruyuCikar,
  yanitIsle,
} from "./pratikPlani";
import SoruKarti from "./SoruKarti";
import { soruGecerli, soruOzeti } from "./soru";

const TURLER = Object.keys(TUR_ADLARI) as SoruTuru[];

const rastgele = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};

const varsayilan = (dil: string): PratikSecimi => ({
  dil,
  moduller: [],
  zorluk: "",
  turler: [],
  adet: 10,
  kaynak: "tum",
});

interface Props {
  session: SessionKey | null;
  dizin: Dizin;
  ogrenme: Ogrenme;
  dil: string;
  onDers: (m: LessonMeta) => void;
  onYanlislar: () => void;
}

/**
 * Karışık pratik (0.8.7B). Süre, puan ve günlük hedef yoktur. Oturum profilde saklanır (0.8.9D):
 * uygulama kapanıp açılınca öğrenci sürdürür, bitirir ya da yenisini başlatır.
 */
export default function Pratik(props: Props) {
  const { session } = props;
  const [ilk, setIlk] = useState<{
    kayit: PratikKaydi | null;
    hata: boolean;
  } | null>(null);
  useEffect(() => {
    let canli = true;
    pratikOku(session).then(
      (kayit) => canli && setIlk({ kayit, hata: false }),
      () => canli && setIlk({ kayit: null, hata: true }),
    );
    return () => {
      canli = false;
    };
  }, [session]);
  if (!ilk)
    return (
      <p className="pb-lesson-page pb-bekle" role="status">
        {cev("Pratik hazırlanıyor…")}
      </p>
    );
  return <Ekran {...props} ilk={ilk.kayit} okunamadi={ilk.hata} />;
}

function Ekran(props: Props & { ilk: PratikKaydi | null; okunamadi: boolean }) {
  const { dizin, ogrenme, session } = props;
  const [oturum, setOturum] = useState<PratikOturumu | null>(() =>
    props.ilk && pratikAcikMi() ? props.ilk.oturum : null,
  );
  /** Önceki açılıştan kalan oturum; öğrenci seçene kadar değişmez. */
  const [yarim, setYarim] = useState<PratikKaydi | null>(() =>
    props.ilk && !props.ilk.oturum.bitti && !pratikAcikMi() ? props.ilk : null,
  );
  const [yeniKur, setYeniKur] = useState(false);
  const [not, setNot] = useState<string | null>(null);
  const [kayitHatasi, setKayitHatasi] = useState(false);
  const sonDurum = useRef(oturum);
  const [secim, setSecim] = useState<PratikSecimi>(
    () => (oturum ?? yarim?.oturum)?.secim ?? varsayilan(props.dil),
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

  const goster = (o: PratikOturumu | null) => {
    sonDurum.current = o;
    pratikAcik(!!o);
    setOturum(o);
    setYarim(null);
    setYeniKur(false);
  };
  const kaydet = (o: PratikOturumu | null) => {
    goster(o);
    pratikYaz(session, o).then(
      () => setKayitHatasi(false),
      () => setKayitHatasi(true),
    );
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
      let liste = o.liste;
      if (liste) {
        // İçeriği değişen soru, eski sonucuyla karışmasın diye listeden düşer.
        while (liste[n] && !(await degismedi(liste[n])))
          liste = liste.filter((_, k) => k !== n);
        yeni = liste[n] ?? null;
      } else {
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
          if (ex && soruGecerli(ex) && (!yinelenen || deneme >= 20))
            yeni = { ...s, ozet: soruOzeti(ex) };
        }
      }
      // Soru hazırlanırken verilen yanıt kaybolmasın.
      const g = sonDurum.current;
      const temel = {
        ...(g && n && g.sorular[n - 1] === o.sorular[n - 1] ? g : o),
        ...(liste ? { liste } : {}),
      };
      if (yeni)
        kaydet({
          ...temel,
          sorular: [...temel.sorular, yeni],
          yanitlar: [...temel.yanitlar, null],
        });
      else if (n) kaydet({ ...temel, bitti: true });
      else setUyari(cev("Bu seçime uyan soru bulunamadı. Seçimi genişlet."));
    } catch {
      setUyari(cev("Soru hazırlanamadı. Yeniden dene."));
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

  /** Yarım kalan oturumu sürdürür; içeriği değişmiş soru eski hâliyle gösterilmez. */
  const surdur = async (o: PratikOturumu) => {
    setBekliyor(true);
    setUyari(null);
    try {
      const n = o.sorular.length;
      const son = o.sorular[n - 1] as PratikSorusu;
      const yanitli = !!o.yanitlar[n - 1];
      if (await degismedi(son)) {
        if (yanitli)
          setNot(
            cev(
              "Bu soruyu yanıtlamıştın; sonucun sayıldı. İstersen yeniden çözebilir ya da sonrakine geçebilirsin.",
            ),
          );
        goster(o);
        return;
      }
      setNot(
        cev(
          "Ders içeriği güncellendiği için kaldığın sorunun yerine başka bir soru hazırlandı.",
        ),
      );
      const hedef = o.liste?.length ?? o.secim.adet;
      if (!yanitli) await ekle(sonSoruyuCikar(o));
      else if (hedef > 0 && n >= hedef) kaydet({ ...o, bitti: true });
      else await ekle(o);
    } catch {
      setUyari(cev("Soru hazırlanamadı. Yeniden dene."));
    } finally {
      setBekliyor(false);
    }
  };

  const kayitUyarisi = kayitHatasi && (
    <p className="pb-notice pb-notice-warn" role="alert">
      {cev(
        "Pratik oturumu kaydedilemedi. Uygulamayı kapatırsan son adımlar kaybolabilir.",
      )}
    </p>
  );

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
    const son = (hedef > 0 && n >= hedef) || n >= EN_COK_SORU;
    const m = CATALOG.find((l) => l.id === soru.ders);
    return (
      <div className="pb-lesson-page">
        <h1 ref={baslik} tabIndex={-1}>
          {cev("Karışık pratik")}
        </h1>
        <p className="pb-lesson-num" role="status">
          {cev("Soru {0}{1}", n, hedef ? ` / ${hedef}` : "")}
          {m && ` · ${m.course.title} · ${m.module.title}`}
        </p>
        {not && (
          <p className="pb-notice" role="note">
            {not}
          </p>
        )}
        <SoruKarti
          key={`${n}|${soru.ders}|${soru.soru}|${soru.seed}`}
          soru={soru}
          ozet={soru.ozet}
          tekrar={oturum.secim.kaynak === "yanlis" || !!oturum.liste}
          sabit
          yanitlandi={!!yanit}
          onAttempt={(q, y) => {
            const yeni = {
              ...oturum,
              yanitlar: [
                ...oturum.yanitlar.slice(0, -1),
                yanitIsle(yanit, y.ok, y.helped),
              ],
            };
            goster(yeni);
            ogrenme.deneme(
              {
                lessonId: q.ders,
                exerciseId: q.soru,
                generator: q.surum,
                ...y,
              },
              yeni,
            );
            // Profil yoksa yanıt kaydı da yoktur; oturum önizlemede tutulur.
            if (!IN_TAURI) void pratikYaz(session, yeni);
          }}
        />
        {uyari && (
          <p className="pb-notice pb-notice-warn" role="alert">
            {uyari}
          </p>
        )}
        {kayitUyarisi}
        <div className="pb-ex-actions">
          {!son && (
            <button
              type="button"
              className={yanit ? "pb-button pb-button-primary" : "pb-button"}
              disabled={bekliyor}
              onClick={() => {
                setNot(null);
                void ekle(oturum);
              }}
            >
              {yanit ? cev("Sonraki soru") : cev("Boş bırak ve geç")}
            </button>
          )}
          <button
            type="button"
            className={
              son && yanit ? "pb-button pb-button-primary" : "pb-button"
            }
            disabled={bekliyor}
            onClick={() => kaydet({ ...oturum, bitti: true })}
          >
            {cev("Pratiği bitir")}
          </button>
          {m && (
            <button
              type="button"
              className="pb-button"
              onClick={() => props.onDers(m)}
            >
              {cev("Derse git")}
            </button>
          )}
        </div>
      </div>
    );
  }

  if (yarim && !yeniKur) {
    const o = yarim.oturum;
    const t = oturumSonucu(o, CATALOG).toplam;
    const hedef = o.liste?.length ?? o.secim.adet;
    // Ekranda duran son soru henüz boş geçilmiş sayılmaz.
    const bekleyen = o.yanitlar.at(-1) ? 0 : 1;
    const sayilar = [
      cev("{0} doğru", t.dogru),
      cev("{0} yanlış", t.yanlis),
      ...(t.cozumle ? [cev("{0} çözüme bakılan", t.cozumle)] : []),
      cev("{0} boş", t.bos - bekleyen),
    ];
    return (
      <div className="pb-lesson-page">
        <h1 ref={baslik} tabIndex={-1}>
          {cev("Karışık pratik")}
        </h1>
        <section className="pb-card pb-yarim" aria-labelledby="pb-yarim">
          <h2 id="pb-yarim">{cev("Yarım kalan pratiğin var")}</h2>
          <p>
            {[
              DILLER.find(([id]) => id === o.secim.dil)?.[1] ?? o.secim.dil,
              hedef
                ? cev("{0} sorunun {1}. sorusu", hedef, o.sorular.length)
                : cev("serbest pratik, {0}. soru", o.sorular.length),
              ...sayilar,
            ].join(" · ")}
          </p>
          <p className="pb-lesson-summary">
            {cev(
              "Son çalışma: {0}",
              new Date(yarim.updatedAt).toLocaleString(yerel(), {
                dateStyle: "long",
                timeStyle: "short",
              }),
            )}
          </p>
          {uyari && (
            <p className="pb-notice pb-notice-warn" role="alert">
              {uyari}
            </p>
          )}
          <div className="pb-ex-actions">
            <button
              type="button"
              className="pb-button pb-button-primary"
              disabled={bekliyor}
              onClick={() => void surdur(o)}
            >
              {cev("Pratiğe devam et")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={bekliyor}
              onClick={() => setYeniKur(true)}
            >
              {cev("Yeni pratik başlat")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={bekliyor}
              onClick={() => kaydet({ ...o, bitti: true })}
            >
              {cev("Yarım kalan pratiği sonlandır")}
            </button>
          </div>
        </section>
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
        {cev("Karışık pratik")}
      </h1>
      <p className="pb-lesson-summary">
        {cev(
          "Seçtiğin konulardan karışık sorular çöz. Süre sınırı yok; istediğin soruyu boş geçebilir, istediğin an bitirebilirsin.",
        )}
      </p>
      {props.okunamadi && (
        <p className="pb-notice pb-notice-warn" role="alert">
          {cev(
            "Yarım kalan pratik kaydı okunamadı. Yeni bir pratik başlatırsan onun yerine geçer.",
          )}
        </p>
      )}
      {yarim && (
        <div className="pb-notice" role="note">
          <p>
            {cev(
              "Yarım kalan pratiğin duruyor. “Pratiğe başla” düğmesine basınca yerine yenisi geçer; verdiğin yanıtlar ve yanlışların profilinde kalır.",
            )}
          </p>
          <button
            type="button"
            className="pb-button"
            onClick={() => setYeniKur(false)}
          >
            {cev("Yarım kalan pratiğe dön")}
          </button>
        </div>
      )}
      {kayitUyarisi}
      <div className="pb-filtreler">
        <Secim
          ad={cev("Dil")}
          deger={secim.dil}
          secenekler={DILLER}
          degistir={(dil) =>
            setSecim({ ...secim, dil, moduller: [], turler: [] })
          }
        />
        <Secim
          ad={cev("Sorular")}
          deger={secim.kaynak}
          secenekler={[
            ["tum", cev("Tüm konulardan")],
            ["calisilan", cev("Yalnız çalıştığım derslerden")],
            ["yanlis", cev("Yalnız yanlış sorularım")],
          ]}
          degistir={(k) => degistir({ kaynak: k as Kaynak })}
        />
        <Secim
          ad={cev("Zorluk")}
          deger={secim.zorluk}
          secenekler={[
            ["", cev("Karışık")],
            ...ZORLUKLAR.map((z): [string, string] => [z, cevAd(z)]),
          ]}
          degistir={(z) => degistir({ zorluk: z as Zorluk | "" })}
        />
        <Secim
          ad={cev("Soru sayısı")}
          deger={String(secim.adet)}
          secenekler={[
            ["5", cev("5 soru")],
            ["10", cev("10 soru")],
            ["20", cev("20 soru")],
            ["0", cev("Serbest")],
          ]}
          degistir={(a) => degistir({ adet: Number(a) })}
        />
      </div>
      <fieldset className="pb-coklu">
        <legend>{cev("Soru türü (seçmezsen hepsi)")}</legend>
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
      <fieldset className="pb-coklu pb-pratik-konular">
        <legend>{cev("Konular (seçmezsen hepsi)")}</legend>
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
      <div className="pb-pratik-basla">
        <p className="pb-lesson-summary" role="status">
          {farkli.size === 0
            ? yanlistan
              ? cev("Bu seçimde düzeltilmemiş yanlış soru yok.")
              : secim.kaynak === "calisilan"
                ? cev(
                    "Bu seçimde çalıştığın ders yok. Önce bir ders aç ya da “Tüm konulardan” seç.",
                  )
                : cev("Bu seçime uyan soru yok.")
            : yanlistan
              ? cev(
                  "{0} yanlış soru, aynı değerlerle yeniden sorulacak.",
                  farkli.size,
                )
              : cev(
                  "{0} farklı alıştırma; her soruda yeni değerler üretilir.",
                  farkli.size,
                )}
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
          onClick={() => {
            setNot(null);
            basla(secim);
          }}
        >
          {cev("Pratiğe başla")}
        </button>
      </div>
    </div>
  );
}

async function uretec(s: PratikSorusu) {
  const c = await CATALOG.find((l) => l.id === s.ders)?.load();
  return c?.exercises.find((g) => g.id === s.soru && g.version === s.surum);
}

/** Soru, hazırlandığı günkü içerikle aynı mı? */
async function degismedi(s: PratikSorusu) {
  const g = await uretec(s);
  return !!g && (!s.ozet || soruOzeti(g.make(s.seed)) === s.ozet);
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
    [cev("Doğru"), t.dogru],
    [cev("Yanlış"), t.yanlis],
    ...(t.cozumle
      ? [[cev("Çözüme bakılan"), t.cozumle] as [string, number]]
      : []),
    [cev("Boş"), t.bos],
  ];
  return (
    <div className="pb-lesson-page">
      <h1 ref={props.baslik} tabIndex={-1}>
        {cev("Pratik sonucu")}
      </h1>
      <p className="pb-lesson-summary">
        {cev("Doğru ve yanlış, her sorudaki ilk yanıtına göre sayılır.")}
        {t.duzelen > 0 &&
          cev(" Yanlış yanıtladığın {0} soruyu sonra doğru çözdün.", t.duzelen)}
      </p>
      <dl className="pb-sayilar">
        {kutular.map(([ad, n]) => (
          <div key={ad}>
            <dt>{ad}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <h2>{cev("Konulara göre")}</h2>
      <div className="pb-tablo-kaydir">
        <table className="pb-lesson-table">
          <thead>
            <tr>
              <th scope="col">{cev("Konu")}</th>
              <th scope="col">{cev("Doğru")}</th>
              <th scope="col">{cev("Yanlış")}</th>
              <th scope="col">{cev("Çözüme bakılan")}</th>
              <th scope="col">{cev("Boş")}</th>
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
          <h2>{cev("Tekrar önerilen dersler")}</h2>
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
            {cev("Yanlışları yeniden çöz ({0})", s.yanlislar.length)}
          </button>
        )}
        <button
          type="button"
          className={
            s.yanlislar.length ? "pb-button" : "pb-button pb-button-primary"
          }
          onClick={props.onYeni}
        >
          {cev("Yeni pratik")}
        </button>
        <button type="button" className="pb-button" onClick={props.onYanlislar}>
          {cev("Tüm yanlışlarım")}
        </button>
      </div>
    </div>
  );
}
