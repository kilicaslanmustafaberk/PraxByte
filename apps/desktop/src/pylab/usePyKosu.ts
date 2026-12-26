import { useCallback, useEffect, useRef, useState } from "react";
import { cev } from "../dil";
import { type Parca, parcaEkle } from "../kodlab/Terminal";
import { type PyKosu, pythonBirak, pythonCalistir } from "./calistir";
import type { PyBitis, PyIstegi, PySonucu } from "./tip";

export interface PyDurumu {
  durum: "yok" | "aciliyor" | "calisiyor" | "bekliyor" | "bitti" | "durduruldu";
  parcalar: Parca[];
  sonuc: PySonucu | null;
  izle: boolean;
}
const BOS: PyDurumu = {
  durum: "yok",
  parcalar: [],
  sonuc: null,
  izle: false,
};
export const PY_BITIS: Record<Exclude<PyBitis, "bitti" | "hata">, string> = {
  adim: cev(
    "İzleme burada durdu: en çok 1500 adım kaydedilir. Döngüyü daha az tekrarla ya da programı “Çalıştır” ile dene.",
  ),
  izboyu: cev(
    "İzleme burada durdu: değişkenlerin kaydı çok büyüdü. Daha kısa bir listeyle izle ya da programı “Çalıştır” ile dene.",
  ),
  cikti: cev(
    "Program durduruldu: çok fazla çıktı yazdı. Döngünün bitiş koşulunu ve içindeki print satırını denetle.",
  ),
  bellek: cev(
    "Program durduruldu: izin verilen belleğin tamamını kullandı (512 MB). Sürekli büyüyen bir liste ya da metin olabilir.",
  ),
  acilmadi: cev("Python açılamadı. Uygulamayı yeniden başlatıp dene."),
};

/** Programı ayrı bir işçide çalıştırır; ekrandan çıkınca durur ve belleği bırakır. */
export function usePyKosu() {
  const [d, setD] = useState<PyDurumu>(BOS);
  const kosu = useRef<PyKosu | null>(null);
  useEffect(
    () => () => {
      kosu.current?.durdur();
      pythonBirak();
    },
    [],
  );
  const baslat = useCallback((istek: PyIstegi) => {
    kosu.current?.durdur();
    setD({ ...BOS, durum: "aciliyor", izle: istek.izle });
    const k = pythonCalistir(istek, (i) => {
      // Durdurulan programın geç gelen iletisi yeni çıktıya karışmaz.
      if (kosu.current && kosu.current !== k) return;
      setD((e): PyDurumu => {
        switch (i.t) {
          case "hazir":
            return { ...e, durum: "calisiyor" };
          case "yaz":
            return {
              ...e,
              durum: "calisiyor",
              parcalar: parcaEkle(e.parcalar, i.parcalar),
            };
          case "sor":
            return { ...e, durum: "bekliyor" };
          case "son":
            return { ...e, durum: "bitti", sonuc: i.sonuc };
          case "acilmadi":
            return {
              ...e,
              durum: "bitti",
              sonuc: {
                bitis: "acilmadi",
                hata: null,
                degiskenler: [],
                dosyalar: {},
              },
            };
          default:
            return e;
        }
      });
    });
    kosu.current = k;
  }, []);
  const yanitla = useCallback((s: string | null) => {
    kosu.current?.yanitla(s);
    setD((e) => ({ ...e, durum: "calisiyor" }));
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
  return {
    d,
    calisiyor:
      d.durum === "aciliyor" ||
      d.durum === "calisiyor" ||
      d.durum === "bekliyor",
    baslat,
    yanitla,
    durdur,
    temizle,
  };
}
export type PyKosusu = ReturnType<typeof usePyKosu>;
export function pyDurumMetni(d: PyDurumu): string {
  if (d.durum === "yok") return cev("Programın çıktısı burada görünür.");
  if (d.durum === "aciliyor") return cev("Python açılıyor…");
  if (d.durum === "bekliyor") return cev("Program senden veri bekliyor.");
  if (d.durum === "durduruldu") return cev("Programı durdurdun.");
  const b = d.sonuc?.bitis;
  if (!b) return cev("Program çalışıyor…");
  if (b === "hata") return cev("Program hatayla durdu.");
  if (b !== "bitti") return PY_BITIS[b];
  return d.parcalar.length
    ? cev("Program bitti.")
    : cev("Program bitti; ekrana bir şey yazmadı.");
}
