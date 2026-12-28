import { useCallback, useEffect, useRef, useState } from "react";
import { usePaketSurumu } from "../bilesen/olay";
import { type CppAkis, CppServisi } from "../cpplab/api";
import {
  calismaDurumu,
  derlemeDurumu,
  eskiYanitMi,
  hataBasligi,
  hataya,
} from "../cpplab/bicim";
import type { CppHata, DerlemeSonucu, Tuzak } from "../cpplab/types";
import { cev } from "../dil";
import { useProfileState } from "../profile/store";
import { arduinoProgrami, IletiCozucu, yanit } from "./arduinoKaynak";
import type { Bacaklar, Cozum } from "./tip";

/** O andaki bacak düzeyleri, 0–1; boşta kalan giriş null. */
export interface IzNoktasi {
  ms: number;
  v: Record<number, number | null>;
}
const IZ_SURESI = 10_000;
export interface ArduinoDurumu {
  durum: "yok" | "derleniyor" | "calisiyor" | "bitti";
  metin: string;
  seri: string;
  bacaklar: Bacaklar;
  /** Benzetim saati, milisaniye. */
  ms: number;
  /** Son kart çağrısının satırı, loop turu ve delay içinde geçen süre. */
  satir: number;
  tur: number;
  bekleme: number;
  /** Bacakların son saniyelerdeki düzeyleri; zaman çizelgesi bundan çizilir. */
  iz: IzNoktasi[];
  /** Serial.begin yazılmadan Serial kullanıldı. */
  seriYok: boolean;
  derleme: DerlemeSonucu | null;
  tuzak: Tuzak | null;
  hata: CppHata | null;
}
const BOS: ArduinoDurumu = {
  durum: "yok",
  metin: "",
  seri: "",
  bacaklar: {},
  ms: 0,
  satir: 0,
  tur: 0,
  bekleme: 0,
  iz: [],
  seriYok: false,
  derleme: null,
  tuzak: null,
  hata: null,
};
const SERI_EN_COK = 20_000;

/**
 * Taslağı gerçek derleyiciyle derler ve devreye bağlı çalıştırır. Program her eşitlemede bekler; yanıt, benzetim
 * saati gerçek saate yetişince o andaki gerilimlerle gönderilir.
 */
export function useArduino(
  coz: (b: Bacaklar) => Cozum,
  kart: string | null,
  yanki: (c: Cozum) => Record<number, number>,
) {
  const oturum = useProfileState().session;
  const [servis] = useState(() => new CppServisi());
  const [acik, setAcik] = useState<true | CppHata | null>(null);
  const [d, setD] = useState<ArduinoDurumu>(BOS);
  const no = useRef(0);
  const istek = useRef<number | null>(null);
  const giden = useRef("");
  const son = useRef({ coz, kart, yanki });
  son.current = { coz, kart, yanki };
  const paketSurumu = usePaketSurumu();
  const anahtar =
    kart && oturum ? `${oturum.profileId}:${oturum.epoch}:${paketSurumu}` : "";
  const oturumRef = useRef(oturum);
  oturumRef.current = oturum;
  // Derleyici oturumu yalnız devrede kart varken açılır.
  useEffect(() => {
    const o = oturumRef.current;
    if (!anahtar || !o) return;
    let canli = true;
    setAcik(null);
    servis
      .ac(o, (x) => {
        if (x.tur === "bitti") {
          if (istek.current === x.istek) istek.current = null;
        } else istek.current = x.istek;
      })
      .then(
        () => canli && setAcik(true),
        (e) => canli && setAcik(hataya(e)),
      );
    return () => {
      canli = false;
      no.current += 1;
      servis.kapat().catch(() => {});
    };
  }, [servis, anahtar]);

  const durdur = useCallback(() => {
    if (istek.current !== null) servis.iptal(istek.current).catch(() => {});
  }, [servis]);
  const sifirla = useCallback(() => {
    durdur();
    no.current += 1;
    setD(BOS);
  }, [durdur]);
  const baslat = useCallback(
    async (kod: string) => {
      const n = ++no.current;
      const yaz = (f: (e: ArduinoDurumu) => ArduinoDurumu) => {
        if (n === no.current) setD(f);
      };
      giden.current = "";
      setD({ ...BOS, durum: "derleniyor" });
      try {
        const x = await servis.arduinoDerle(arduinoProgrami(kod));
        if (n !== no.current) return;
        yaz((e) => ({
          ...e,
          derleme: x,
          durum: x.basarili ? "calisiyor" : "bitti",
          metin: x.basarili ? "" : derlemeDurumu(x).metin,
        }));
        if (!x.basarili) return;
        const cozucu = new IletiCozucu();
        const metin = new TextDecoder();
        const onceki: Record<number, string> = {};
        let sifir = 0;
        let iz: IzNoktasi[] = [];
        const c = await servis.calistir("", (a: CppAkis) => {
          if (n !== no.current || a.tur !== "cikti") return;
          let yeni = "";
          cozucu.ver(
            metin.decode(Uint8Array.from(a.veri), { stream: true }),
            (s) => {
              yeni += s;
            },
            (i) => {
              const simdi = performance.now();
              // Geride kalınca ara kapatılmaya çalışılmaz; saat buradan sürer.
              if (!sifir || simdi - sifir > i.ms + 250) sifir = simdi - i.ms;
              yaz((e) => ({
                ...e,
                bacaklar: i.bacaklar,
                ms: i.ms,
                satir: i.satir,
                tur: i.tur,
                bekleme: i.bekleme,
                iz,
                seriYok: e.seriYok || i.seriYok,
              }));
              const gonder = () => {
                if (n !== no.current) return;
                if (istek.current === null) return void setTimeout(gonder, 10);
                const { coz: f, kart: k } = son.current;
                const s = giden.current;
                giden.current = "";
                const z = f(i.bacaklar);
                const v: IzNoktasi["v"] = {};
                for (const [no, b] of Object.entries(i.bacaklar)) {
                  const uc = `${k}.${Number(no) > 13 ? `A${Number(no) - 14}` : no}`;
                  v[Number(no)] =
                    b.kip === "cikis"
                      ? b.oran
                      : z.bosta.has(uc)
                        ? null
                        : (z.uclar[uc] ?? 0) / 5;
                }
                iz = [
                  ...iz.filter((x) => x.ms > i.ms - IZ_SURESI),
                  { ms: i.ms, v },
                ];
                servis
                  .girdiGonder(
                    istek.current,
                    yanit(
                      k ?? "",
                      i.bacaklar,
                      z.uclar,
                      z.bosta,
                      onceki,
                      s,
                      son.current.yanki(z),
                    ),
                  )
                  .catch(() => {});
              };
              setTimeout(gonder, Math.max(0, sifir + i.ms - simdi));
            },
          );
          if (yeni)
            yaz((e) => ({ ...e, seri: (e.seri + yeni).slice(-SERI_EN_COK) }));
        });
        yaz((e) => ({
          ...e,
          durum: "bitti",
          tuzak: c.tuzak,
          metin:
            c.durum === "zamanAsimi"
              ? cev(
                  "Benzetim iki dakika dolunca durdu. Yeniden çalıştırabilirsin.",
                )
              : c.durum === "iptal"
                ? cev("Durduruldu.")
                : calismaDurumu(c).metin,
        }));
      } catch (e) {
        const h = hataya(e);
        if (!eskiYanitMi(h))
          yaz((x) => ({
            ...x,
            durum: "bitti",
            hata: h,
            metin: hataBasligi(h),
          }));
      }
    },
    [servis],
  );
  const seriGonder = useCallback((s: string) => {
    giden.current += `${s}\n`;
  }, []);
  return {
    d,
    acik,
    calisiyor: d.durum === "derleniyor" || d.durum === "calisiyor",
    baslat,
    durdur,
    sifirla,
    seriGonder,
  };
}
export type ArduinoKosusu = ReturnType<typeof useArduino>;
