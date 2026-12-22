import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { Icon } from "../../ui/icons";
import { Code } from "../Exercises";
import { SorguMetni } from "../tsql/Gorunum";
import type { KonuId } from "./dersler";
import { KONULAR } from "./konular";
import { Sahne } from "./Sahne";
import {
  ayniYanit,
  type Degerler,
  type Girdi,
  girdiOku,
  hex,
  varsayilanlar,
} from "./tip";

/** `**kalın**` işaretli metni güvenli biçimde öğelere çevirir. */
function Metin({ children }: { children: string }): ReactNode {
  return children.split("**").map((s, i) =>
    // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
    i % 2 ? <strong key={i}>{s}</strong> : s,
  );
}

const HIZLAR = [
  ["0.5", "Yavaş"],
  ["1", "Normal"],
  ["2", "Hızlı"],
] as const;
const ADIM_SURESI = 2400;

const yazilisi = (g: Girdi, p: Degerler): string | boolean => {
  const v = p[g.id];
  return g.tur === "kutu"
    ? v === true
    : g.tur === "hex"
      ? hex(Number(v), g.hane)
      : String(v);
};

/**
 * Dersin içindeki etkileşimli anlatım (0.9.1): tahmin et, adım adım izle, değerleri değiştir, kendin
 * dene. Hiçbir şey kendiliğinden oynamaz; ekrandan çıkınca oynatma durur.
 */
export default function Etkilesim(props: {
  konu: KonuId;
  baslangic?: Degerler;
  dil: "cpp" | "asm" | "tsql";
}) {
  const konu = KONULAR[props.konu];
  const kok = useRef<HTMLElement>(null);
  const sahne = useRef<HTMLDivElement>(null);
  const baslik = useId();
  const [p, setP] = useState<Degerler>(() => ({
    ...varsayilanlar(konu),
    ...props.baslangic,
  }));
  const [form, setForm] = useState<Record<string, string | boolean>>(() =>
    Object.fromEntries(konu.girdiler.map((g) => [g.id, yazilisi(g, p)])),
  );
  const [hata, setHata] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [oynuyor, setOynuyor] = useState(false);
  const [hiz, setHiz] = useState("1");
  const [sakin, setSakin] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [yazilan, setYazilan] = useState("");
  const [tahmin, setTahmin] = useState<string | null>(null);

  const { kod, adimlar } = useMemo(() => konu.hesapla(p), [konu, p]);
  const soru = konu.tahmin(p);
  const son = adimlar.length - 1;
  const adim = adimlar[i];

  // Sekme gizlenince ya da anlatım ekrandan çıkınca oynatma durur.
  useEffect(() => {
    if (!oynuyor || !kok.current) return;
    const dur = () => document.hidden && setOynuyor(false);
    document.addEventListener("visibilitychange", dur);
    const g = new IntersectionObserver(([x]) => {
      if (x && !x.isIntersecting) setOynuyor(false);
    });
    g.observe(kok.current);
    return () => {
      document.removeEventListener("visibilitychange", dur);
      g.disconnect();
    };
  }, [oynuyor]);
  useEffect(() => {
    if (!oynuyor) return;
    if (i >= son) return setOynuyor(false);
    const t = window.setTimeout(() => setI(i + 1), ADIM_SURESI / Number(hiz));
    return () => window.clearTimeout(t);
  }, [oynuyor, i, son, hiz]);

  // Kopyalanan değerin gidişi. Süs değildir: kaynağın yerinde kaldığını gösterir; metin de söyler.
  const onceki = useRef(0);
  useEffect(() => {
    const ileri = i === onceki.current + 1;
    onceki.current = i;
    const u = adimlar[i]?.ucus;
    const alan = sahne.current;
    if (!ileri || !u || sakin || !alan) return;
    const yer = (ad: string) => {
      const r = alan.querySelector(`[data-u="${ad}"]`)?.getBoundingClientRect();
      const a = alan.getBoundingClientRect();
      return (
        r &&
        `translate(${r.x + r.width / 2 - a.x + alan.scrollLeft}px, ${r.y + r.height / 2 - a.y}px) translate(-50%, -50%)`
      );
    };
    const [a, b] = [yer(u.kaynak), yer(u.hedef)];
    if (!a || !b) return;
    const el = document.createElement("span");
    el.className = "pb-et-ucan";
    el.setAttribute("aria-hidden", "true");
    el.textContent = u.yazi;
    alan.append(el);
    const oynatim = el.animate([{ transform: a }, { transform: b }], {
      duration: 700 / Number(hiz),
      easing: "ease-in-out",
    });
    oynatim.onfinish = () => el.remove();
    return () => {
      oynatim.cancel();
      el.remove();
    };
  }, [i, adimlar, sakin, hiz]);

  if (!adim) return null;

  const degistir = (g: Girdi, ham: string | boolean) => {
    const yeni = { ...form, [g.id]: ham };
    setForm(yeni);
    setOynuyor(false);
    const okunan: Degerler = {};
    for (const x of konu.girdiler) {
      const o = girdiOku(x, yeni[x.id] ?? "");
      if ("hata" in o) return setHata(o.hata);
      okunan[x.id] = o.deger;
    }
    const uyumsuz = konu.denetle?.(okunan) ?? null;
    setHata(uyumsuz);
    if (uyumsuz) return;
    setP(okunan);
    setI(0);
    onceki.current = 0;
    setTahmin(null);
    setYazilan("");
  };
  const git = (n: number) => {
    setOynuyor(false);
    setI(n);
  };
  const tahminEt = (e: FormEvent) => {
    e.preventDefault();
    if (yazilan.trim()) setTahmin(yazilan.trim());
  };
  const dogru = tahmin !== null && ayniYanit(tahmin, soru.cevap);

  return (
    <section
      ref={kok}
      className="pb-et"
      aria-labelledby={baslik}
      data-egitim={props.dil === "asm" ? "asm8086" : props.dil}
      data-sakin={sakin || undefined}
    >
      <h2 id={baslik}>{`Görerek öğren: ${konu.ad}`}</h2>
      <form className="pb-et-tahmin" onSubmit={tahminEt}>
        <label>
          <span>{`Önce tahmin et. ${soru.soru}`}</span>
          <input
            value={yazilan}
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
            onChange={(e) => setYazilan(e.target.value)}
          />
        </label>
        <button type="submit" className="pb-button">
          Tahminimi sakla
        </button>
        <p role="status">
          {tahmin === null
            ? "İstersen bu adımı atlayabilirsin."
            : i < son
              ? `Tahminin saklandı: ${tahmin}. Son adımda karşılaştırılır.`
              : dogru
                ? `Tahminin doğru: ${soru.cevap}.`
                : `Tahminin ${tahmin}, sonuç ${soru.cevap}. ${soru.neden}`}
        </p>
      </form>
      <div className="pb-et-ic">
        <section
          ref={sahne}
          className="pb-et-sahne"
          aria-label="Görsel anlatım"
        >
          <Sahne konu={props.konu} durum={adim.durum} p={p} />
        </section>
        <fieldset className="pb-et-kumanda">
          <legend className="pb-sr">Anlatım denetimi</legend>
          <button
            type="button"
            className="pb-button"
            disabled={i === 0}
            onClick={() => git(0)}
          >
            <Icon name="restart" size={16} />
            Baştan
          </button>
          <button
            type="button"
            className="pb-button"
            disabled={i === 0}
            onClick={() => git(i - 1)}
          >
            Geri
          </button>
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={i === son}
            onClick={() => git(i + 1)}
          >
            İleri
          </button>
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              if (!oynuyor && i === son) setI(0);
              setOynuyor(!oynuyor);
            }}
          >
            <Icon name={oynuyor ? "pause" : "play"} size={16} />
            {oynuyor ? "Duraklat" : "Oynat"}
          </button>
          <span className="pb-et-sayac">{`Adım ${i + 1} / ${son + 1}`}</span>
          <label>
            Hız
            <select value={hiz} onChange={(e) => setHiz(e.target.value)}>
              {HIZLAR.map(([v, ad]) => (
                <option key={v} value={v}>
                  {ad}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={sakin}
              onChange={(e) => setSakin(e.target.checked)}
            />
            Hareketi azalt
          </label>
        </fieldset>
        <div className="pb-et-anlatim">
          <p className="pb-et-metin" role="status">
            <Metin>{adim.metin}</Metin>
          </p>
          {props.dil === "tsql" ? (
            <SorguMetni satirlar={kod} etkin={adim.satir} />
          ) : (
            <Code lines={kod} active={adim.satir} dil={props.dil} />
          )}
        </div>
      </div>
      <section className="pb-et-dene" aria-labelledby={`${baslik}-dene`}>
        <h3 id={`${baslik}-dene`}>Değerleri değiştir, kendin dene</h3>
        <div className="pb-et-girdiler">
          {konu.girdiler.map((g) => {
            const v = form[g.id];
            return g.tur === "kutu" ? (
              <label key={g.id} data-tur="kutu">
                <input
                  type="checkbox"
                  checked={v === true}
                  onChange={(e) => degistir(g, e.target.checked)}
                />
                {g.ad}
              </label>
            ) : (
              <label key={g.id} htmlFor={`${baslik}-${g.id}`}>
                <span>{g.ad}</span>
                {g.tur === "sec" ? (
                  <select
                    id={`${baslik}-${g.id}`}
                    value={String(v)}
                    onChange={(e) => degistir(g, e.target.value)}
                  >
                    {g.sec.map(([deger, ad]) => (
                      <option key={deger} value={deger}>
                        {ad}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`${baslik}-${g.id}`}
                    value={String(v)}
                    inputMode={g.tur === "sayi" ? "numeric" : "text"}
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={g.tur === "metin" ? g.enCok : 6}
                    aria-describedby={`${baslik}-hata`}
                    onChange={(e) => degistir(g, e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
        <p id={`${baslik}-hata`} className="pb-et-hata" role="alert">
          {hata && `${hata} Anlatım son geçerli değerlerle duruyor.`}
        </p>
        <ul className="pb-et-gorevler">
          {konu.gorevler.map((g) => {
            const tamam = !hata && g.tamam(p);
            return (
              <li key={g.metin} data-tamam={tamam || undefined}>
                <Icon name={tamam ? "check" : "next"} size={16} />
                <span>
                  {g.metin}
                  <small>
                    {tamam
                      ? "Başardın. Adımları izleyip nedenini gör."
                      : `İpucu: ${g.ipucu}`}
                  </small>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
      <p className="pb-demo-note">{konu.not}</p>
    </section>
  );
}
