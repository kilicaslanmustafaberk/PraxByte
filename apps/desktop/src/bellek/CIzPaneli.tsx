import { useEffect, useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { BellekCizimi } from "./BellekCizimi";
import type { IzNedeni } from "./cIzle";
import type { Goruntu } from "./tip";
import { YerAyrintisi } from "./YerAyrintisi";

/** İzlemenin sonucu; `adimlar` boşsa `neden` söylenir. */
export interface CIzSonucu {
  adimlar: Goruntu[];
  sinir: boolean;
  /** Program bir hatayla durduysa nedeni ve satırı. */
  durus: { ad: string; satir: number | null } | null;
  dil: "c" | "cpp";
}

/** Program neden izlenemedi: sözdizimi sınırı ya da derlenemeyen kayıtlı kaynak. */
export function izlenemezMetni(
  neden: IzNedeni | "derleme",
  satir: number | null,
) {
  const yer = satir ? `${cev("satır {0}", satir)}: ` : "";
  const m: Record<IzNedeni | "derleme", string> = {
    goto: cev("goto ve etiketli atlamalar adım adım izlenemez."),
    sicrama: cev("setjmp ve longjmp kullanan program adım adım izlenemez."),
    kosulluDerleme: cev(
      "Fonksiyonun içindeki #if, #ifdef gibi satırlar adım adım izlenemez.",
    ),
    mainYok: cev("Programda main fonksiyonu bulunamadı."),
    ayrac: cev(
      "Ayraçların eşi bulunamadı; önce programı çalıştırıp hataları düzelt.",
    ),
    derleme: cev(
      "Bu programda izleyicinin desteklemediği bir yazım var. Program normal olarak çalıştırılabilir.",
    ),
  };
  return `${yer}${m[neden]}`;
}

/** Öğrencinin kendi C ya da C++ programının gerçek çalışması: satır, değişkenler, heap ve çıktı (0.9.9). */
export function CIzPaneli(p: {
  iz: CIzSonucu;
  kaynak: string;
  onSatir: (satir: number | null) => void;
}) {
  const { adimlar } = p.iz;
  const { onSatir } = p;
  const [no, setNo] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);
  const [hiz, setHiz] = useState(700);
  const [duraklar, setDuraklar] = useState<number[]>([]);
  const [secili, setSecili] = useState<string | null>(null);
  const son = adimlar.length - 1;
  const a = adimlar[Math.min(no, son)];
  const satir = a?.s ?? null;
  useEffect(() => {
    onSatir(satir);
    return () => onSatir(null);
  }, [satir, onSatir]);
  const buDurak = satir !== null && duraklar.includes(satir);
  useEffect(() => {
    if (!oynuyor) return;
    if (no >= son) return setOynuyor(false);
    const z = setTimeout(() => setNo((n) => n + 1), hiz);
    return () => clearTimeout(z);
  }, [oynuyor, no, son, hiz]);
  useEffect(() => {
    if (buDurak) setOynuyor(false);
  }, [buDurak]);
  if (!a) return null;
  const git = (n: number) => {
    setOynuyor(false);
    setNo(Math.max(0, Math.min(son, n)));
  };
  const durak = (yon: 1 | -1) => {
    let i = no + yon;
    while (i >= 0 && i <= son && !duraklar.includes(adimlar[i]?.s ?? -1))
      i += yon;
    return i >= 0 && i <= son ? i : null;
  };
  const kod = p.kaynak.split("\n");
  const kacinci = adimlar
    .slice(0, no + 1)
    .filter(
      (x) => x.s === a.s && x.c.length === a.c.length && x.d === undefined,
    ).length;
  const bitti = no === son && !p.iz.sinir;
  const kalanBlok = a.k.filter((k) => !k.bos).length;
  const dugme = (ad: string, n: number | null) => (
    <button
      type="button"
      className="pb-button"
      disabled={n === null}
      onClick={() => n !== null && git(n)}
    >
      {ad}
    </button>
  );
  return (
    <div>
      <div className="pb-izle-kumanda">
        <button
          type="button"
          className="pb-button"
          disabled={no === 0}
          onClick={() => git(no - 1)}
        >
          <Icon name="back" size={15} />
          {cev("Geri")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-primary"
          disabled={no === son}
          onClick={() => git(no + 1)}
        >
          {cev("İleri")}
          <Icon name="forward" size={15} />
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            if (no === son) setNo(0);
            setOynuyor(!oynuyor);
          }}
        >
          {oynuyor ? cev("Beklet") : cev("Oynat")}
        </button>
        <input
          type="range"
          aria-label={cev("Adım")}
          min={0}
          max={son}
          value={no}
          onChange={(e) => git(Number(e.target.value))}
        />
        <span>
          {no + 1} {cev("/ {0}", son + 1)}
        </span>
        <label>
          {cev("Hız")}{" "}
          <select
            className="pb-input"
            value={hiz}
            onChange={(e) => setHiz(Number(e.target.value))}
          >
            <option value={1500}>{cev("Yavaş")}</option>
            <option value={700}>{cev("Normal")}</option>
            <option value={250}>{cev("Hızlı")}</option>
          </select>
        </label>
        {satir !== null && (
          <button
            type="button"
            className="pb-metin-dugme"
            aria-pressed={buDurak}
            onClick={() =>
              setDuraklar((l) =>
                l.includes(satir)
                  ? l.filter((x) => x !== satir)
                  : [...l, satir].sort((x, y) => x - y),
              )
            }
          >
            {buDurak
              ? cev("{0}. satırdaki durağı kaldır", satir)
              : cev("{0}. satıra durak koy", satir)}
          </button>
        )}
        {duraklar.length > 0 && (
          <>
            {dugme(cev("Önceki durak"), durak(-1))}
            {dugme(cev("Sonraki durak"), durak(1))}
          </>
        )}
      </div>
      <p className="pb-izle-yer" role="status">
        {a.d !== undefined
          ? cev("{0} fonksiyonu {1} döndürüyor.", a.c.at(-1)?.ad ?? "", a.d)
          : cev("Şimdi {0}. satır çalışacak.", a.s ?? "?")}{" "}
        <code>{kod[(a.s ?? 0) - 1]?.trim()}</code>
        {kacinci > 1 && ` ${cev("Bu satır {0}. kez çalışıyor.", kacinci)}`}
      </p>
      {a.uyari && (
        <p className="pb-notice" role="alert">
          {a.uyari[0] === "ciftFree"
            ? cev(
                "{0}. kutu ikinci kez free ile bırakıldı. Bu bir hatadır: C’de sonucu tanımsızdır.",
                a.uyari[1],
              )
            : cev(
                "free ile bırakılmış {0}. kutuya yazıldı. Bu bir hatadır: orası artık programın değildir.",
                a.uyari[1],
              )}
        </p>
      )}
      {no === son && p.iz.durus && (
        <p className="pb-notice" role="alert">
          {cev(
            "Program burada durdu: {0}. Görünen değerler, hatadan hemen önceki değerlerdir.",
            p.iz.durus.ad,
          )}
        </p>
      )}
      {no === son && p.iz.sinir && (
        <p className="pb-notice">
          {cev(
            "Kayıt sınırına gelindi; sonraki adımlar kaydedilmedi. Döngüyü daha az döndürerek yeniden izleyebilirsin.",
          )}
        </p>
      )}
      {bitti && p.iz.dil === "c" && !p.iz.durus && kalanBlok > 0 && (
        <p className="pb-notice">
          {cev(
            "Program biterken {0} heap bloğu free ile bırakılmamış durumda.",
            kalanBlok,
          )}
        </p>
      )}
      <BellekCizimi
        g={a}
        once={adimlar[no - 1] ?? null}
        dil="c"
        secili={secili}
        onSec={(id) => setSecili(secili === id ? null : id)}
      />
      {secili ? (
        <YerAyrintisi
          key={secili}
          adimlar={adimlar}
          no={no}
          id={secili}
          kod={kod}
          onAdim={git}
          onSec={setSecili}
        />
      ) : (
        <p className="pb-izle-not">
          {cev(
            "Bir değişkenin, dizi elemanının ya da heap kutusunun adına bas: gerçek adresi, baytları ve değerini hangi satırın yazdığı görünür.",
          )}
        </p>
      )}
      <h3>{cev("Bu ana kadarki çıktı")}</h3>
      {a.o ? (
        <pre className="pb-izle-cikti-c">{a.o}</pre>
      ) : (
        <p>{cev("Henüz bir şey yazılmadı.")}</p>
      )}
      <p className="pb-izle-not">
        {cev(
          "Program bir kez gerçekten çalıştı; burada kaydı izliyorsun. Geri gitmek programı geri almaz. Değerler ve adresler programın kapalı ortamdaki gerçek belleğinden okunur; başka bir çalıştırmada adresler değişebilir. “?”, değer verilmemiş yerdir.",
        )}{" "}
        {p.iz.dil === "cpp" &&
          cev(
            "Şablon ve constexpr fonksiyonların içi tek adımda geçilir. Heap bölümünde yalnız görünen işaretçilerin gösterdiği yerler çizilir.",
          )}
      </p>
    </div>
  );
}
