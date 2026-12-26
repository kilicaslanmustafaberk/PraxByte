import { useEffect, useMemo, useRef, useState } from "react";
import { cev } from "../dil";
import { BITIS_METNI, HataKutusu } from "./Kosu";
import { izlemeBaslat, type Kosu } from "./motor/calistir";
import { izKodu } from "./motor/iz";
import type {
  IzAdimi,
  IzDegeri,
  IzNesnesi,
  JsIstegi,
  JsSonucu,
} from "./motor/motor";
import { ORNEK_SUNUCU } from "./sunucu";
import "./izleyici.css";

/** Adı olmayan fonksiyon izde `=>` ya da `function` diye geçer. */
const fonksiyonAdi = (ad: string) =>
  ad === "=>" || ad === "function" ? cev("adsız fonksiyon") : ad;
const EVRE: Record<IzAdimi["evre"], string> = {
  ana: cev("Ana program çalışıyor"),
  mikro: cev("Mikro görev çalışıyor (Promise devamı)"),
  gorev: cev("Zamanlayıcı görevi çalışıyor"),
};

/** Değerin tablodaki yazısı. Nesneler içerikleriyle değil numaralarıyla yazılır; içerik aşağıdadır. */
const yaz = (v: IzDegeri) =>
  v.r !== undefined
    ? cev("nesne {0}", v.r)
    : v.f !== undefined
      ? `ƒ ${v.f}`
      : (v.m ?? "");
const ayni = (a: IzDegeri | undefined, b: IzDegeri) =>
  !!a && a.m === b.m && a.r === b.r && a.f === b.f;

function Deger({ v }: { v: IzDegeri }) {
  return <code data-nesne={v.r !== undefined || undefined}>{yaz(v)}</code>;
}

function Nesne(p: { n: IzNesnesi; once: IzNesnesi | undefined }) {
  const { n } = p;
  const onceki = new Map(p.once?.u);
  return (
    <li>
      <b>
        {cev("nesne {0}", n.no)} <small>{n.tur}</small>
      </b>
      {n.u.length ? (
        <dl>
          {n.u.map(([k, v], i) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: Set öğelerinin adı yoktur, sırası kimliğidir
              key={i}
              data-yeni={(p.once && !ayni(onceki.get(k), v)) || undefined}
            >
              {k && <dt>{k}</dt>}
              <dd>
                <Deger v={v} />
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>{cev("boş")}</p>
      )}
      {n.fazla > 0 && <p>{cev("{0} öğe daha var", n.fazla)}</p>}
    </li>
  );
}

/** İki adım arasında ne değiştiğini bir cümleyle söyler. */
export function degisim(once: IzAdimi | undefined, a: IzAdimi): string[] {
  if (!once) return [];
  // Başka bir fonksiyona geçildiyse aynı adlı iki değişken karşılaştırılmaz.
  if (once.y.length !== a.y.length) {
    const son = a.y.at(-1);
    return once.y.length < a.y.length && son
      ? [cev("{0} fonksiyonuna girildi.", fonksiyonAdi(son.ad))]
      : [
          cev(
            "{0} fonksiyonundan çıkıldı.",
            fonksiyonAdi(once.y.at(-1)?.ad ?? ""),
          ),
        ];
  }
  const o: string[] = [];
  for (const d of a.d) {
    if (d.yok) continue;
    const e = once.d.find((x) => x.ad === d.ad);
    if (e && !e.yok && !ayni(e, d))
      o.push(cev("{0}: {1} yerine {2} oldu.", d.ad, yaz(e), yaz(d)));
    else if (e?.yok) o.push(cev("{0} oluştu: {1}.", d.ad, yaz(d)));
  }
  for (const n of a.n) {
    const e = once.n.find((x) => x.no === n.no);
    if (e && JSON.stringify(e.u) !== JSON.stringify(n.u))
      o.push(cev("nesne {0} değişti.", n.no));
  }
  if (a.c > once.c) o.push(cev("Konsola yazıldı."));
  if (a.z.length > once.z.length)
    o.push(cev("Bir zamanlayıcı kuruldu; sırasını bekliyor."));
  return o;
}

/**
 * Adım adım izleme (0.9.5). Program yalıtılmış motorda baştan sona bir kez çalışır; burada o çalışmanın kaydı
 * gösterilir. Geri gitmek programı geri sarmaz, yalnız kayıttaki önceki adımı açar.
 */
export function Izleyici(p: {
  /** Her başlatmada yeni nesne verilir. */
  istek: JsIstegi | null;
  onSatir: (satir: number | null) => void;
  onHataSatiri: (satir: number, sutun: number) => void;
  onDers: (id: string) => void;
}) {
  const { istek, onSatir } = p;
  const [sonuc, setSonuc] = useState<JsSonucu | null>(null);
  const [engel, setEngel] = useState<string | null>(null);
  const [no, setNo] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);
  const kosu = useRef<Kosu | null>(null);

  useEffect(() => {
    setSonuc(null);
    setEngel(null);
    setNo(0);
    setOynuyor(false);
    if (!istek) return;
    const z = izKodu(istek.kod);
    if (!z.tamam) {
      setEngel(z.neden);
      return;
    }
    kosu.current = izlemeBaslat(
      { sunucu: ORNEK_SUNUCU, ...istek, kod: z.kod, iz: z.iz },
      (i) => {
        if (i.t === "izlendi") setSonuc(i.sonuc);
        else if (i.t === "acilmadi")
          setEngel(
            cev(
              "JavaScript motoru açılamadı. Uygulamayı yeniden başlatıp dene.",
            ),
          );
        else if (i.t === "son") setEngel(BITIS_METNI.sure);
      },
    );
    return () => kosu.current?.durdur();
  }, [istek]);

  const adimlar = sonuc?.adimlar ?? [];
  const a = adimlar[no];
  const once = adimlar[no - 1];
  const son = adimlar.length - 1;
  const satir = a?.s ?? null;
  useEffect(() => {
    onSatir(satir);
    return () => onSatir(null);
  }, [satir, onSatir]);
  useEffect(() => {
    if (!oynuyor) return;
    if (no >= son) return setOynuyor(false);
    const t = window.setTimeout(() => setNo(no + 1), 1100);
    return () => window.clearTimeout(t);
  }, [oynuyor, no, son]);
  const neOldu = useMemo(() => (a ? degisim(once, a) : []), [once, a]);
  const git = (n: number) => {
    setOynuyor(false);
    setNo(Math.min(son, Math.max(0, n)));
  };

  if (!istek)
    return (
      <p className="pb-js-durum">
        {cev(
          "“Adım adım izle” programı satır satır gösterir: sıradaki satır, değişkenler, nesneler, çağrı yığını ve bekleyen zamanlayıcılar.",
        )}
      </p>
    );
  if (engel)
    return (
      <p className="pb-notice pb-notice-warn" role="alert">
        {engel}
      </p>
    );
  if (!sonuc)
    return (
      <p className="pb-js-durum" role="status">
        {cev("Program çalıştırılıp kaydediliyor…")}
      </p>
    );
  if (!a)
    return (
      <>
        {sonuc.hata && (
          <HataKutusu
            hata={sonuc.hata}
            onSatir={p.onHataSatiri}
            onDers={p.onDers}
          />
        )}
        <p className="pb-js-durum">
          {cev("Bu programda gösterilecek adım yok.")}
        </p>
      </>
    );
  const gorunen = a.d.filter((d) => !d.uzak);
  const disari = a.d.filter((d) => d.uzak);
  const tablo = (l: typeof a.d, baslik: string) => (
    <table className="pb-js-yerel pb-iz-tablo">
      <caption>{baslik}</caption>
      <thead>
        <tr>
          <th scope="col">{cev("Ad")}</th>
          <th scope="col">{cev("Değer")}</th>
        </tr>
      </thead>
      <tbody>
        {l.map((d) => {
          const e =
            once?.y.length === a.y.length
              ? once.d.find((x) => x.ad === d.ad)
              : undefined;
          const yeni = !!e && !d.yok && (!!e.yok || !ayni(e, d));
          return (
            <tr key={d.ad} data-yeni={yeni || undefined}>
              <td>{d.ad}</td>
              <td>
                {d.yok ? <i>{cev("henüz oluşmadı")}</i> : <Deger v={d} />}
                {yeni && <small> {cev("değişti")}</small>}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
  return (
    <div className="pb-iz">
      <div className="pb-iz-denetim">
        <button
          type="button"
          className="pb-button"
          disabled={!no}
          onClick={() => git(0)}
        >
          {cev("Başa dön")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={!no}
          onClick={() => git(no - 1)}
        >
          {cev("Önceki adım")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={no >= son}
          onClick={() => git(no + 1)}
        >
          {cev("Sonraki adım")}
        </button>
        <button
          type="button"
          className="pb-button"
          disabled={no >= son}
          onClick={() => setOynuyor(!oynuyor)}
        >
          {oynuyor ? cev("Duraklat") : cev("Kendiliğinden ilerlet")}
        </button>
        <label>
          <span>{cev("Adım {0} / {1}", no + 1, son + 1)}</span>
          <input
            type="range"
            min={0}
            max={son}
            value={no}
            onChange={(e) => git(Number(e.target.value))}
          />
        </label>
      </div>
      <div className="pb-iz-anlatim" role="status">
        <p>
          <b>
            {a.s === null
              ? no === son
                ? cev("Program bitti.")
                : a.evre === "ana"
                  ? cev("Ana program bitti; sırada bekleyen işler var.")
                  : cev("Bu iş bitti; sıradaki iş bekleniyor.")
              : cev("Sırada {0}. satır var.", a.s)}
          </b>{" "}
          {a.s !== null && EVRE[a.evre]}
        </p>
        {!!neOldu.length && (
          <p>
            {cev("Önceki adımda:")} {neOldu.join(" ")}
          </p>
        )}
      </div>
      {no === son && sonuc.hata && (
        <HataKutusu
          hata={sonuc.hata}
          onSatir={p.onHataSatiri}
          onDers={p.onDers}
        />
      )}
      {no === son && sonuc.bitis !== "bitti" && sonuc.bitis !== "hata" && (
        <p className="pb-notice pb-notice-warn">{BITIS_METNI[sonuc.bitis]}</p>
      )}
      <div className="pb-iz-bolum">
        {!!gorunen.length &&
          tablo(
            gorunen,
            a.y.length
              ? cev(
                  "{0} fonksiyonunun değişkenleri",
                  fonksiyonAdi(a.y.at(-1)?.ad ?? ""),
                )
              : cev("Değişkenler"),
          )}
        {!!disari.length &&
          tablo(disari, cev("Dışarıdan görünen değişkenler (closure)"))}
        {!a.d.length && (
          <p className="pb-js-durum">
            {cev("Bu adımda görünen değişken yok.")}
          </p>
        )}
      </div>
      {!!a.n.length && (
        <section>
          <h3>{cev("Nesneler ve diziler")}</h3>
          <ul className="pb-iz-nesneler">
            {a.n.map((n) => (
              <Nesne
                key={n.no}
                n={n}
                once={once?.n.find((x) => x.no === n.no)}
              />
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>{cev("Çağrı yığını")}</h3>
        <ol className="pb-iz-yigin" reversed>
          {[...a.y].reverse().map((c, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: yığındaki yer kimliktir
            <li key={i}>
              <code>{fonksiyonAdi(c.ad)}</code> {cev("{0}. satırda", c.s)}
            </li>
          ))}
          {a.evre === "ana" && <li>{cev("ana program")}</li>}
          {a.evre !== "ana" && !a.y.length && (
            <li>{cev("boş: çalışan kod yok")}</li>
          )}
        </ol>
      </section>
      {!!a.z.length && (
        <section>
          <h3>{cev("Bekleyen zamanlayıcılar")}</h3>
          <ul className="pb-iz-yigin">
            {a.z.map((z, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: aynı adlı iki zamanlayıcı olabilir
              <li key={i}>
                <code>{fonksiyonAdi(z.ad)}</code>{" "}
                {cev("en az {0} ms sonra", z.ms)}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h3>{cev("Konsol")}</h3>
        {a.c ? (
          <div className="pb-js-satirlar">
            {sonuc.satirlar.slice(0, a.c).map((s, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: satırlar yalnız sona eklenir
              <pre key={i} data-tur={s.tur}>
                {s.metin || " "}
              </pre>
            ))}
          </div>
        ) : (
          <p className="pb-js-durum">{cev("Henüz bir şey yazılmadı.")}</p>
        )}
      </section>
      <p className="pb-js-durum">
        {cev(
          "Program motorda baştan sona bir kez çalıştırıldı; burada o çalışmanın kaydı var. Bekleme süreleri atlanır, sayfadaki tıklamalar izlenmez.",
        )}
      </p>
    </div>
  );
}
