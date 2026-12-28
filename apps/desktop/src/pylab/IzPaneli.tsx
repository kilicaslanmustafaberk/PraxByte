import { useEffect, useMemo, useState } from "react";
import { BellekCizimi } from "../bellek/BellekCizimi";
import { pyGoruntu } from "../bellek/pyGoruntu";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import type { PyAdimi, PyCercevesi, PyDegiskeni } from "./tip";

/** Listenin, sözlüğün ya da nesnenin içi; istenince açılır. */
function Icerik({
  v,
  eski,
}: {
  v: PyDegiskeni;
  eski?: PyDegiskeni | undefined;
}) {
  const [ad, , , icerik, uzunluk = 0] = v;
  if (!icerik) return null;
  // Kümede öğenin yeri yoktur; değerin eskiden bulunup bulunmadığına bakılır.
  const onceki = eski?.[3];
  const yeniMi = (k: string, d: string, i: number) =>
    !!onceki &&
    (k
      ? onceki.find((x) => x[0] === k)?.[1] !== d
      : v[2] === "set" || v[2] === "frozenset"
        ? !onceki.some((x) => x[1] === d)
        : onceki[i]?.[1] !== d);
  return (
    <details className="pb-izle-ic">
      <summary>{cev("{0} içindekiler ({1})", ad, uzunluk)}</summary>
      <table>
        <tbody>
          {icerik.map(([k, d, t], i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: öğelerin sırası anlamlıdır
            <tr key={i} data-degisti={yeniMi(k, d, i) || undefined}>
              {k && <th scope="row">{k}</th>}
              <td>{d}</td>
              <td>{t}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {uzunluk > icerik.length && (
        <p>{cev("İlk {0} öğe gösteriliyor.", icerik.length)}</p>
      )}
    </details>
  );
}

/** Çağrı yığını: en son çağrılan fonksiyon en alttadır. */
function Yigin({ y, once }: { y: PyCercevesi[]; once: PyCercevesi[] | null }) {
  return y.map(([ad, l, satir], i) => {
    const eski =
      once?.[i]?.[0] === ad ? new Map(once[i][1].map((x) => [x[0], x])) : null;
    return (
      <section
        // biome-ignore lint/suspicious/noArrayIndexKey: çağrı sırası anlamlıdır
        key={i}
        className="pb-izle-cerceve"
        aria-current={i === y.length - 1 ? "step" : undefined}
      >
        <h3>
          {ad ? cev("{0} fonksiyonu", ad) : cev("Ana program")}
          {i < y.length - 1 && (
            <small>{cev("{0}. satırda sonucu bekliyor", satir)}</small>
          )}
        </h3>
        {l.length ? (
          <dl>
            {l.map((v) => {
              const [k, d, tur] = v;
              const e = eski?.get(k)?.[1];
              const degisti = once !== null && e !== d;
              return (
                <div key={k} data-degisti={degisti || undefined}>
                  <dt>
                    {k} <small>{tur}</small>
                  </dt>
                  <dd>
                    {d}
                    {degisti && (
                      <small>
                        {e === undefined ? cev("yeni") : cev("önceki: {0}", e)}
                      </small>
                    )}
                    <Icerik v={v} eski={eski?.get(k)} />
                  </dd>
                </div>
              );
            })}
          </dl>
        ) : (
          <p>{cev("Henüz değişken yok.")}</p>
        )}
      </section>
    );
  });
}

/** Program hatayla durduğunda, o anda etkin olan fonksiyonlar ve değişkenleri. */
export function HataAni({ yigin }: { yigin: PyCercevesi[] }) {
  return (
    <>
      <p>
        {cev(
          "Program {0}. satırda hatayla durdu. O andaki değerler:",
          yigin.at(-1)?.[2] ?? "?",
        )}
      </p>
      <Yigin y={yigin} once={null} />
    </>
  );
}

/** Gerçek çalışmanın kaydını adım adım gösterir; aktif satır editörde vurgulanır. */
export function IzPaneli(p: {
  adimlar: PyAdimi[];
  cikti: string;
  /** Çalışan program; adım geçmişinde satırların metni gösterilir. */
  kaynak: string;
  onSatir: (satir: number | null) => void;
}) {
  const { adimlar, onSatir } = p;
  const [no, setNo] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);
  const [duraklar, setDuraklar] = useState<number[]>([]);
  const [cizim, setCizim] = useState(false);
  const [hiz, setHiz] = useState(700);
  const son = adimlar.length - 1;
  const a = adimlar[Math.min(no, son)];
  const satir = a?.s ?? null;
  const kod = useMemo(() => p.kaynak.split("\n"), [p.kaynak]);
  useEffect(() => {
    onSatir(satir);
    return () => onSatir(null);
  }, [satir, onSatir]);
  const durakMi = (x: PyAdimi | undefined) =>
    !!x && x.d === undefined && x.s !== null && duraklar.includes(x.s);
  const buDurak = durakMi(a);
  useEffect(() => {
    if (!oynuyor) return;
    if (no >= son) return setOynuyor(false);
    const z = setTimeout(() => setNo((n) => n + 1), hiz);
    return () => clearTimeout(z);
  }, [oynuyor, no, son, hiz]);
  // Oynatma durak satırına gelince bekler.
  useEffect(() => {
    if (buDurak) setOynuyor(false);
  }, [buDurak]);
  if (!a) return <p>{cev("Kaydedilen adım yok.")}</p>;
  const git = (n: number) => {
    setOynuyor(false);
    setNo(Math.max(0, Math.min(son, n)));
  };
  const durakAra = (yon: 1 | -1) => {
    let i = no + yon;
    while (i >= 0 && i <= son && !durakMi(adimlar[i])) i += yon;
    return i >= 0 && i <= son ? i : null;
  };
  const ileriDurak = duraklar.length ? durakAra(1) : null;
  const geriDurak = duraklar.length ? durakAra(-1) : null;
  const metin = (s: number | null) =>
    s === null ? cev("Program bitti") : (kod[s - 1]?.trim() ?? "");
  const sonraki = adimlar[no + 1];
  /** Çıktının her parçası, onu yazan adıma bağlanır. */
  const yazanlar: [adim: number, satir: number | null, metin: string][] = [];
  for (let i = 0; i < no; i++) {
    const m = p.cikti.slice(adimlar[i]?.o ?? 0, adimlar[i + 1]?.o ?? 0);
    if (m) yazanlar.push([i, adimlar[i]?.s ?? null, m]);
  }
  const dugme = (ad: string, n: number | null, simge?: "back" | "forward") => (
    <button
      type="button"
      className={`pb-button${simge === "forward" ? " pb-button-primary" : ""}`}
      disabled={n === null}
      onClick={() => n !== null && git(n)}
    >
      {simge === "back" && <Icon name="back" size={15} />}
      {ad}
      {simge === "forward" && <Icon name="forward" size={15} />}
    </button>
  );
  return (
    <div>
      <div className="pb-izle-kumanda">
        {dugme(cev("Geri"), no === 0 ? null : no - 1, "back")}
        {dugme(cev("İleri"), no === son ? null : no + 1, "forward")}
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
        <label>
          {cev("Adıma git")}{" "}
          <input
            type="number"
            className="pb-input"
            min={1}
            max={son + 1}
            value={no + 1}
            onChange={(e) => e.target.value && git(Number(e.target.value) - 1)}
          />
        </label>
        <span>{cev("/ {0}", son + 1)}</span>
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
      </div>
      <p className="pb-izle-yer" role="status">
        {a.h
          ? cev("{0}. satırda hata: {1}", satir ?? "?", a.h)
          : a.d !== undefined
            ? cev("{0} fonksiyonu {1} döndürüyor.", a.y.at(-1)?.[0] ?? "", a.d)
            : satir
              ? cev("Şimdi {0}. satır çalışacak.", satir)
              : cev("Program bitti.")}
        {(a.n ?? 0) > 1 && ` ${cev("Bu satır {0}. kez çalışıyor.", a.n ?? 0)}`}
        {a.k &&
          ` ${
            a.k[0] === "for"
              ? a.k[1]
                ? cev("Döngüde sıradaki öğe var; gövde çalışacak.")
                : cev("Öğeler bitti; döngüden çıkılıyor.")
              : a.k[1]
                ? cev("Koşul doğru (True); içindeki satırlar çalışacak.")
                : cev("Koşul yanlış (False); içindeki satırlar atlanıyor.")
          }`}
        {!a.h &&
          sonraki?.s &&
          sonraki.s !== satir &&
          ` ${cev("Sonra {0}. satıra geçilecek.", sonraki.s)}`}
      </p>
      <div className="pb-izle-kumanda">
        {satir !== null && a.d === undefined && (
          <button
            type="button"
            className="pb-metin-dugme"
            aria-pressed={duraklar.includes(satir)}
            onClick={() =>
              setDuraklar((l) =>
                l.includes(satir)
                  ? l.filter((x) => x !== satir)
                  : [...l, satir].sort((x, y) => x - y),
              )
            }
          >
            {duraklar.includes(satir)
              ? cev("{0}. satırdaki durağı kaldır", satir)
              : cev("{0}. satıra durak koy", satir)}
          </button>
        )}
        {duraklar.length > 0 && (
          <>
            {dugme(cev("Önceki durak"), geriDurak)}
            {dugme(cev("Sonraki durak"), ileriDurak)}
            <span>{cev("Duraklar: {0}", duraklar.join(", "))}</span>
          </>
        )}
      </div>
      <label className="pb-izle-kumanda">
        <input
          type="checkbox"
          checked={cizim}
          onChange={(e) => setCizim(e.target.checked)}
        />
        {cev("Nesneleri oklarla göster")}
      </label>
      {cizim ? (
        <BellekCizimi
          g={pyGoruntu(a, p.cikti)}
          once={
            no > 0 && adimlar[no - 1]
              ? pyGoruntu(adimlar[no - 1] as PyAdimi, p.cikti)
              : null
          }
          dil="python"
        />
      ) : (
        <Yigin y={a.y} once={no > 0 ? (adimlar[no - 1]?.y ?? []) : null} />
      )}
      <h3>{cev("Bu ana kadarki çıktı")}</h3>
      {yazanlar.length ? (
        <ol className="pb-izle-cikti">
          {yazanlar.slice(-40).map(([i, s, m]) => (
            <li key={i}>
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => git(i)}
              >
                {cev("{0}. satır", s ?? "?")}
              </button>
              <pre>{m.replace(/\n$/, "")}</pre>
            </li>
          ))}
        </ol>
      ) : (
        <p>{cev("Henüz bir şey yazılmadı.")}</p>
      )}
      <p className="pb-izle-not">
        {cev(
          "Program çoktan çalıştı; burada kaydı izliyorsun. Geri gitmek programı geri almaz, o andaki görüntüsünü gösterir.",
        )}
      </p>
      <details className="pb-izle-gecmis">
        <summary>{cev("Adım geçmişi")}</summary>
        <ol start={Math.max(0, no - 19) + 1}>
          {adimlar.slice(Math.max(0, no - 19), no + 1).map((x, i) => {
            const k = Math.max(0, no - 19) + i;
            return (
              <li key={k} aria-current={k === no ? "step" : undefined}>
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => git(k)}
                >
                  {x.s ? cev("{0}. satır", x.s) : cev("Bitiş")}
                </button>{" "}
                <code>{x.d !== undefined ? `→ ${x.d}` : metin(x.s)}</code>
              </li>
            );
          })}
        </ol>
      </details>
    </div>
  );
}
