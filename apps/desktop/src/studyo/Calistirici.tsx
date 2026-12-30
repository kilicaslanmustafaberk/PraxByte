import { type RefObject, useEffect, useMemo } from "react";
import { CKonsol } from "../clab/CKonsol";
import { useCKosu } from "../clab/useCKosu";
import { Konsol, KosuSayfasi, useJsKosu } from "../jslab/Kosu";
import type { KodIstegi } from "../kodlab/KodLab";
import { PyKonsol } from "../pylab/PyKonsol";
import { usePyKosu } from "../pylab/usePyKosu";
import type { StudyoDili } from "./proje.ts";

export interface StudyoHatasi {
  yol: string;
  satir: number | null;
  sutun: number | null;
  tur: "hata" | "uyari";
  ileti: string;
}
export interface KosuBilgisi {
  calisiyor: boolean;
  hatalar: StudyoHatasi[];
  cikti: string | null;
}
interface Props {
  /** `ad` giriş dosyasının yoludur; aynı istek iki kez çalıştırılmaz. */
  istek: KodIstegi | null;
  durdur: RefObject<() => void>;
  onBilgi: (b: KosuBilgisi) => void;
  onGit: (yol: string, satir: number, sutun?: number) => void;
  onDers: (id: string) => void;
}

function useBildir(p: Props, b: KosuBilgisi, durdur: () => void) {
  const { onBilgi } = p;
  useEffect(() => onBilgi(b), [onBilgi, b]);
  useEffect(() => {
    p.durdur.current = durdur;
  }, [p.durdur, durdur]);
}

function PyCalis(p: Props) {
  const kosu = usePyKosu();
  const { baslat, calisiyor } = kosu;
  const { istek } = p;
  useEffect(() => {
    if (istek) baslat(istek);
  }, [baslat, istek]);
  const { sonuc, parcalar } = kosu.d;
  useBildir(
    p,
    useMemo(() => {
      const h = sonuc?.hata;
      return {
        calisiyor,
        cikti: istek ? parcalar.map((x) => x[1]).join("") : null,
        hatalar:
          h && istek
            ? [
                {
                  yol: h.dosya ?? istek.ad,
                  satir: h.satir,
                  sutun: h.sutun,
                  tur: "hata",
                  ileti: `${h.ad}: ${h.ileti}`,
                },
              ]
            : [],
      };
    }, [calisiyor, sonuc, parcalar, istek]),
    kosu.durdur,
  );
  return (
    <PyKonsol
      kosu={kosu}
      onSatir={(s, k) => p.onGit(sonuc?.hata?.dosya ?? istek?.ad ?? "", s, k)}
      onDers={p.onDers}
    />
  );
}

function JsCalis(p: Props) {
  const kosu = useJsKosu();
  const { baslat, d } = kosu;
  const { istek } = p;
  useEffect(() => {
    if (istek) baslat({ kod: istek.kod, girdi: istek.girdi });
  }, [baslat, istek]);
  const calisiyor = d.durum === "calisiyor";
  useBildir(
    p,
    useMemo(
      () => ({
        calisiyor,
        cikti: istek ? d.satirlar.map((x) => x.metin).join("\n") : null,
        hatalar:
          d.hata && istek
            ? [
                {
                  yol: istek.ad,
                  satir: d.hata.satir,
                  sutun: d.hata.sutun,
                  tur: "hata",
                  ileti: `${d.hata.ad}: ${d.hata.ileti}`,
                },
              ]
            : [],
      }),
      [calisiyor, d.satirlar, d.hata, istek],
    ),
    kosu.durdur,
  );
  return (
    <>
      <Konsol
        kosu={kosu}
        onSatir={(s, k) => p.onGit(istek?.ad ?? "", s, k)}
        onDers={p.onDers}
      />
      <KosuSayfasi kosu={kosu} />
    </>
  );
}

function CCalis(p: Props & { dil: "c" | "cpp" }) {
  const kosu = useCKosu(p.dil);
  const { baslat, acik, d, calisiyor } = kosu;
  const { istek } = p;
  useEffect(() => {
    if (istek && acik === true) void baslat(istek);
  }, [baslat, istek, acik]);
  useBildir(
    p,
    useMemo(
      () => ({
        calisiyor,
        cikti: d.calisma?.stdout ?? null,
        hatalar: istek
          ? (d.derleme?.tanilar ?? [])
              .filter((t) => t.tur !== "not")
              .map((t) => ({
                yol: istek.ad,
                satir: t.satir,
                sutun: t.sutun,
                tur: t.tur === "hata" ? ("hata" as const) : ("uyari" as const),
                ileti: t.ileti,
              }))
          : [],
      }),
      [calisiyor, d.derleme, d.calisma, istek],
    ),
    kosu.durdur,
  );
  return (
    <CKonsol
      kosu={kosu}
      onSatir={(s, k) => p.onGit(istek?.ad ?? "", s, k)}
      onDers={p.onDers}
    />
  );
}

/** Dilin bugünkü laboratuvar motoru; stüdyonun ayrı bir çalıştırma yolu yoktur. */
export function Calistirici(p: Props & { dil: StudyoDili }) {
  if (p.dil === "python") return <PyCalis {...p} />;
  if (p.dil === "javascript") return <JsCalis {...p} />;
  return <CCalis {...p} dil={p.dil} />;
}
