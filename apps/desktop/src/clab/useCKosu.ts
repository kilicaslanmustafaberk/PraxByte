import { useCallback, useEffect, useRef, useState } from "react";
import { type CppAkis, CppServisi } from "../cpplab/api";
import {
  calismaDurumu,
  derlemeDurumu,
  eksikKuyruk,
  eskiYanitMi,
  hataBasligi,
  hataya,
} from "../cpplab/bicim";
import type { CalismaSonucu, CppHata, DerlemeSonucu } from "../cpplab/types";
import { cev } from "../dil";
import type { KodIstegi } from "../kodlab/KodLab";
import { type Parca, parcaEkle } from "../kodlab/Terminal";
import { useProfileState } from "../profile/store";

export interface CDurumu {
  durum: "yok" | "derleniyor" | "calisiyor" | "bekliyor" | "bitti";
  metin: string;
  parcalar: Parca[];
  derleme: DerlemeSonucu | null;
  calisma: CalismaSonucu | null;
  hata: CppHata | null;
  /** Derlenen metin; hata anlatımı editördeki yeni metne değil buna bakar. */
  kod: string;
}
const BOS: CDurumu = {
  durum: "yok",
  metin: "",
  parcalar: [],
  derleme: null,
  calisma: null,
  hata: null,
  kod: "",
};

/** C programını derler ve C++ laboratuvarıyla aynı yalıtılmış ortamda çalıştırır. */
export function useCKosu() {
  const oturum = useProfileState().session;
  const [servis] = useState(() => new CppServisi());
  const [acik, setAcik] = useState<true | CppHata | null>(null);
  const [d, setD] = useState<CDurumu>(BOS);
  /** Yeni koşu numarayı artırır; eski koşunun geç gelen yanıtı böylece atılır. */
  const no = useRef(0);
  const istek = useRef<number | null>(null);
  const anahtar = oturum ? `${oturum.profileId}:${oturum.epoch}` : "";
  const oturumRef = useRef(oturum);
  oturumRef.current = oturum;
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

  const iptal = useCallback(() => {
    if (istek.current !== null) servis.iptal(istek.current).catch(() => {});
  }, [servis]);
  const baslat = useCallback(
    async (i: KodIstegi) => {
      const n = ++no.current;
      const yaz = (f: (e: CDurumu) => CDurumu) => {
        if (n === no.current) setD(f);
      };
      const ekle = (p: Parca) => {
        if (p[1]) yaz((e) => ({ ...e, parcalar: parcaEkle(e.parcalar, [p]) }));
      };
      setD({ ...BOS, durum: "derleniyor", kod: i.kod });
      try {
        const x = await servis.cDerle(i.kod);
        if (n !== no.current) return;
        const m = derlemeDurumu(x).metin;
        yaz((e) => ({
          ...e,
          derleme: x,
          metin: m,
          durum: x.basarili ? "calisiyor" : "bitti",
        }));
        if (!x.basarili) return;
        const cozucu = { cikti: new TextDecoder(), hata: new TextDecoder() };
        const alinan = { cikti: "", hata: "" };
        const isle = (tur: "cikti" | "hata", metin: string) => {
          alinan[tur] += metin;
          ekle([tur === "cikti" ? "log" : "hata", metin]);
        };
        const c = await servis.calistir(
          i.girdi.length ? `${i.girdi.join("\n")}\n` : "",
          (a: CppAkis) => {
            if (n !== no.current) return;
            if (a.tur === "cikti" || a.tur === "hata")
              isle(
                a.tur,
                cozucu[a.tur].decode(Uint8Array.from(a.veri), { stream: true }),
              );
            else if (a.tur === "bekliyor")
              yaz((e) => ({ ...e, durum: "bekliyor" }));
            else if (a.tur === "suruyor")
              yaz((e) => ({ ...e, durum: "calisiyor" }));
          },
        );
        isle("cikti", cozucu.cikti.decode());
        isle("hata", cozucu.hata.decode());
        // Olay ile komut yanıtının sırası garanti değildir; geç kalan parça sonuçtan alınır.
        ekle(["log", eksikKuyruk(alinan.cikti, c.stdout)]);
        ekle(["hata", eksikKuyruk(alinan.hata, c.stderr)]);
        yaz((e) => ({
          ...e,
          calisma: c,
          durum: "bitti",
          metin: calismaDurumu(c).metin,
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
  const yanitla = useCallback(
    (s: string | null) => {
      if (istek.current === null) return;
      const metin = s === null ? null : `${s}\n`;
      if (metin)
        setD((e) => ({
          ...e,
          durum: "calisiyor",
          parcalar: parcaEkle(e.parcalar, [["girdi", metin]]),
        }));
      servis.girdiGonder(istek.current, metin).catch(() => {});
    },
    [servis],
  );
  const temizle = useCallback(() => {
    iptal();
    no.current += 1;
    setD(BOS);
  }, [iptal]);
  const calisiyor = d.durum !== "yok" && d.durum !== "bitti";
  return { d, acik, calisiyor, baslat, durdur: iptal, yanitla, temizle };
}
export type CKosusu = ReturnType<typeof useCKosu>;

export function cDurumMetni(k: CKosusu): string {
  const { d } = k;
  if (d.durum === "derleniyor") return cev("Derleniyor…");
  if (d.durum === "calisiyor") return cev("Program çalışıyor…");
  if (d.durum === "bekliyor") return cev("Program senden veri bekliyor.");
  if (d.durum === "bitti") return d.metin;
  if (k.acik === null) return cev("C derleyicisi hazırlanıyor…");
  return cev("Programın çıktısı burada görünür.");
}
