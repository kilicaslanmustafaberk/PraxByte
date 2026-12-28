import { useEffect, useMemo, useState } from "react";
import type { Screen } from "../app/Shell";
import { CIzPaneli, izlenemezMetni } from "../bellek/CIzPaneli";
import { GorevKarti } from "../bellek/GorevKarti";
import { BELLEK_GOREVLERI } from "../bellek/gorevler";
import { tuzakAciklamasi, tuzakBasligi } from "../cpplab/tuzak";
import { cev } from "../dil";
import type { Diagnostic } from "../editor/types";
import { KodLab, type OrnekGrubu } from "../kodlab/KodLab";
import { cHatasi } from "../lessons/c/hataRehberi";
import { CATALOG } from "../lessons/catalog";
import { diziAnlatimi, diziGozlemi } from "../lessons/diziGozlemi";
import { modullereAyir } from "../lessons/egitimler";
import { hataSay } from "../lessons/hataSayaci";
import { useProfileState } from "../profile/store";
import { CKonsol } from "./CKonsol";
import { C_ORNEKLERI } from "./ornekler";
import { useCKosu } from "./useCKosu";

const ILK = `#include <stdio.h>

int main(void) {
    int toplam = 0;

    for (int i = 1; i <= 5; i++) {
        toplam += i;
    }

    printf("Toplam: %d\\n", toplam);
    return 0;
}
`;

/** C laboratuvarı (0.9.7): program gerçek bir C derleyicisiyle, C17 standardıyla derlenir. */
export default function CEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  const profil = useProfileState().active?.id ?? "";
  const kosu = useCKosu();
  const { d } = kosu;
  const { derleme } = d;
  const [sekme, setSekme] = useState({ no: 0, kimlik: "cikti" });
  const izVar = d.iz !== null;
  useEffect(() => {
    if (izVar) setSekme((s) => ({ no: s.no + 1, kimlik: "adim" }));
  }, [izVar]);
  useEffect(() => {
    if (derleme && !derleme.basarili)
      hataSay(
        profil,
        "c",
        derleme.tanilar.map((t) => cHatasi(t.ileti)?.id),
      );
  }, [derleme, profil]);
  const tuzak = d.calisma?.tuzak ?? null;
  const tanilar = useMemo(
    (): Diagnostic[] => [
      ...(derleme?.tanilar ?? [])
        .filter((t) => t.satir !== null && t.tur !== "not")
        .map(
          (t): Diagnostic => ({
            line: t.satir as number,
            ...(t.sutun === null ? {} : { column: t.sutun }),
            severity: t.tur === "hata" ? "error" : "warning",
            message: cHatasi(t.ileti)?.ad ?? t.ileti,
          }),
        ),
      ...(tuzak?.satir
        ? [
            {
              line: tuzak.satir,
              severity: "error" as const,
              message: tuzakBasligi(tuzak, d.calisma?.stderr),
            },
          ]
        : []),
    ],
    [derleme, tuzak, d.calisma],
  );
  const ornekler = useMemo((): OrnekGrubu[] => {
    const dersler = CATALOG.filter((l) => l.course.id === "c");
    return [
      {
        ad: cev("Küçük programlar"),
        ogeler: C_ORNEKLERI.map((o) => ({ ad: o.ad, ac: () => o })),
      },
      {
        ad: cev("Bellek görevleri: tahmin et, izle, değiştir"),
        ogeler: BELLEK_GOREVLERI.filter((g) => g.dil === "c").map((g) => ({
          ad: g.ad,
          ac: () => ({ ad: g.ad, kod: g.kod, girdi: "" }),
        })),
      },
      ...modullereAyir(dersler).map((m) => ({
        ad: m.ad,
        ogeler: m.dersler.map((l) => ({
          ad: l.title,
          ac: async () => {
            const x = await l.load();
            const s = [...x.intro, ...x.details].find((y) =>
              y.code?.some((k) => /\bmain\s*\(/.test(k)),
            );
            return s?.code
              ? {
                  ad: l.title,
                  kod: `${s.code.join("\n")}\n`,
                  girdi: (s.input ?? []).join("\n"),
                }
              : null;
          },
        })),
      })),
    ];
  }, []);
  const dizi =
    tuzak?.neden === "diziSiniri" ? diziGozlemi(d.kod, tuzak.satir, "c") : null;
  const genel = tuzak && tuzakAciklamasi(tuzak, d.calisma?.stderr);
  const olgu = dizi
    ? { ...diziAnlatimi(dizi, "c"), ders: "c.k05-diziler" }
    : genel && { neden: `${genel.ad}. ${genel.oneri}` };
  const ilkHata = derleme?.tanilar.find((t) => t.tur === "hata");
  return (
    <KodLab
      dil="c"
      ekran="clab"
      baslik={cev("C laboratuvarı")}
      uzanti="c"
      ilkKod={ILK}
      ornekler={ornekler}
      calisiyor={kosu.calisiyor}
      sonuclu={d.durum !== "yok"}
      onCalistir={kosu.baslat}
      onDurdur={kosu.durdur}
      onTemizle={kosu.temizle}
      izlenebilir
      istenenSekme={sekme}
      tanilar={tanilar}
      hataIletisi={
        ilkHata?.ileti ??
        (tuzak
          ? `${tuzakBasligi(tuzak, d.calisma?.stderr)}${tuzak.satir ? ` (${cev("satır {0}", tuzak.satir)})` : ""}`
          : null)
      }
      olgu={olgu}
      cikti={d.calisma?.stdout ?? null}
      durumSatiri={cev(
        "Programın C17 olarak derlenir ve bu bilgisayarda kapalı bir ortamda çalışır; dosyalarına ve internete ulaşamaz.",
      )}
      destek={
        <p>
          {cev(
            "Derleyici Clang’dir ve C17 standardını uygular; C++ yazımları hata verir. Standart kitaplık (stdio, stdlib, string, math, ctype, time, stdint gibi) kullanılabilir. Her program tek dosyadır. Programın açtığı dosyalar yalnız o çalıştırma sürerken bellekte durur. windows.h, system() ve iş parçacıkları yoktur; en çok 64 MB bellek kullanılır.",
          )}
        </p>
      }
      sekmeler={[
        [
          "cikti",
          cev("Çıktı"),
          (b) => (
            <CKonsol kosu={kosu} onSatir={b.satiraGit} onDers={b.dersAc} />
          ),
        ],
        [
          "adim",
          cev("Adımlar"),
          (b) => (
            <>
              <GorevKarti
                oku={b.kod}
                izlendi={!!d.iz && "adimlar" in d.iz}
                onDers={b.dersAc}
              />
              {d.iz && "adimlar" in d.iz && d.iz.adimlar.length ? (
                <CIzPaneli iz={d.iz} kaynak={d.kod} onSatir={b.satirVurgula} />
              ) : d.iz && "neden" in d.iz ? (
                <p className="pb-notice">
                  {izlenemezMetni(d.iz.neden, d.iz.satir)}
                </p>
              ) : (
                <p>
                  {kosu.calisiyor
                    ? cev("Program çalışıyor…")
                    : cev(
                        "“Adım adım izle” düğmesine bas. Programın gerçekten çalışır; her satırdan önce değişkenlerin, dizilerin ve ayrılan belleğin durumu kaydedilir. Klavyeden okuyan programda önce “Hazır yanıtlar” bölümünü doldur.",
                      )}
                </p>
              )}
            </>
          ),
        ],
      ]}
      onNavigate={props.onNavigate}
      onDers={props.onDers}
    />
  );
}
