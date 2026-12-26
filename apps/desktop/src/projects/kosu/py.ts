/** Python projesini ortak değerlendiriciye bağlar; yorumlayıcıyı çağıran verir (0.9.8). */
import type { CalismaSonucu, DerlemeSonucu } from "../../cpplab/types.ts";
import { cev } from "../../dil/index.ts";
import { pyHatasi } from "../../lessons/python/hataRehberi.ts";
import type { PyHatasi, PySonucu } from "../../pylab/tip.ts";
import type { CppCalistirici } from "../cpp/degerlendir.ts";
import type { Senaryo } from "../cpp/senaryolar.ts";
import type { EvalMode } from "../types.ts";
import type { KosuSenaryosu, MetinDegerlendirme } from "./tanim.ts";

export type PyIs = {
  kod: string;
  girdi: string[];
  dosyalar: Record<string, string>;
};
export type PyKosucu = (i: PyIs) => Promise<{ sonuc: PySonucu; cikti: string }>;

const AYNI_ANDA = 3;
const BITIS: Partial<Record<PySonucu["bitis"], CalismaSonucu["durum"]>> = {
  adim: "zamanAsimi",
  cikti: "ciktiSiniri",
  bellek: "bellekSiniri",
};
/** "14. satır: Sıfıra bölme. (ZeroDivisionError: division by zero)" */
export function hataMetni(h: PyHatasi): string {
  const ozgun = `${h.ad}: ${h.ileti}`;
  const anlam =
    h.ad === "EOFError"
      ? cev("Program, verilen girişten fazlasını okumak istedi.")
      : (pyHatasi(ozgun)?.anlam ?? cev("Program bir hatayla durdu."));
  return `${h.satir ? cev("{0}. satır: ", h.satir) : ""}${anlam} (${ozgun})`;
}
const satirlar = (g: string) => {
  const l = g.split("\n");
  if (l.at(-1) === "") l.pop();
  return l;
};

export function pyCalistirici(
  kod: string,
  tanim: MetinDegerlendirme,
  mode: EvalMode,
  kos: PyKosucu,
  durdur: () => void,
): CppCalistirici {
  const sonuc = (o: Partial<CalismaSonucu>): CalismaSonucu => ({
    oturum: 0,
    istek: 0,
    durum: "bitti",
    cikis: 0,
    stdout: "",
    stderr: "",
    sureMs: 0,
    tepeBellek: 0,
    tuzak: null,
    ...o,
  });
  const bir = async (s: KosuSenaryosu) => {
    const { sonuc: r, cikti } = await kos({
      kod,
      girdi: satirlar(s.girdi),
      dosyalar: s.dosyalar ?? {},
    });
    if (r.bitis === "acilmadi")
      throw { mesaj: cev("Python açılamadı. Yeniden dene.") };
    const ek = s.sonDosya
      ? `${cikti && !cikti.endsWith("\n") ? "\n" : ""}--- ${s.sonDosya} ---\n${r.dosyalar[s.sonDosya] ?? cev("(dosya oluşturulmadı)")}`
      : "";
    return sonuc({
      durum: BITIS[r.bitis] ?? "bitti",
      stdout: cikti + ek,
      ...(r.hata ? { ileti: hataMetni(r.hata), cikis: 1 } : {}),
    });
  };
  const sirali = tanim.senaryolar.filter((s) => mode === "full" || !s.gizli);
  const isler = new Map<Senaryo, Promise<CalismaSonucu>>();
  return {
    /** Yalnız yazım denetimi: program derlenir, çalıştırılmaz. */
    async derle(): Promise<DerlemeSonucu> {
      const { sonuc: r } = await kos({
        kod: `compile(${JSON.stringify(kod)}, __file__, "exec")`,
        girdi: [],
        dosyalar: {},
      });
      if (r.bitis === "acilmadi")
        throw { mesaj: cev("Python açılamadı. Yeniden dene.") };
      const h = r.hata;
      return {
        oturum: 0,
        istek: 0,
        basarili: !h,
        durum: "bitti",
        hamTani: "",
        sureMs: 0,
        ortam: "wasi",
        tanilar: h
          ? [
              {
                tur: "hata",
                satir: h.satir,
                sutun: h.sutun,
                ileti: hataMetni({ ...h, satir: null }),
                secenek: null,
                kaynak: "derleyici",
              },
            ]
          : [],
      };
    },
    /** İlk durumdan sonra sıradakiler de başlatılır; her biri kendi temiz işçisindedir. */
    calistir(_girdi, s) {
      const i = sirali.indexOf(s);
      if (i === 0) isler.set(s, bir(s));
      else
        for (const x of sirali.slice(i, i + AYNI_ANDA))
          if (!isler.has(x)) {
            const p = bir(x);
            p.catch(() => {});
            isler.set(x, p);
          }
      return isler.get(s) as Promise<CalismaSonucu>;
    },
    iptal: durdur,
  };
}
