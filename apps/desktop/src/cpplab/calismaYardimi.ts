import { cev } from "../dil/index.ts";
/**
 * Çalışan programın sonucuna göre kural tabanlı Türkçe yardım. Yapay zekâ değildir: yalnız sonucu,
 * öğrencinin metnini ve yazdığı girdiyi okur. Kesin bilinen şey `baslik`, olasılık `oneri` içindedir;
 * kaynaktan çıkarılan her şey "olabilir" diye söylenir.
 */
import type { CalismaSonucu } from "./types.ts";

export interface CalismaYardimi {
  baslik: string;
  /** Olası neden ve ne yapılacağı. */
  oneri: string;
  /** Hatırlanacak kural. */
  hatirla: string;
  satir: number | null;
  ders: string;
}

/** Yorum, metin ve karakter değerlerini boşlukla örter; satır ve sütun yerleri değişmez. */
export const sadeKod = (k: string) =>
  k.replace(
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (m) => m.replace(/[^\n]/g, " "),
  );

const satirNo = (k: string, konum: number) =>
  k.slice(0, konum).split("\n").length;

/** `bas` konumundaki parantezin kapandığı yer; kapanmıyorsa -1. */
function kapanis(k: string, bas: number): number {
  const ac = k[bas];
  const kapa = ac === "(" ? ")" : "}";
  for (let i = bas, d = 0; i < k.length; i++) {
    if (k[i] === ac) d++;
    else if (k[i] === kapa && --d === 0) return i;
  }
  return -1;
}

/**
 * Bitmeyen döngü adayı. Yalnız iki açık durumda satır verilir: koşulu hep doğru olan ve içinde çıkış
 * bulunmayan döngü ile koşulundaki değişkenlerin hiçbiri gövdede değişmeyen döngü.
 */
export function bitmeyenDongu(
  kaynak: string,
): { satir: number; neden: "hepDogru" | "degismiyor" | "bosGovde" } | null {
  const k = sadeKod(kaynak);
  for (const m of k.matchAll(/\b(while|for)\s*\(/g)) {
    const ac = m.index + m[0].length - 1;
    const kapa = kapanis(k, ac);
    if (kapa < 0) continue;
    // do { } while (...); koşulu gövdeden sonradır; burada incelenmez.
    if (
      m[1] === "while" &&
      /\}\s*$/.test(k.slice(0, m.index)) &&
      /^\s*;/.test(k.slice(kapa + 1))
    )
      continue;
    const ic = k.slice(ac + 1, kapa);
    const parca = ic.split(";");
    if (m[1] === "for" && parca.length !== 3) continue;
    const kosul = (m[1] === "for" ? (parca[1] ?? "") : ic).trim();
    const sonra = kapa + 1 + (/^\s*/.exec(k.slice(kapa + 1))?.[0].length ?? 0);
    const son = k[sonra] === "{" ? kapanis(k, sonra) : k.indexOf(";", sonra);
    if (son < 0) continue;
    const govde = k.slice(sonra, son + 1) + (m[1] === "for" ? parca[2] : "");
    if (/\b(?:break|return|goto|throw|exit|abort)\b/.test(govde)) continue;
    const satir = satirNo(k, m.index);
    if (kosul === "" || /^(?:true|1)$/.test(kosul))
      return { satir, neden: "hepDogru" };
    // Koşulda işlev çağrısı, okuma ya da atama varsa değeri kendisi değiştirebilir.
    if (/[(=]|\+\+|--|>>/.test(kosul.replace(/[<>=!]=/g, ""))) continue;
    const adlar = [...new Set(kosul.match(/\b[A-Za-z_]\w*\b/g) ?? [])];
    if (adlar.length === 0) continue;
    const degisir = (ad: string) =>
      new RegExp(
        `(?:\\+\\+|--)\\s*${ad}\\b|\\b${ad}\\b\\s*(?:\\[[^\\]]*\\]\\s*)?(?:\\+\\+|--|[-+*/%&|^]?=(?!=)|<<=|>>=)|>>\\s*${ad}\\b|&\\s*${ad}\\b|\\b${ad}\\s*\\.|[(,]\\s*${ad}\\s*[,)]`,
      ).test(govde);
    if (adlar.some(degisir)) continue;
    return { satir, neden: k[sonra] === ";" ? "bosGovde" : "degismiyor" };
  }
  return null;
}

/**
 * Sayı bekleyen `cin` okumasına sayı olmayan bir yazı gelmiş olabilir. Yalnız okuma sırası metinden
 * kesin görülen düz programlarda (döngü, getline ve başka fonksiyon yok) bakılır.
 */
export function girdiUyusmazligi(
  kaynak: string,
  girdi: string,
): { satir: number; ad: string; tur: string; yazilan: string } | null {
  const k = sadeKod(kaynak);
  if (/\b(?:for|while|do|getline|if|switch|get|ignore)\b/.test(k)) return null;
  if ((k.match(/\)\s*(?:const\s*)?\{/g) ?? []).length !== 1) return null;
  const turler = new Map<string, string>();
  for (const m of k.matchAll(
    /\b(int|long long|long|short|unsigned|double|float|char|bool|(?:std::)?string)\s+([^;(){}]+);/g,
  ))
    for (const d of (m[2] ?? "").split(",")) {
      const ad = /^\s*(\w+)/.exec(d)?.[1];
      if (ad && m[1]) turler.set(ad, m[1]);
    }
  const yazilan = girdi.split(/\s+/).filter(Boolean);
  let sira = 0;
  for (const m of k.matchAll(/\bcin\s*((?:>>\s*[\w:]+\s*)+);/g))
    for (const x of (m[1] ?? "").matchAll(/>>\s*([\w:]+)/g)) {
      const ad = x[1] ?? "";
      const tur = turler.get(ad);
      const y = yazilan[sira++];
      if (!tur || y === undefined || tur === "char" || tur === "bool")
        return null;
      if (tur.endsWith("string")) continue;
      const tam = tur !== "double" && tur !== "float";
      if (
        !(
          tam ? /^[-+]?\d+$/ : /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i
        ).test(y)
      )
        return { satir: satirNo(k, m.index), ad, tur, yazilan: y };
    }
  return null;
}

/** Tuzak nedeninin anlatıldığı ders; konsoldaki "Derse git" bağlantısı. */
export const TUZAK_DERSI: Record<string, string> = {
  sifiraBolme: "cpp.c03-aritmetik",
  diziSiniri: "cpp.c06-diziler",
  tamsayiTasmasi: "cpp.c02-veri-turleri",
  gecersizKaydirma: "cpp.c23-tanimsiz-davranis",
  bosIsaretci: "cpp.c09-pointer-mantigi",
  gecersizIsaretci: "cpp.c10-bellek-hatalari",
  eksikReturn: "cpp.c07-parametre-donus",
  gecersizDonusum: "cpp.c03-tur-donusumleri",
  gecersizDeger: "cpp.c02-degiskenler",
  gecersizCagri: "cpp.c09-pointer-mantigi",
  tanimsizDavranis: "cpp.c23-tanimsiz-davranis",
  yiginTasmasi: "cpp.c07-ozyineleme",
  bellekSiniri: "cpp.c10-dinamik-bellek",
  yakalanmayanIstisna: "cpp.c15-istisnalar",
  durduruldu: "cpp.c08-assert-ve-test",
};

const DONGU_KURALI = cev(
  "Döngü, koşulu yanlış olunca biter. Gövdede koşulu değiştiren bir satır bulunmalıdır.",
);

export function calismaYardimi(
  c: CalismaSonucu,
  kaynak: string,
  girdi: string,
): CalismaYardimi | null {
  if (c.tuzak || c.durum === "iptal") return null;
  const dongu = ["zamanAsimi", "cpuSiniri", "ciktiSiniri"].includes(c.durum);
  if (dongu) {
    const d = bitmeyenDongu(kaynak);
    const cikti = c.durum === "ciktiSiniri";
    return {
      baslik: cikti
        ? cev("Program çok fazla yazı yazdığı için durduruldu")
        : cev("Program ayrılan sürede bitmedi"),
      oneri: !d
        ? cikti
          ? cev(
              "Bitmeyen bir döngünün içinde yazdırma olabilir. Döngü koşulunun ne zaman yanlış olacağını denetle.",
            )
          : cev(
              "Bitmeyen bir döngü olabilir. Program girdi bekliyorsa ve yazmadıysan süre yine dolar.",
            )
        : d.neden === "hepDogru"
          ? cev(
              "{0}. satırdaki döngünün koşulu hep doğru ve içinde break ya da return görünmüyor. Çıkış koşulu eklemen gerekiyor olabilir.",
              d.satir,
            )
          : d.neden === "bosGovde"
            ? cev(
                "{0}. satırda parantezden hemen sonra ; var. Döngü bu yüzden hiçbir iş yapmadan dönüyor olabilir; ; işaretini sil.",
                d.satir,
              )
            : cev(
                "{0}. satırdaki döngünün koşulundaki değerler gövdede değişmiyor olabilir. Sayacı artıran ya da azaltan satırı denetle.",
                d.satir,
              ),
      hatirla: DONGU_KURALI,
      satir: d?.satir ?? null,
      ders: "cpp.c05-while-dowhile",
    };
  }
  if (c.durum === "bellekSiniri")
    return {
      baslik: cev("Program çok fazla bellek istedi"),
      oneri: cev(
        "Döngü içinde büyüyen bir vector ya da string olabilir. Döngünün kaç kez döndüğünü denetle.",
      ),
      hatirla: cev(
        "Eklenen her eleman bellekte yer tutar; döngü bitmezse bellek de bitmez.",
      ),
      satir: bitmeyenDongu(kaynak)?.satir ?? null,
      ders: "cpp.c16-vector",
    };
  if (c.durum !== "bitti") return null;
  const g = girdiUyusmazligi(kaynak, girdi);
  if (!g) return null;
  const kesirli = /^[-+]?\d+[.,]\d*$/.test(g.yazilan);
  return {
    baslik: cev("Yazdığın değer okunamamış olabilir"),
    oneri: kesirli
      ? cev(
          "Program {0} için {1} türünde bir sayı okuyor, sen {2} yazdın. {3}",
          g.ad,
          g.tur,
          g.yazilan,
          g.yazilan.includes(",")
            ? cev(
                "C++ ondalıklı sayıda virgül değil nokta bekler; sayı virgülde kesilir.",
              )
            : cev(
                "int kesir tutamaz; okuma noktada durur ve kalan yazı sonraki okumaya kalır.",
              ),
        )
      : cev(
          "Program {0} için sayı bekliyordu, sen “{1}” yazdın. Okuma başarısız olunca {2} 0 olur ve sonraki okumalar da çalışmaz.",
          g.ad,
          g.yazilan.slice(0, 20),
          g.ad,
        ),
    hatirla: `Okumayı denetle: if (std::cin >> ${g.ad}) { … } else { … }`,
    satir: g.satir,
    ders: "cpp.c02-cin",
  };
}
