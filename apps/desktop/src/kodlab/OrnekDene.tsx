import { useEffect, useId, useState } from "react";
import { CIzPaneli, izlenemezMetni } from "../bellek/CIzPaneli";
import { CKonsol } from "../clab/CKonsol";
import { useCKosu } from "../clab/useCKosu";
import { cev } from "../dil";
import * as K from "../jslab/kayit";
import { useProfileState } from "../profile/store";
import { IzPaneli } from "../pylab/IzPaneli";
import { PyKonsol } from "../pylab/PyKonsol";
import { pyDurumMetni, usePyKosu } from "../pylab/usePyKosu";
import { Icon } from "../ui/icons";
import { denemeKimligi, denemeSakla } from "./dersDenemesi";
import type { KodIstegi } from "./KodLab";
import { type KodDili, kodLabaTasi } from "./tasi";
import "../jslab/jslab.css";
import "./kodlab.css";

const YOK = () => {};
/** Sıradaki satırın metni; derste editör olmadığı için vurgunun yerini tutar. */
function Siradaki(p: { kod: string; satir: number | null }) {
  const metin = p.satir ? p.kod.split("\n")[p.satir - 1]?.trim() : "";
  if (!metin) return null;
  return (
    <p className="pb-ornek-satir">
      {cev("{0}. satır:", p.satir ?? 0)} <code>{metin}</code>
    </p>
  );
}
function PyCalis(p: { istek: KodIstegi; onDers: (id: string) => void }) {
  const kosu = usePyKosu();
  const { baslat } = kosu;
  const { istek } = p;
  useEffect(() => baslat(istek), [baslat, istek]);
  const [satir, setSatir] = useState<number | null>(null);
  const { sonuc } = kosu.d;
  return (
    <>
      <PyKonsol kosu={kosu} onDers={p.onDers} />
      {istek.izle && !!sonuc?.adimlar?.length && (
        <section className="pb-ornek-iz" aria-label={cev("Adımlar")}>
          {(sonuc.bitis === "adim" || sonuc.bitis === "izboyu") && (
            <p className="pb-notice">{pyDurumMetni(kosu.d)}</p>
          )}
          <Siradaki kod={istek.kod} satir={satir} />
          <IzPaneli
            kaynak={istek.kod}
            adimlar={sonuc.adimlar}
            cikti={kosu.d.parcalar
              .map(([tur, metin]) => (tur === "log" ? metin : ""))
              .join("")}
            onSatir={setSatir}
          />
        </section>
      )}
      {kosu.calisiyor && (
        <button type="button" className="pb-button" onClick={kosu.durdur}>
          {cev("Durdur")}
        </button>
      )}
    </>
  );
}
function CCalis(p: { istek: KodIstegi; onDers: (id: string) => void }) {
  const kosu = useCKosu();
  const { baslat, acik } = kosu;
  const { istek } = p;
  useEffect(() => {
    if (acik === true) void baslat(istek);
  }, [baslat, istek, acik]);
  const [satir, setSatir] = useState<number | null>(null);
  const { iz } = kosu.d;
  return (
    <>
      <CKonsol kosu={kosu} onSatir={YOK} onDers={p.onDers} />
      {istek.izle && iz && (
        <section className="pb-ornek-iz" aria-label={cev("Adımlar")}>
          {"neden" in iz ? (
            <p className="pb-notice">{izlenemezMetni(iz.neden, iz.satir)}</p>
          ) : (
            iz.adimlar.length > 0 && (
              <>
                <Siradaki kod={kosu.d.kod} satir={satir} />
                <CIzPaneli iz={iz} kaynak={kosu.d.kod} onSatir={setSatir} />
              </>
            )
          )}
        </section>
      )}
      {kosu.calisiyor && (
        <button type="button" className="pb-button" onClick={kosu.durdur}>
          {cev("Durdur")}
        </button>
      )}
    </>
  );
}

/** Ders örneğinin altındaki düğmeler: olduğu yerde değiştir, gerçekten çalıştır, laboratuvara taşı (0.9.7). */
export default function OrnekDene(p: {
  dil: KodDili;
  ad: string;
  kod: string;
  girdi?: string[] | undefined;
  onLab?: (() => void) | undefined;
  onDers: (id: string) => void;
}) {
  const [kod, setKod] = useState<string | null>(null);
  const [istek, setIstek] = useState<KodIstegi | null>(null);
  const id = useId();
  const girdi = p.girdi ?? [];
  const profil = useProfileState().active?.id ?? "";
  const aile: K.Aile = p.dil === "c" ? "c-kayit" : "py-kayit";
  const kimlik = denemeKimligi(p.ad, p.kod);
  const [kayitli, setKayitli] = useState(() =>
    profil
      ? K.dosyalar(profil, undefined, aile).find((x) => x.id === kimlik)
      : undefined,
  );
  const [bildirim, setBildirim] = useState("");
  /** Ekrana son yüklenen ya da saklanan metin; laboratuvarda değişmiş kaydın üstüne yazmamak için. */
  const [taban, setTaban] = useState<string | null>(null);
  const saklaDeneme = () => {
    const s = denemeSakla({
      profil,
      aile,
      kimlik,
      ad: p.ad,
      kod: kod ?? p.kod,
      girdi: girdi.join("\n"),
      taban,
    });
    if (s) {
      if (s.id === kimlik) {
        setKayitli(s);
        setTaban(s.kod);
      }
      setBildirim(
        cev("Saklandı. Laboratuvarda “{0}” adıyla da duruyor.", s.ad),
      );
    } else
      setBildirim(
        cev(
          "Saklanamadı: laboratuvarda yer kalmamış olabilir. Kodun burada duruyor.",
        ),
      );
  };
  const calistir = (izle = false) =>
    setIstek({
      kod: kod ?? p.kod,
      ad: p.dil === "c" ? "ornek.c" : "ornek.py",
      girdi,
      moduller: {},
      dosyalar: {},
      izle,
    });
  const Calis = p.dil === "c" ? CCalis : PyCalis;
  return (
    <div className="pb-ornek-dene">
      {kod !== null && (
        <>
          <label htmlFor={id}>{cev("Örnek kodu")}</label>
          <textarea
            id={id}
            className="pb-js-duzenle"
            value={kod}
            spellCheck={false}
            rows={Math.min(24, kod.split("\n").length + 1)}
            onChange={(e) => setKod(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !e.ctrlKey) return;
              e.preventDefault();
              calistir();
            }}
          />
        </>
      )}
      <div className="pb-js-dugmeler">
        <button
          type="button"
          className="pb-button pb-button-primary"
          onClick={() => calistir()}
        >
          <Icon name="play" size={15} />
          {cev("Çalıştır")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => calistir(true)}
        >
          {cev("Adım adım izle")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            setKod(kod === null ? p.kod.replace(/\n$/, "") : null);
            setIstek(null);
            setBildirim("");
            setTaban(null);
          }}
        >
          {kod === null ? cev("Kodu değiştir") : cev("Asıl koda dön")}
        </button>
        {profil && kod !== null && (
          <button type="button" className="pb-button" onClick={saklaDeneme}>
            {cev("Denememi sakla")}
          </button>
        )}
        {kayitli && kod === null && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              // Kayıt laboratuvarda değişmiş olabilir; yeniden okunur.
              const s = K.dosyalar(profil, undefined, aile).find(
                (x) => x.id === kimlik,
              );
              setKayitli(s);
              if (!s) return;
              setKod(s.kod);
              setTaban(s.kod);
              setIstek(null);
            }}
          >
            {cev("Sakladığım denemeyi aç")}
          </button>
        )}
        {p.onLab && (
          <button
            type="button"
            className="pb-button"
            onClick={() => {
              kodLabaTasi(p.dil, {
                ad: p.ad,
                kod: kod ?? p.kod,
                girdi: girdi.join("\n"),
              });
              p.onLab?.();
            }}
          >
            {cev("Laboratuvarda aç")}
          </button>
        )}
      </div>
      {bildirim && <p role="status">{bildirim}</p>}
      {istek && <Calis istek={istek} onDers={p.onDers} />}
    </div>
  );
}
