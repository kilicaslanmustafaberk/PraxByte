import { useCallback, useEffect, useRef, useState } from "react";
import { CevrimdisiNotu } from "../app/CevrimdisiNotu";
import { hataMetni } from "../app/hataMetni";
import { cev } from "../dil";
import * as A from "./api";
import type { Durum } from "./liste";

type Onay = "" | "kur" | "dosyadan" | "kaldir";
const odakla = (e: HTMLElement | null) => e?.focus();

/** Derleyici paketinin işlemleri: indirme, dosyadan kurma, doğrulama, onarma ve kaldırma (0135). */
export function DerleyiciPaketi(p: {
  durum: Durum;
  boyut: (b: number) => string;
  degisti: () => void;
  /** Tam doğrulama ya da kurulum sonucu: paketin bütün dosyaları doğru mu. */
  dogrulandi: (dogru: boolean) => void;
}) {
  const { degisti } = p;
  const [d, setD] = useState<A.PaketIslemi | null>(null);
  const [onay, setOnay] = useState<Onay>("");
  const [is, setIs] = useState(false);
  const [duyuru, setDuyuru] = useState("");
  const [hata, setHata] = useState("");
  const duyuruYeri = useRef<HTMLParagraphElement>(null);
  const oku = useCallback(
    () =>
      A.paketDurumu().then(setD, (e) =>
        setHata((e as { ileti?: string }).ileti ?? hataMetni(e)),
      ),
    [],
  );
  useEffect(() => void oku(), [oku]);

  // Ayarlar kapatılıp açılsa da indirme sürer; ilerleme Rust'taki kayıttan okunur.
  const suruyor = A.suruyor(d);
  const onceki = useRef(false);
  useEffect(() => {
    if (onceki.current && !suruyor) degisti();
    onceki.current = suruyor;
    if (!suruyor && !is) return;
    const z = setInterval(oku, 700);
    return () => clearInterval(z);
  }, [suruyor, is, oku, degisti]);

  const yap = async (islem: () => Promise<unknown>, bitti: string) => {
    setOnay("");
    setHata("");
    setDuyuru("");
    setIs(true);
    duyuruYeri.current?.focus();
    try {
      if ((await islem()) !== false) setDuyuru(bitti);
    } catch (e) {
      const h = e as { kod?: string; ileti?: string };
      if (h.kod === "durdu")
        setDuyuru(cev("Durduruldu. İnen bölüm duruyor; kaldığı yerden sürer."));
      else setHata(h.ileti ?? hataMetni(e));
    } finally {
      setIs(false);
      await oku();
      degisti();
    }
  };
  const kuruldu = cev(
    "Paket kuruldu ve doğrulandı. C, C++ ve Arduino laboratuvarlarını açabilirsin.",
  );
  const kur = (islem: () => Promise<unknown>) => async () => {
    const r = await islem();
    if (r !== false) p.dogrulandi(true);
    return r;
  };
  const dugme = (yazi: string, tikla: () => void, birincil = false) => (
    <button
      type="button"
      className={`pb-button${birincil ? " pb-button-primary" : ""}`}
      onClick={tikla}
    >
      {yazi}
    </button>
  );

  const i = d?.indirme;
  const eksikVar = p.durum === "bozuk" || (p.durum === "kurulu" && d?.vcEksik);
  const kurYazisi = d?.artik
    ? cev("İndirmeyi sürdür")
    : eksikVar
      ? cev("Onar")
      : cev("İndir ve kur");
  return (
    <div className="pb-bilesen-islem">
      {d?.surum && (
        <p className="pb-field-note">{cev("Sürüm: {0}", d.surum)}</p>
      )}
      {p.durum === "kurulu" && d?.vcEksik && (
        <p>
          {cev(
            "Paketin gerektirdiği Microsoft Visual C++ kitaplığı bu bilgisayarda yok. “Onar” kitaplığı da kurar.",
          )}
        </p>
      )}
      <p role="status" ref={duyuruYeri} tabIndex={-1}>
        {suruyor && i
          ? i.durum === "iniyor"
            ? cev("İndiriliyor. Ayarlar’ı kapatabilirsin; indirme sürer.")
            : i.durum === "denetleniyor"
              ? cev("Dosyanın bütünlüğü denetleniyor.")
              : i.durum === "kuruluyor"
                ? cev(
                    "Kuruluyor. Windows yönetici onayı isterse “Evet”i seç. Kurulum birkaç dakika sürebilir.",
                  )
                : cev("Kaldırılıyor. Windows yönetici onayı isteyebilir.")
          : is
            ? cev("Çalışıyor…")
            : duyuru}
      </p>
      {hata && <p role="alert">{hata}</p>}
      {suruyor && i ? (
        <>
          {i.durum === "iniyor" && (
            <p>
              {cev("İniyor: {0} / {1}", p.boyut(i.inen), p.boyut(i.toplam))}
            </p>
          )}
          {i.durum === "iniyor" ? (
            <progress
              max={i.toplam}
              value={i.inen}
              aria-label={cev("Paketin inen bölümü")}
            />
          ) : (
            <progress aria-label={cev("İşlem sürüyor")} />
          )}
          {(i.durum === "iniyor" || i.durum === "denetleniyor") &&
            dugme(cev("Durdur"), () => void A.paketDurdur().then(oku))}
        </>
      ) : is || !d ? null : onay ? (
        // biome-ignore lint/a11y/useSemanticElements: Kısa onay bölümü; form alanı içermez.
        <div
          className="pb-bilesen-onay"
          role="group"
          aria-label={cev("Onay")}
          tabIndex={-1}
          ref={odakla}
        >
          {onay === "kaldir" ? (
            <p>
              {cev(
                "C, C++ ve Arduino paketi silinecek. Yazdığın dosyalar, derslerin ve ilerlemen durur. Microsoft kitaplığını başka programlar da kullanabildiği için PraxByte onu silmez. Windows yönetici onayı ister.",
              )}
            </p>
          ) : (
            <>
              <p>
                {onay === "kur"
                  ? cev(
                      "PraxByte’ın GitHub sayfasından paket indirilecek ve özeti (SHA-256) denetlenecek. İndirme {0}, kurulu hâli yaklaşık 134 MB. Windows bir kez yönetici onayı ister. Paket ücretsizdir; açık kaynak lisansları kurulu klasörde durur.",
                      p.boyut(d.boyut),
                    )
                  : cev(
                      "Önceden indirdiğin praxbyte-derleyici-cpp-wasi-35-2.zip dosyasını seç. PraxByte dosyayı denetler; tanımadığı dosyayı kurmaz. Windows bir kez yönetici onayı ister.",
                    )}
              </p>
              {d.vcEksik && (
                <p>
                  {onay === "kur"
                    ? cev(
                        "Bu bilgisayarda Microsoft Visual C++ kitaplığı yok. Kitaplık Microsoft’un sunucusundan indirilip kurulur. Devam edersen Microsoft’un lisans koşullarını kabul etmiş olursun:",
                      )
                    : cev(
                        "Bu bilgisayarda Microsoft Visual C++ kitaplığı yok. Microsoft’tan indirilen VC_redist.x64.exe dosyası paketle aynı klasörde olmalı. Devam edersen Microsoft’un lisans koşullarını kabul etmiş olursun:",
                      )}{" "}
                  <span className="pb-bilesen-adres">
                    https://visualstudio.microsoft.com/license-terms/vs2022-cruntime/
                  </span>
                </p>
              )}
              {onay === "kur" && <CevrimdisiNotu />}
            </>
          )}
          <div className="pb-bilesen-dugmeler">
            {onay === "kur"
              ? dugme(kurYazisi, () => void yap(kur(A.paketKur), kuruldu), true)
              : onay === "dosyadan"
                ? dugme(
                    cev("Dosyayı seç"),
                    () => void yap(kur(A.paketDosyadan), kuruldu),
                    true,
                  )
                : dugme(
                    cev("Paketi kaldır"),
                    () => void yap(A.paketKaldir, cev("Paket kaldırıldı.")),
                    true,
                  )}
            {dugme(cev("Vazgeç"), () => {
              setOnay("");
              duyuruYeri.current?.focus();
            })}
          </div>
        </div>
      ) : (
        <div className="pb-bilesen-dugmeler">
          {(p.durum !== "kurulu" || d.vcEksik) && (
            <>
              {dugme(kurYazisi, () => setOnay("kur"), true)}
              {dugme(cev("Dosyadan kur…"), () => setOnay("dosyadan"))}
            </>
          )}
          {d.artik > 0 &&
            dugme(
              cev("İnen bölümü sil ({0})", p.boyut(d.artik)),
              () => void yap(A.paketArtikSil, cev("İnen bölüm silindi.")),
            )}
          {p.durum === "kurulu" && (
            <>
              {dugme(
                cev("Doğrula"),
                () =>
                  void yap(
                    () =>
                      A.paketDogrula().then(
                        () => p.dogrulandi(true),
                        (e) => {
                          p.dogrulandi(
                            (e as { kod?: string }).kod !== "paketBozuk",
                          );
                          throw e;
                        },
                      ),
                    cev("Paketin bütün dosyaları doğru."),
                  ),
              )}
              {!d.vcEksik && dugme(cev("Onar"), () => setOnay("kur"))}
            </>
          )}
          {(p.durum === "kurulu" || p.durum === "bozuk") &&
            dugme(cev("Kaldır…"), () => setOnay("kaldir"))}
        </div>
      )}
    </div>
  );
}
