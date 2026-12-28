import { useEffect, useState } from "react";
import { CevrimdisiNotu } from "../app/CevrimdisiNotu";
import { cev, yerel } from "../dil";
import {
  gb,
  onerilen,
  type Uygunluk,
  uygunluk,
  type YzDonanim,
  type YzDurum,
  type YzModel,
  yzDonanim,
  yzDosya,
  yzIndirmeDurdur,
  yzKlasorAc,
} from "./yapayZeka";

/** Çalışma motorunun resmî paketi (llama.cpp b13714, Vulkan). */
const MOTOR_BOYU = 31_191_817;

const uygunlukMetni = (u: Uygunluk): string =>
  ({
    rahat: cev("Bu bilgisayarda rahat çalışır"),
    sinirda: cev("Sınırda: bir bölümü ekran kartına sığmaz, yavaşlar"),
    islemci: cev("Ekran kartına sığmaz; işlemcide yavaş çalışır"),
    yetersiz: cev("Bu bilgisayarın belleği yetmez"),
  })[u];
const mb = (n: number) =>
  `${(n / 1024).toLocaleString(yerel(), { maximumFractionDigits: 1 })} GB`;

/** Ayarlar > Yapay zekâ: indirme, sürdürme, doğrulama, değiştirme ve kaldırma (0.9.7). */
export function ModelYonetimi(p: {
  d: YzDurum;
  etkin: string;
  onSec: (kimlik: string) => void;
}) {
  const { d } = p;
  const [donanim, setDonanim] = useState<YzDonanim | null>(null);
  const [onay, setOnay] = useState<{
    is: "indir" | "kaldir";
    kimlik: string;
  } | null>(null);
  const [ileti, setIleti] = useState<{ kimlik: string; metin: string } | null>(
    null,
  );
  useEffect(() => {
    void yzDonanim().then(setDonanim);
  }, []);
  const suren =
    d.indirme && ["iniyor", "denetleniyor"].includes(d.indirme.durum)
      ? d.indirme
      : null;
  const oneri = donanim && onerilen(d.modeller, donanim);

  const yap = async (
    is: "yz_indir" | "yz_dogrula" | "yz_kaldir",
    kimlik: string,
    tamam: string,
  ) => {
    setOnay(null);
    setIleti(null);
    const h = await yzDosya(is, kimlik);
    setIleti({ kimlik, metin: h ?? tamam });
    void yzDonanim().then(setDonanim);
  };
  const indir = (kimlik: string) =>
    yap("yz_indir", kimlik, cev("Dosya indi ve doğrulandı."));

  const ilerleme = (kimlik: string) =>
    suren?.kimlik === kimlik && (
      <div className="pb-yz-ilerleme">
        <progress
          max={suren.toplam}
          value={suren.durum === "iniyor" ? suren.inen : undefined}
          aria-label={cev("İndirme ilerlemesi")}
        />
        <span role="status">
          {suren.durum === "iniyor"
            ? cev(
                "{0} / {1} indi",
                gb(suren.inen, yerel()),
                gb(suren.toplam, yerel()),
              )
            : cev("Dosyanın bütünlüğü denetleniyor…")}
        </span>
        <button
          type="button"
          className="pb-button"
          onClick={() => void yzIndirmeDurdur()}
        >
          {cev("Durdur")}
        </button>
      </div>
    );
  const sonuc = (kimlik: string) =>
    ileti?.kimlik === kimlik && (
      <p className="pb-yz-ileti" role="status">
        {ileti.metin}
      </p>
    );
  const indirmeOnayi = (
    kimlik: string,
    ad: string,
    boyut: number,
    kaynak: string,
  ) =>
    onay?.is === "indir" &&
    onay.kimlik === kimlik && (
      <fieldset className="pb-yz-onay" aria-label={cev("İndirme onayı")}>
        <p>
          {cev(
            "{0} ({1}) {2} adresinden indirilecek. Yalnız bu dosya için internete bağlanılır; senden hiçbir bilgi gönderilmez. İndirmeyi istediğin an durdurup sonra sürdürebilirsin.",
            ad,
            gb(boyut, yerel()),
            kaynak,
          )}
        </p>
        <CevrimdisiNotu />
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={() => void indir(kimlik)}
        >
          {cev("İndirmeyi başlat")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => setOnay(null)}
        >
          {cev("Vazgeç")}
        </button>
      </fieldset>
    );

  const satir = (x: YzModel) => {
    const u = donanim && uygunluk(x, donanim);
    const acik = d.model === x.kimlik && d.durum === "hazir";
    return (
      <li key={x.kimlik} data-kurulu={x.var || undefined}>
        <div className="pb-yz-ad">
          <strong>{x.ad}</strong>
          {acik ? (
            <span className="pb-yz-etiket">{cev("açık")}</span>
          ) : (
            x.var &&
            p.etkin === x.kimlik && (
              <span className="pb-yz-etiket">{cev("etkin")}</span>
            )
          )}
          {oneri?.kimlik === x.kimlik && u !== "yetersiz" && (
            <span className="pb-yz-etiket">
              {cev("bu bilgisayara önerilen")}
            </span>
          )}
        </div>
        <p>
          {x.var
            ? cev("Kurulu")
            : x.yarim
              ? cev("İndirme yarım: {0} indi", gb(x.yarim, yerel()))
              : cev("Kurulu değil")}
          {" · "}
          {cev("Dosya: {0}", gb(x.boyut, yerel()))}
          {" · "}
          {cev("Diskte {0}", gb((x.var ? x.boyut : 0) + x.yarim, yerel()))}
          {" · "}
          {acik
            ? cev("Çalışıyor")
            : d.model === x.kimlik && d.durum === "yukleniyor"
              ? cev("Yükleniyor…")
              : cev("Bellekte değil")}
          {" · "}
          {x.olculdu
            ? cev(
                "RAM {0}, ekran kartı belleği {1} (ölçüldü)",
                mb(x.ramMb),
                mb(x.vramMb),
              )
            : cev(
                "RAM {0}, ekran kartı belleği {1} (tahmin)",
                mb(x.ramMb),
                mb(x.vramMb),
              )}
        </p>
        {u && (
          <p className="pb-yz-uygun" data-u={u}>
            {uygunlukMetni(u)}
          </p>
        )}
        {ilerleme(x.kimlik)}
        {sonuc(x.kimlik)}
        {!suren && (
          <div className="pb-yz-dugmeler">
            {x.var ? (
              <>
                {p.etkin !== x.kimlik && (
                  <button
                    type="button"
                    className="pb-button"
                    disabled={d.durum === "yukleniyor"}
                    onClick={() => p.onSec(x.kimlik)}
                  >
                    {cev("Bu modeli kullan")}
                  </button>
                )}
                <button
                  type="button"
                  className="pb-button"
                  onClick={() =>
                    void yap(
                      "yz_dogrula",
                      x.kimlik,
                      cev("Dosya sağlam: özeti yayımlanan özetle aynı."),
                    )
                  }
                >
                  {cev("Dosyayı doğrula")}
                </button>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setOnay({ is: "kaldir", kimlik: x.kimlik })}
                >
                  {cev("Modeli kaldır…")}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setOnay({ is: "indir", kimlik: x.kimlik })}
                >
                  {x.yarim ? cev("İndirmeyi sürdür…") : cev("İndir…")}
                </button>
                {!!x.yarim && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={() => setOnay({ is: "kaldir", kimlik: x.kimlik })}
                  >
                    {cev("Yarım indirmeyi temizle…")}
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {indirmeOnayi(x.kimlik, x.ad, x.boyut, "huggingface.co/google")}
        {onay?.is === "kaldir" && onay.kimlik === x.kimlik && (
          <fieldset className="pb-yz-onay" aria-label={cev("Kaldırma onayı")}>
            <p>
              {cev(
                "{0} dosyası diskten silinecek ve {1} yer açılacak. Bu dosya tüm profillerde ortaktır. Yeniden kullanmak için tekrar indirmen gerekir. Sohbet geçmişi ve ders kayıtları korunur.",
                x.ad,
                gb((x.var ? x.boyut : 0) + x.yarim, yerel()),
              )}
            </p>
            <button
              type="button"
              className="pb-button"
              onClick={() =>
                void yap("yz_kaldir", x.kimlik, cev("Model kaldırıldı."))
              }
            >
              {cev("Evet, sil")}
            </button>
            <button
              type="button"
              className="pb-button"
              onClick={() => setOnay(null)}
            >
              {cev("Vazgeç")}
            </button>
          </fieldset>
        )}
      </li>
    );
  };

  return (
    <>
      <h4>{cev("Model yönetimi")}</h4>
      {donanim && (
        <p>
          {cev(
            "Bu bilgisayar: {0} RAM, {1}. Diskte {2} boş yer var.",
            gb(donanim.ram, yerel()),
            donanim.kart && donanim.vram
              ? `${donanim.kart} (${gb(donanim.vram, yerel())})`
              : cev("ekran kartı belleği okunamadı"),
            donanim.bosDisk === null ? "?" : gb(donanim.bosDisk, yerel()),
          )}
        </p>
      )}
      <ul className="pb-yz-modeller">
        <li data-kurulu={d.motor || undefined}>
          <div className="pb-yz-ad">
            <strong>{cev("Çalışma motoru")}</strong>
          </div>
          <p>
            {d.motor
              ? cev("Kurulu: llama.cpp b13714 (Vulkan)")
              : cev("Kurulu değil. Modeli çalıştırmak için önce bu gerekir.")}
          </p>
          {ilerleme("motor")}
          {sonuc("motor")}
          {!suren && (
            <div className="pb-yz-dugmeler">
              {d.motor ? (
                <button
                  type="button"
                  className="pb-button"
                  onClick={() =>
                    void yap(
                      "yz_dogrula",
                      "motor",
                      cev("Motor dosyalarının hepsi sağlam."),
                    )
                  }
                >
                  {cev("Dosyayı doğrula")}
                </button>
              ) : (
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setOnay({ is: "indir", kimlik: "motor" })}
                >
                  {cev("İndir…")}
                </button>
              )}
            </div>
          )}
          {indirmeOnayi(
            "motor",
            "llama.cpp b13714",
            MOTOR_BOYU,
            "github.com/ggml-org",
          )}
        </li>
        {d.modeller.map(satir)}
      </ul>
      <p>
        {cev(
          "Bellek değerleri kısa bir konuşma içindir; uzun konuşmada artar. Tahmin yazan modeller bu uygulamada ölçülmedi.",
        )}
      </p>
      <div className="pb-yz-dugmeler">
        <button
          type="button"
          className="pb-button"
          onClick={() => void yzKlasorAc()}
        >
          {cev("Model klasörünü aç")}
        </button>
        <code className="pb-yz-klasor">
          {d.klasor?.replace(
            /^[A-Z]:\\Users\\[^\\]+\\AppData\\Local(?=\\)/i,
            "%LOCALAPPDATA%",
          )}
        </code>
      </div>
    </>
  );
}
