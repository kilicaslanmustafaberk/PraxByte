import { useCallback, useEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { Kopyala } from "../kodlab/Kopyala";
import { jsHataAdi, jsHatasi } from "./hataAciklama";
import { type Kosu, kosuBaslat } from "./motor/calistir";
import type {
  Bitis,
  JsHatasi,
  JsIstegi,
  SatirTuru,
  SayfaDugumu,
} from "./motor/motor";
import { SayfaGorunumu } from "./SayfaGorunumu";
import { ORNEK_SUNUCU } from "./sunucu";
import "./jslab.css";

export type Durum = "yok" | "calisiyor" | "hazir" | "bitti" | "durduruldu";
export interface KosuDurumu {
  durum: Durum;
  satirlar: { tur: SatirTuru; metin: string }[];
  sayfa: SayfaDugumu[];
  yerel: Record<string, string>;
  bitis: Bitis | null;
  hata: JsHatasi | null;
  acilmadi: string | null;
}
const BOS: KosuDurumu = {
  durum: "yok",
  satirlar: [],
  sayfa: [],
  yerel: {},
  bitis: null,
  hata: null,
  acilmadi: null,
};
export const BITIS_METNI: Record<Exclude<Bitis, "bitti" | "hata">, string> = {
  sure: cev(
    "Program durduruldu: çok uzun süre çalıştı. Döngünün bitiş koşulunu ve durmayan zamanlayıcıları denetle.",
  ),
  bellek: cev(
    "Program durduruldu: izin verilen belleğin tamamını kullandı. Sürekli büyüyen bir dizi ya da metin olabilir.",
  ),
  cikti: cev(
    "Program durduruldu: çok fazla satır yazdı. Döngünün içindeki console.log satırını denetle.",
  ),
  adim: cev(
    "İzleme burada durdu: en çok 1000 adım kaydedilir. Döngüyü daha az tekrarla ya da programı “Çalıştır” ile dene.",
  ),
};

/** Programı ayrı bir işçide çalıştırır; ekrandan çıkınca durur. */
export function useJsKosu() {
  const [d, setD] = useState<KosuDurumu>(BOS);
  const kosu = useRef<Kosu | null>(null);
  useEffect(() => () => kosu.current?.durdur(), []);
  const baslat = useCallback((istek: JsIstegi) => {
    kosu.current?.durdur();
    setD({ ...BOS, durum: "calisiyor", yerel: istek.yerel ?? {} });
    kosu.current = kosuBaslat({ sunucu: ORNEK_SUNUCU, ...istek }, (i) => {
      setD((e) => {
        switch (i.t) {
          case "satir":
            return { ...e, satirlar: [...e.satirlar, ...i.satirlar] };
          case "sayfa":
            return { ...e, sayfa: i.sayfa, yerel: i.yerel };
          case "yerel":
            return { ...e, yerel: i.yerel };
          case "bekliyor":
            return e.durum === "calisiyor" ? e : { ...e, durum: "calisiyor" };
          case "bos":
            return { ...e, durum: e.sayfa.length ? "hazir" : "bitti" };
          case "son":
            return { ...e, durum: "bitti", bitis: i.bitis, hata: i.hata };
          case "acilmadi":
            return { ...e, durum: "bitti", acilmadi: i.neden };
          default:
            return e;
        }
      });
    });
  }, []);
  const durdur = useCallback(() => {
    kosu.current?.durdur();
    kosu.current = null;
    setD((e) => ({ ...e, durum: "durduruldu" }));
  }, []);
  const temizle = useCallback(() => {
    kosu.current?.durdur();
    kosu.current = null;
    setD(BOS);
  }, []);
  const olay = useCallback<Kosu["olay"]>((o) => kosu.current?.olay(o), []);
  return { d, baslat, durdur, temizle, olay };
}
export type JsKosu = ReturnType<typeof useJsKosu>;

export function HataKutusu(p: {
  hata: JsHatasi;
  onSatir?: (satir: number, sutun: number) => void;
  onDers?: (id: string) => void;
}) {
  const { hata: h } = p;
  const x = h.ad
    ? jsHatasi(`${h.ileti} ${h.yazim ? "SyntaxError" : ""}`)
    : undefined;
  const ad = jsHataAdi(h.ileti);
  return (
    <div className="pb-js-hata" role="note">
      <h3>
        {x ? x.ad : cev("Program bir hatayla durdu")}
        {ad && x ? `: ${ad}` : ""}
        {h.satir !== null && p.onSatir && (
          <button
            type="button"
            className="pb-button"
            onClick={() => p.onSatir?.(h.satir as number, h.sutun ?? 1)}
          >
            {h.satir}
            {cev(". satıra git")}
          </button>
        )}
      </h3>
      {x && <p>{x.anlam}</p>}
      {x && (
        <p>
          {cev("Olası neden:")} {x.neden}
        </p>
      )}
      <p className="pb-js-ozgun">
        {cev("Motorun iletisi")}
        {h.satir !== null &&
          cev(" ({0}satır {1})", h.dosya ? `${h.dosya}, ` : "", h.satir)}
        :{" "}
        <code lang="en">
          {h.ad ? `${h.ad}: ` : cev("Uncaught ")}
          {h.ileti}
        </code>
      </p>
      {x && p.onDers && (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => p.onDers?.(x.ders)}
        >
          {cev("Bu konunun dersini aç")}
        </button>
      )}
    </div>
  );
}

/** Konsol: programın yazdıkları, hata açıklaması ve nasıl bittiği. */
export function Konsol(p: {
  kosu: JsKosu;
  onSatir?: (satir: number, sutun: number) => void;
  onDers?: (id: string) => void;
}) {
  const { d } = p.kosu;
  const son =
    d.durum === "yok"
      ? cev("Programın çıktısı burada görünür.")
      : d.acilmadi
        ? cev("JavaScript motoru açılamadı. Uygulamayı yeniden başlatıp dene.")
        : d.durum === "calisiyor"
          ? cev("Program çalışıyor…")
          : d.durum === "durduruldu"
            ? cev("Programı durdurdun.")
            : d.bitis && d.bitis !== "hata" && d.bitis !== "bitti"
              ? BITIS_METNI[d.bitis]
              : d.hata
                ? cev("Program hatayla durdu.")
                : d.durum === "hazir"
                  ? cev(
                      "Program hazır. Sayfadaki düğme ve alanları deneyebilirsin.",
                    )
                  : d.satirlar.length
                    ? cev("Program bitti.")
                    : cev("Program bitti; konsola bir şey yazmadı.");
  return (
    <div className="pb-js-konsol">
      {!!d.satirlar.length && (
        <div className="pb-term-ust">
          <Kopyala metin={() => d.satirlar.map((s) => s.metin).join("\n")} />
        </div>
      )}
      {!!d.satirlar.length && (
        <div
          className="pb-js-satirlar"
          role="log"
          aria-label={cev("Konsol")}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: uzun çıktı klavyeyle kaydırılabilsin
          tabIndex={0}
        >
          {d.satirlar.map((s, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: satırlar yalnız sona eklenir
            <pre key={i} data-tur={s.tur}>
              {s.metin || " "}
            </pre>
          ))}
        </div>
      )}
      {d.hata && (
        <HataKutusu hata={d.hata} onSatir={p.onSatir} onDers={p.onDers} />
      )}
      <p className="pb-js-durum" role="status">
        {son}
      </p>
    </div>
  );
}

export function KosuSayfasi({ kosu }: { kosu: JsKosu }) {
  const { d } = kosu;
  if (!d.sayfa.length) return null;
  return (
    <SayfaGorunumu
      sayfa={d.sayfa}
      gonder={kosu.olay}
      canli={d.durum === "hazir" || d.durum === "calisiyor"}
    />
  );
}
