import { useState } from "react";
import { IN_TAURI } from "../app/platform";
import { cev } from "../dil";
import "./ogretmen.css";
import { ModelYonetimi } from "./ModelYonetimi";
import { useYapayZeka, yzAc, yzKapat } from "./yapayZeka";

/**
 * Yerel modelin açılıp kapatıldığı yer. `ayrinti` Ayarlar içindir: model dosyalarını, donanım uygunluğunu ve
 * işlemci seçeneğini de gösterir. Model kurulu değilse panelde yalnız ders yardımcısı kalır.
 */
export function ModelKutusu(p: { ayrinti?: boolean }) {
  const d = useYapayZeka();
  const [secilen, setSecilen] = useState<string | null>(() =>
    localStorage.getItem("praxbyte.model"),
  );
  const [islemci, setIslemci] = useState(false);
  const kurulu = d?.modeller.filter((x) => x.var) ?? [];
  if (!p.ayrinti && !(d?.motor && kurulu.length)) return null;
  if (!IN_TAURI || !d)
    return (
      <p className="pb-og-not">
        {cev("Yapay zekâ yalnız masaüstü uygulamasında kullanılabilir.")}
      </p>
    );
  const model =
    d.model ??
    kurulu.find((x) => x.kimlik === secilen)?.kimlik ??
    kurulu[0]?.kimlik ??
    "";
  const ad = d.modeller.find((x) => x.kimlik === model)?.ad ?? "";
  const yukleniyor = d.durum === "yukleniyor";
  const hazir = d.durum === "hazir";
  const sec = (kimlik: string) => {
    setSecilen(kimlik);
    localStorage.setItem("praxbyte.model", kimlik);
    // Açık model değişince önceki bellekten çıkar, yenisi yüklenir.
    if (hazir) void yzAc(kimlik, d.islemci);
  };
  return (
    <div className="pb-yz">
      {p.ayrinti && (
        <p>
          {cev(
            "Yapay zekâ isteğe bağlıdır. Temel dersler model olmadan da çalışır. Model diskte yer tutar ve açıkken bellek kullanır. Eski bilgisayarlarda kapalı tutabilirsin.",
          )}
        </p>
      )}
      <div className="pb-yz-durum" role="status">
        {hazir
          ? cev(
              "{0} açık{1}. Yanıtlar bu bilgisayarda üretilir.",
              ad,
              d.islemci ? cev(" (yalnız işlemci)") : "",
            )
          : yukleniyor
            ? cev(
                "{0} yükleniyor. İlk açılışta dosya da denetlenir; bir dakikayı bulabilir.",
                ad,
              )
            : d.durum === "hata"
              ? cev("Yapay zekâ açılamadı: {0}", d.hata?.ileti ?? "")
              : kurulu.length && d.motor
                ? cev("Yapay zekâ kapalı. Yanıtlar derslerden gelir.")
                : cev(
                    "Yapay zekâ kurulu değil. Ders yardımcısı onsuz da eksiksiz çalışır.",
                  )}
      </div>
      {!!kurulu.length && d.motor && (
        <div className="pb-yz-dugmeler">
          {hazir || yukleniyor ? (
            <button
              type="button"
              className="pb-button"
              onClick={() => void yzKapat()}
            >
              {yukleniyor
                ? cev("Vazgeç")
                : p.ayrinti
                  ? cev("Bellekten çıkar")
                  : cev("Yapay zekâyı kapat")}
            </button>
          ) : (
            <button
              type="button"
              className="pb-button"
              onClick={() => void yzAc(model, islemci)}
            >
              {d.durum === "hata"
                ? cev("Yeniden dene")
                : cev("Yapay zekâyı aç")}
            </button>
          )}
        </div>
      )}
      {p.ayrinti && (
        <>
          <p>
            {cev(
              "“Yapay zekâyı kapat” ve “Bellekten çıkar” modeli durdurur. Dosya bilgisayarda kalır. “Modeli kaldır” dosyayı diskten siler.",
            )}
          </p>
          <ModelYonetimi d={d} etkin={model} onSec={sec} />
          <fieldset className="pb-yz-calisma" disabled={hazir || yukleniyor}>
            <legend>{cev("Nerede çalışsın?")}</legend>
            <label className="pb-check">
              <input
                type="radio"
                name="yz-calisma"
                checked={!(hazir ? d.islemci : islemci)}
                onChange={() => setIslemci(false)}
              />{" "}
              {cev("Ekran kartında (GPU): hızlı")}
            </label>
            <label className="pb-check">
              <input
                type="radio"
                name="yz-calisma"
                checked={hazir ? d.islemci : islemci}
                onChange={() => setIslemci(true)}
              />{" "}
              {cev("Yalnız işlemcide (CPU): yavaş, ekran kartı istemez")}
            </label>
          </fieldset>
          <p>
            {cev(
              "Model yalnız sen açınca belleğe alınır; on dakika kullanılmazsa ve PraxByte kapanınca kendiliğinden kapanır. Yanıt üretirken internete bağlanmaz; notlarını ve öteki dosyalarını okumaz. Sınav sırasında kapalıdır.",
            )}
          </p>
          <p>
            {cev(
              "Yapay zekâ yanılabilir. Önemli bir bilgiyi yanıtın altındaki dersten doğrula; kodun sonucunu çalıştırarak gör.",
            )}
          </p>
        </>
      )}
    </div>
  );
}
