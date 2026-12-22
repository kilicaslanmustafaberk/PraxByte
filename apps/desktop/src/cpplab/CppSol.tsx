import { useEffect, useRef, useState } from "react";
import { Icon } from "../ui/icons";
import { ORNEK_BILGI, ORNEK_GRUPLARI, ornekAdi } from "./bicim.ts";
import type { useCppDosyalari } from "./dosyalar";
import { eslesir, ornekEslesir } from "./liste.ts";
import { ORNEK_ANLATIMI } from "./ornekAnlatim.ts";
import type { SabitOrnek } from "./types.ts";

/**
 * C++ laboratuvarının sol paneli (0.7.8A): üstte öğrencinin dosyaları, altta hazır örnekler.
 * İki bölüm ayrı kaydırılır; örnek sayısı artınca dosyalar ekranın altına inmez.
 */

/** Son seçim bu bilgisayarda hatırlanır; profil verisi değildir. */
const TEMEL_ANAHTARI = "cpp-temel-program";

export function Dosyalarim(p: {
  belgeler: ReturnType<typeof useCppDosyalari>;
  arama: string;
  /** Editör hazır ve süren iş yok. */
  acilabilir: boolean;
  ac: (id: string) => void;
  yeni: (ad: string, temelProgram: boolean) => void;
  adlandirildi: (eski: string, yeni: string) => void;
  sil: () => void;
  kaliciSilindi: (id: string) => void;
}) {
  const b = p.belgeler;
  const { dosya } = b;
  const [form, setForm] = useState<"yeni" | "adlandir" | null>(null);
  const [ad, setAd] = useState("");
  const [temel, setTemel] = useState(
    () => localStorage.getItem(TEMEL_ANAHTARI) === "1",
  );
  const [kaliciOnay, setKaliciOnay] = useState<string | null>(null);
  const adKutusu = useRef<HTMLInputElement>(null);
  const oncekiDosya = useRef(dosya);
  const etkin = b.hazir && p.acilabilir;

  // İşlem başarılıysa açık dosya değişir ve form kapanır; hata olursa yazılan ad kalır.
  useEffect(() => {
    if (oncekiDosya.current === dosya) return;
    oncekiDosya.current = dosya;
    setForm(null);
  }, [dosya]);
  useEffect(() => {
    if (form) adKutusu.current?.select();
  }, [form]);

  const formAc = (f: "yeni" | "adlandir") => {
    setAd(f === "adlandir" && dosya ? dosya.slice(4) : "");
    setForm(f);
  };
  const gonder = () => {
    if (!ad.trim()) return;
    if (form === "yeni") return p.yeni(ad, temel);
    if (!dosya) return;
    if (ad.trim() === dosya.slice(4)) return setForm(null);
    const eski = dosya;
    void b.yenidenAdlandir(ad, (id) => p.adlandirildi(eski, id));
  };
  const gorunen = b.isimler.filter((id) => eslesir(id.slice(4), p.arama));

  return (
    <section className="cpp-bolum cpp-dosyalarim" aria-label="Dosyalarım">
      <div className="cpp-bolum-bas">
        <h2>
          Dosyalarım{" "}
          {b.isimler.length > 0 && (
            <span className="cpp-sayi">({b.isimler.length})</span>
          )}
        </h2>
        <button
          type="button"
          className="lab-dugme"
          disabled={!etkin}
          aria-expanded={form === "yeni"}
          onClick={() => formAc("yeni")}
        >
          <Icon name="plus" size={14} />
          Yeni dosya
        </button>
      </div>
      {form && (
        <form
          className="cpp-yeni"
          onSubmit={(e) => {
            e.preventDefault();
            gonder();
          }}
          onKeyDown={(e) => {
            if (e.key !== "Escape") return;
            // Esc yalnız formu kapatır; ekrandan çıkmaz.
            e.preventDefault();
            setForm(null);
          }}
        >
          <label htmlFor="cpp-ad">
            {form === "yeni" ? "Yeni dosyanın adı" : "Yeni ad"}
          </label>
          <input
            id="cpp-ad"
            ref={adKutusu}
            className="pb-input"
            value={ad}
            maxLength={40}
            autoComplete="off"
            spellCheck={false}
            placeholder="Örneğin toplam"
            onChange={(e) => setAd(e.target.value)}
          />
          {form === "yeni" && (
            <label className="cpp-temel">
              <input
                type="checkbox"
                checked={temel}
                onChange={(e) => {
                  setTemel(e.target.checked);
                  localStorage.setItem(
                    TEMEL_ANAHTARI,
                    e.target.checked ? "1" : "0",
                  );
                }}
              />
              Temel programla başla (iostream ve main)
            </label>
          )}
          <div className="cpp-dosya-islem">
            <button
              className="pb-button"
              disabled={!ad.trim() || !etkin}
              type="submit"
            >
              {form === "yeni" ? "Oluştur" : "Adı değiştir"}
            </button>
            <button
              className="pb-button"
              type="button"
              onClick={() => setForm(null)}
            >
              Vazgeç
            </button>
          </div>
        </form>
      )}
      {b.sonSilinen && (
        <output className="cpp-not cpp-geri-al">
          {b.sonSilinen.slice(4)}.cpp çöp kutusuna taşındı.{" "}
          <button
            type="button"
            className="pb-link-button"
            disabled={!etkin}
            onClick={() => {
              const id = b.sonSilinen;
              if (id) void b.geriYukle(id).then((ok) => ok && p.ac(id));
            }}
          >
            Geri al
          </button>
        </output>
      )}
      <div className="cpp-kaydir">
        {b.hazir && b.isimler.length === 0 && (
          <p className="cpp-not">
            Henüz dosyan yok. Yeni dosya oluştur ya da bir örneği “Kopyala ve
            düzenle” ile aç.
          </p>
        )}
        {b.isimler.length > 0 && gorunen.length === 0 && (
          <p className="cpp-not">Aramaya uyan dosya yok.</p>
        )}
        <ul className="cpp-ornekler">
          {gorunen.map((id) => (
            <li key={id}>
              <button
                type="button"
                className="cpp-ornek cpp-dosya"
                disabled={!p.acilabilir}
                aria-current={dosya === id ? "true" : undefined}
                onClick={() => {
                  if (dosya !== id) p.ac(id);
                }}
              >
                {id.slice(4)}.cpp
              </button>
              {dosya === id && form !== "adlandir" && (
                <div className="cpp-satir-islem">
                  <button
                    type="button"
                    className="pb-link-button"
                    disabled={!etkin}
                    onClick={() => formAc("adlandir")}
                  >
                    Yeniden adlandır
                  </button>
                  <button
                    type="button"
                    className="pb-link-button"
                    disabled={!etkin}
                    title="Çöp kutusuna taşır; geri alınabilir"
                    onClick={p.sil}
                  >
                    Sil
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
        {b.cop.length > 0 && (
          <details className="cpp-cop">
            <summary>Çöp kutusu ({b.cop.length})</summary>
            <ul>
              {b.cop.map((c) => (
                <li key={c.id}>
                  <span title={c.id.slice(4)}>{c.id.slice(4)}.cpp</span>
                  <button
                    type="button"
                    className="pb-link-button"
                    disabled={!etkin}
                    onClick={() => void b.geriYukle(c.id)}
                  >
                    Geri yükle
                  </button>
                  <button
                    type="button"
                    className="pb-link-button cpp-tehlike"
                    disabled={!etkin}
                    onClick={() => {
                      if (kaliciOnay !== c.id) return setKaliciOnay(c.id);
                      setKaliciOnay(null);
                      void b
                        .kaliciSil(c.id)
                        .then((ok) => ok && p.kaliciSilindi(c.id));
                    }}
                  >
                    {kaliciOnay === c.id ? "Eminim, kalıcı sil" : "Kalıcı sil"}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

export function HazirOrnekler(p: {
  liste: SabitOrnek[];
  secili: string | null;
  arama: string;
  hazir: boolean;
  sec: (ad: string) => void;
  kilitli: boolean;
  /** Denenecek girdiyi girdi kutusuna koyar; programı çalıştırmaz. */
  dene: (girdi: string) => void;
}) {
  const araniyor = p.arama.trim() !== "";
  const gruplar = ORNEK_GRUPLARI.map((grup) => ({
    grup,
    ogeler: p.liste.filter(
      (o) =>
        (ORNEK_BILGI[o.ad]?.grup ?? "Laboratuvar denemeleri") === grup &&
        // Proje çözümü kendiliğinden gösterilmez; yalnız açıksa listelenir.
        (grup !== "Proje çözümleri" || o.ad === p.secili) &&
        ornekEslesir(o.ad, p.arama),
    ),
  })).filter((g) => g.ogeler.length > 0);

  return (
    <section className="cpp-bolum cpp-hazir" aria-label="Hazır örnekler">
      <div className="cpp-bolum-bas">
        <h2>Hazır örnekler</h2>
      </div>
      <div id="cpp-ornek-listesi" className="cpp-kaydir">
        {araniyor && gruplar.length === 0 && (
          <p className="cpp-not">Aramaya uyan örnek yok.</p>
        )}
        {gruplar.map(({ grup, ogeler }) => (
          <details
            // Aramada bütün gruplar açılır; arama bitince liste eski hâline döner.
            key={araniyor ? `ara-${grup}` : grup}
            className="cpp-grup"
            open={
              araniyor || ogeler.some((o) => o.ad === p.secili) || undefined
            }
          >
            <summary>
              {grup} <span className="cpp-sayi">({ogeler.length})</span>
            </summary>
            <ul className="cpp-ornekler">
              {ogeler.map((o) => {
                const secili = o.ad === p.secili;
                const bilgi = ORNEK_BILGI[o.ad];
                return (
                  <li key={o.ad}>
                    <button
                      type="button"
                      className="cpp-ornek"
                      data-ornek={o.ad}
                      aria-current={secili ? "true" : undefined}
                      disabled={!p.hazir}
                      onClick={() => p.sec(o.ad)}
                    >
                      <Icon name="book" size={15} />
                      <span>{ornekAdi(o.ad)}</span>
                    </button>
                    {secili && bilgi && (
                      <div className="cpp-aciklama">
                        <p>{bilgi.aciklama}</p>
                        {bilgi.hedef && (
                          <p>
                            <strong>Öğrenme hedefi:</strong> {bilgi.hedef}
                          </p>
                        )}
                        <OrnekAyrintisi
                          ad={o.ad}
                          kilitli={p.kilitli}
                          dene={p.dene}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </details>
        ))}
      </div>
    </section>
  );
}

/** Seçili örneğin açılır ayrıntıları (0.7.8B). Kapalı başlar; kısa açıklama hep görünür. */
function OrnekAyrintisi(p: {
  ad: string;
  kilitli: boolean;
  dene: (girdi: string) => void;
}) {
  const a = ORNEK_ANLATIMI[p.ad];
  if (!a) return null;
  return (
    <div className="cpp-anlatim">
      <details>
        <summary>Adım adım</summary>
        <p>
          <strong>Nerede işe yarar?</strong> {a.kullanim}
        </p>
        <ol>
          {a.adimlar.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </details>
      {a.dene.length > 0 && (
        <details>
          <summary>Kendin dene ({a.dene.length})</summary>
          <p>
            Girdiyi kutuya koy, sonucu tahmin et, sonra çalıştırıp karşılaştır.
          </p>
          <ul>
            {a.dene.map((x) => (
              <li key={x.gorev}>
                {x.gorev}
                {x.girdi !== "" && <pre>{x.girdi}</pre>}
                <button
                  type="button"
                  className="pb-link-button"
                  disabled={p.kilitli}
                  onClick={() => p.dene(x.girdi)}
                >
                  {x.girdi === "" ? "Girdi kutusunu boşalt" : "Girdiye koy"}
                </button>
                <details>
                  <summary>Beklenen sonuç</summary>
                  <pre>{x.sonuc.join("\n")}</pre>
                </details>
              </li>
            ))}
          </ul>
        </details>
      )}
      <details>
        <summary>Sık yapılan hatalar</summary>
        <ul>
          {a.hatalar.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
