import { useEffect, useMemo, useState } from "react";
import type { Screen } from "../app/Shell";
import { cev } from "../dil";
import type { Diagnostic } from "../editor/types";
import { KodLab, type OrnekGrubu } from "../kodlab/KodLab";
import { CATALOG } from "../lessons/catalog";
import { modullereAyir } from "../lessons/egitimler";
import { hataSay } from "../lessons/hataSayaci";
import { pyHatasi } from "../lessons/python/hataRehberi";
import { useProfileState } from "../profile/store";
import { pythonHazirla } from "./calistir";
import { gozlemMetni } from "./gozlemMetni";
import { HataAni, IzPaneli } from "./IzPaneli";
import { PY_ORNEKLERI } from "./ornekler";
import { PyKonsol, pyIleti } from "./PyKonsol";
import { pyDurumMetni, usePyKosu } from "./usePyKosu";
import { VeriDosyalari } from "./VeriDosyalari";

const ILK = `toplam = 0

for i in range(1, 6):
    toplam += i

print("Toplam:", toplam)
`;

/** Python laboratuvarı (0.9.7): öğrencinin kodu yalıtılmış bir işçide gerçek CPython ile çalışır. */
export default function PyEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  const profil = useProfileState().active?.id ?? "";
  const kosu = usePyKosu();
  const { d } = kosu;
  useEffect(pythonHazirla, []);
  const [sekme, setSekme] = useState({ no: 0, kimlik: "cikti" });
  const hata = d.sonuc?.hata ?? null;
  useEffect(() => {
    if (hata) hataSay(profil, "python", [pyHatasi(pyIleti(hata))?.id]);
  }, [hata, profil]);
  const izlendi = d.izle && !hata && !!d.sonuc?.adimlar?.length;
  useEffect(() => {
    if (izlendi) setSekme((s) => ({ no: s.no + 1, kimlik: "adim" }));
  }, [izlendi]);
  const tanilar = useMemo(
    (): Diagnostic[] =>
      hata?.satir
        ? [
            {
              line: hata.satir,
              severity: "error",
              message: pyHatasi(pyIleti(hata))?.ad ?? pyIleti(hata),
            },
          ]
        : [],
    [hata],
  );
  const ornekler = useMemo((): OrnekGrubu[] => {
    const dersler = CATALOG.filter((l) => l.course.id === "python");
    return [
      {
        ad: cev("Küçük programlar"),
        ogeler: PY_ORNEKLERI.map((o) => ({ ad: o.ad, ac: () => o })),
      },
      ...modullereAyir(dersler).map((m) => ({
        ad: m.ad,
        ogeler: m.dersler.map((l) => ({
          ad: l.title,
          ac: async () => {
            const x = await l.load();
            const s = [...x.intro, ...x.details].find(
              (y) => y.code && !y.py?.hata,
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
  const cikti = d.parcalar
    .filter(([t]) => t === "log")
    .map(([, m]) => m)
    .join("");
  /** Programın yazdığı dosyalar, onu çalıştıran dosyanın yanına kaydedilir. */
  const yazilan =
    d.sonuc && d.sonuc.bitis !== "cikti" ? d.sonuc.dosyalar : null;
  return (
    <KodLab
      dil="python"
      ekran="pylab"
      baslik={cev("Python laboratuvarı")}
      uzanti="py"
      ilkKod={ILK}
      ornekler={ornekler}
      calisiyor={kosu.calisiyor}
      sonuclu={d.durum !== "yok"}
      onCalistir={kosu.baslat}
      yazilan={yazilan}
      onDurdur={kosu.durdur}
      onTemizle={kosu.temizle}
      izlenebilir
      istenenSekme={sekme}
      tanilar={tanilar}
      hataIletisi={hata ? pyIleti(hata) : null}
      olgu={hata ? gozlemMetni(hata) : null}
      cikti={cikti || null}
      durumSatiri={cev(
        "Programın bu bilgisayarda, uygulamadan ayrı bir alanda çalışır. Kendi dosyalarına, profiline ve internete ulaşamaz.",
      )}
      destek={
        <p>
          {cev(
            "Python 3.14 ve standart kitaplığı (math, random, datetime, json, csv, re, unittest gibi) çalışır. Dosyaların birbirini import edebilir; programın yazdığı dosyalar “Dosyalar” bölümünde görünür ve saklamadıkça geçicidir. NumPy ve Pandas gibi ek paketler, pencere açan programlar (tkinter, turtle), internet ve gerçek diskin yoktur. Bir program en çok 512 MB bellek kullanabilir.",
          )}
        </p>
      }
      sekmeler={[
        [
          "cikti",
          cev("Çıktı"),
          (b) => (
            <>
              <PyKonsol kosu={kosu} onSatir={b.satiraGit} onDers={b.dersAc} />
              {d.izle && !!d.sonuc?.adimlar?.length && (
                <button
                  type="button"
                  className="pb-button"
                  onClick={() =>
                    setSekme((s) => ({ no: s.no + 1, kimlik: "adim" }))
                  }
                >
                  {cev("Adımları göster")}
                </button>
              )}
            </>
          ),
        ],
        [
          "adim",
          cev("Adımlar"),
          (b) =>
            d.sonuc?.adimlar?.length ? (
              <>
                {(d.sonuc.bitis === "adim" || d.sonuc.bitis === "izboyu") && (
                  <p className="pb-notice">{pyDurumMetni(d)}</p>
                )}
                <IzPaneli
                  kaynak={b.dosya.kod}
                  adimlar={d.sonuc.adimlar}
                  cikti={cikti}
                  onSatir={b.satirVurgula}
                />
              </>
            ) : (
              <p>
                {kosu.calisiyor
                  ? pyDurumMetni(d)
                  : cev(
                      "“Adım adım izle” düğmesine bas. Programın gerçekten çalışır; her satırda değişkenlerin değeri kaydedilir ve burada ileri geri gezilir.",
                    )}
              </p>
            ),
        ],
        [
          "degisken",
          cev("Değişkenler"),
          () =>
            d.sonuc?.hataAni?.length ? (
              <HataAni yigin={d.sonuc.hataAni} />
            ) : d.sonuc?.degiskenler.length ? (
              <table className="pb-js-yerel">
                <thead>
                  <tr>
                    <th scope="col">{cev("Ad")}</th>
                    <th scope="col">{cev("Tür")}</th>
                    <th scope="col">{cev("Son değer")}</th>
                  </tr>
                </thead>
                <tbody>
                  {d.sonuc.degiskenler.map(([ad, tur, deger]) => (
                    <tr key={ad}>
                      <td>{ad}</td>
                      <td>{tur}</td>
                      <td>
                        <code>{deger}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>
                {cev(
                  "Program bittiğinde ana programdaki değişkenlerin türü ve son değeri burada görünür.",
                )}
              </p>
            ),
        ],
        ["dosya", cev("Dosyalar"), (b) => <VeriDosyalari b={b} />],
      ]}
      onNavigate={props.onNavigate}
      onDers={props.onDers}
    />
  );
}
