import { useCallback, useEffect, useRef, useState } from "react";
import type { CIzSonucu } from "../bellek/CIzPaneli";
import { cIzCoz } from "../bellek/cIzCoz";
import { IzlenemezC, type IzNedeni, izliC } from "../bellek/cIzle";
import { cppIzCoz } from "../bellek/cppIzCoz";
import { izliCpp } from "../bellek/cppIzle";
import { usePaketSurumu } from "../bilesen/olay";
import { type CppAkis, CppServisi } from "../cpplab/api";
import {
  calismaDurumu,
  derlemeDurumu,
  eksikKuyruk,
  eskiYanitMi,
  hataBasligi,
  hataya,
} from "../cpplab/bicim";
import { tuzakBasligi } from "../cpplab/tuzak";
import type {
  CalismaSonucu,
  CppHata,
  CppOlay,
  DerlemeSonucu,
} from "../cpplab/types";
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
  /** Adım adım izleme istendiyse sonucu ya da neden izlenemediği (0.9.9). */
  iz: CIzSonucu | { neden: IzNedeni | "derleme"; satir: number | null } | null;
}
const BOS: CDurumu = {
  durum: "yok",
  metin: "",
  parcalar: [],
  derleme: null,
  calisma: null,
  hata: null,
  kod: "",
  iz: null,
};

const DILLER = {
  c: { izli: izliC, coz: cIzCoz },
  cpp: { izli: izliCpp, coz: cppIzCoz },
} as const;
export type KosuDili = keyof typeof DILLER;

/**
 * C programını derler ve C++ laboratuvarıyla aynı yalıtılmış ortamda çalıştırır. C++ ders örnekleri de (0137)
 * aynı oturumu ve aynı derleme komutunu kullanır; ayrı bir derleyici yolu yoktur.
 */
export function useCKosu(dil: KosuDili = "c") {
  const oturum = useProfileState().session;
  const [servis] = useState(() => new CppServisi());
  const [acik, setAcik] = useState<true | CppHata | null>(null);
  const [d, setD] = useState<CDurumu>(BOS);
  /** Yeni koşu numarayı artırır; eski koşunun geç gelen yanıtı böylece atılır. */
  const no = useRef(0);
  const istek = useRef<number | null>(null);
  // Paket kurulunca yeniden bağlanılır.
  const paketSurumu = usePaketSurumu();
  const anahtar = oturum
    ? `${oturum.profileId}:${oturum.epoch}:${paketSurumu}`
    : "";
  const oturumRef = useRef(oturum);
  oturumRef.current = oturum;
  const olay = useRef((x: CppOlay) => {
    if (x.tur === "bitti") {
      if (istek.current === x.istek) istek.current = null;
    } else istek.current = x.istek;
  });
  useEffect(() => {
    const o = oturumRef.current;
    if (!anahtar || !o) return;
    let canli = true;
    setAcik(null);
    servis.ac(o, olay.current).then(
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
      const derle = (kaynak: string) =>
        dil === "c" ? servis.cDerle(kaynak) : servis.izlemeDerle(kaynak);
      try {
        let x: DerlemeSonucu;
        try {
          x = await derle(i.kod);
        } catch (h) {
          // Aynı sayfadaki başka bir örnek çalışınca bu örneğin oturumu kapanır; bir kez yeniden açılır.
          const o = oturumRef.current;
          if (hataya(h).tur !== "eskiOturum" || !o || n !== no.current) throw h;
          await servis.ac(o, olay.current);
          if (n !== no.current) return;
          x = await derle(i.kod);
        }
        if (n !== no.current) return;
        const m = derlemeDurumu(x).metin;
        yaz((e) => ({
          ...e,
          derleme: x,
          metin: m,
          durum: x.basarili ? "calisiyor" : "bitti",
        }));
        if (!x.basarili) return;
        if (i.izle) {
          // Önce öğrencinin kendi metni derlendi; tanılar onundur. İzleme için kayıtlı kaynak ayrıca derlenir.
          let kaynak: string;
          try {
            kaynak = DILLER[dil].izli(i.kod);
          } catch (h) {
            if (!(h instanceof IzlenemezC)) throw h;
            const iz = { neden: h.message as IzNedeni, satir: h.satir };
            return yaz((e) => ({ ...e, durum: "bitti", iz }));
          }
          const y = await derle(kaynak);
          if (n !== no.current) return;
          if (!y.basarili)
            return yaz((e) => ({
              ...e,
              durum: "bitti",
              iz: { neden: "derleme", satir: null },
            }));
          // İzlenen program klavyeden canlı okumaz; hazır yanıtlar kullanılır.
          const c = await servis.calistir(
            i.girdi.length ? `${i.girdi.join("\n")}\n` : "",
          );
          const iz = DILLER[dil].coz(c.stdout.replaceAll("\r\n", "\n"), true);
          return yaz((e) => ({
            ...e,
            calisma: { ...c, stdout: iz.cikti },
            parcalar: iz.cikti ? [["log", iz.cikti]] : [],
            durum: "bitti",
            metin: iz.sinir
              ? cev("Kayıt sınırına gelindi; program orada durduruldu.")
              : calismaDurumu(c).metin,
            iz: {
              ...iz,
              dil,
              durus: c.tuzak && {
                ad: tuzakBasligi(c.tuzak, c.stderr),
                satir: c.tuzak.satir,
              },
            },
          }));
        }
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
    [servis, dil],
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
  return { dil, d, acik, calisiyor, baslat, durdur: iptal, yanitla, temizle };
}
export type CKosusu = ReturnType<typeof useCKosu>;

export function cDurumMetni(k: CKosusu): string {
  const { d } = k;
  if (d.durum === "derleniyor") return cev("Derleniyor…");
  if (d.durum === "calisiyor") return cev("Program çalışıyor…");
  if (d.durum === "bekliyor") return cev("Program senden veri bekliyor.");
  if (d.durum === "bitti") return d.metin;
  if (k.acik === null)
    return k.dil === "c"
      ? cev("C derleyicisi hazırlanıyor…")
      : cev("C++ derleyicisi hazırlanıyor…");
  return cev("Programın çıktısı burada görünür.");
}
