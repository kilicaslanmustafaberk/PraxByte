/** C satırlarının kısa açıklamaları (0.9.7). Tanınmayan satır için açıklama uydurulmaz. */
import type { Kural } from "./satir.ts";

const TUR =
  "(?:const\\s+)?(?:unsigned\\s+|signed\\s+)?(?:int|long long|long|short|char|float|double|size_t|bool|u?int\\d+_t)";
const r = (s: string) => new RegExp(s);

export const C: Kural[] = [
  [
    /^#\s*include\s*[<"]([\w./]+)[>"]/,
    (m) =>
      `${m[1]} başlığını ekler; içindeki fonksiyonların nasıl çağrılacağı derleyiciye bildirilir.`,
    "c.k00-c-nedir",
  ],
  [
    /^#\s*define\s+(\w+)\s+(.+)$/,
    (m) =>
      `Önişlemci, derlemeden önce koddaki her ${m[1]} sözcüğünün yerine ${m[2]} yazar.`,
    "c.k09-onislemci",
  ],
  [
    /^#\s*(if|ifdef|ifndef|elif|else|endif)\b/,
    () =>
      "Koşullu derleme satırıdır: aradaki bölümün derlenip derlenmeyeceğini belirler.",
    "c.k09-onislemci",
  ],
  [
    /^int\s+main\s*\(/,
    () => "Programın başlangıç fonksiyonudur; çalışma buradan başlar.",
    "c.k01-ilk-program",
  ],
  [
    /^return\s+0\s*;/,
    () => "main içindeyse programın başarıyla bittiğini bildirir.",
    "c.k01-ilk-program",
  ],
  [
    /^return\b\s*(.*);/,
    (m) =>
      m[1]
        ? `Fonksiyonu bitirir ve ${m[1]} değerini çağrıldığı yere verir.`
        : "Fonksiyonu burada bitirir.",
    "c.k04-fonksiyonlar",
  ],
  [
    /^scanf\s*\(\s*"([^"]*)"/,
    (m) =>
      `Klavyeden ${m[1]} biçiminde değer okur ve & ile adresi verilen değişkene yazar. Dönüş değeri kaç alan okunduğunu söyler.`,
    "c.k02-scanf",
  ],
  [
    /^printf\s*\(\s*"([^"]*)"\s*\)/,
    () => "Çift tırnak içindeki metni ekrana yazar; \\n alt satıra geçirir.",
    "c.k01-ilk-program",
  ],
  [
    /^printf\s*\(\s*"([^"]*)"\s*,/,
    () =>
      "Metni ekrana yazar; % ile başlayan yerlere virgülden sonraki değerler sırayla konur.",
    "c.k01-bicim-belirtecleri",
  ],
  [
    /^else\s+if\s*\((.+)\)/,
    (m) => `Önceki koşullar sağlanmadıysa ${m[1]} koşuluna bakar.`,
    "c.k03-if",
  ],
  [
    /^if\s*\((.+)\)/,
    (m) => `${m[1]} koşulu doğruysa, yani 0 değilse, altındaki bölüm çalışır.`,
    "c.k03-if",
  ],
  [
    /^(\}\s*)?else\b/,
    () => "Koşul sağlanmadığında çalışacak bölümü başlatır.",
    "c.k03-if",
  ],
  [
    /^for\s*\((.*);(.*);(.*)\)/,
    (m) =>
      `Döngüdür: önce ${m[1]?.trim() || "(boş)"} çalışır, ${m[2]?.trim() || "koşul yok"} doğru oldukça tekrarlanır, her turun sonunda ${m[3]?.trim() || "(boş)"} yapılır.`,
    "c.k03-for",
  ],
  [
    /^(?:\}\s*)?while\s*\((.+)\)/,
    (m) => `${m[1]} doğru olduğu sürece döngüyü sürdürür.`,
    "c.k03-while",
  ],
  [
    /^switch\s*\((.+)\)/,
    (m) => `${m[1]} değerine göre uygun case bölümüne atlar.`,
    "c.k03-switch",
  ],
  [
    /^break\s*;/,
    () => "En yakın döngüden ya da switch bölümünden çıkar.",
    "c.k03-switch",
  ],
  [
    /^free\s*\((.+)\)/,
    (m) =>
      `${m[1]} ile gösterilen bellek geri verilir; bundan sonra o adres kullanılmamalıdır.`,
    "c.k08-malloc-ve-free",
  ],
  [
    /(\w+)\s*=\s*(?:malloc|calloc)\s*\(/,
    (m) =>
      `Çalışma sırasında bellek ister ve başlangıç adresini ${m[1]} içinde tutar. Yer bulunamazsa sonuç NULL olur; denetlenmelidir.`,
    "c.k08-malloc-ve-free",
  ],
  [
    /(\w+)\s*=\s*fopen\s*\(/,
    (m) =>
      `Dosyayı açar; açılamazsa ${m[1]} NULL olur. İşi bitince fclose ile kapatılmalıdır.`,
    "c.k09-dosya",
  ],
  [
    /^struct\s+(\w+)\s*\{/,
    (m) =>
      `${m[1]} adında, birkaç alanı bir arada tutan yeni bir kayıt türü tanımlar.`,
    "c.k07-struct",
  ],
  [
    r(`^char\\s+(\\w+)\\[(\\d*)\\]\\s*=\\s*"([^"]*)"`),
    (m) =>
      `${m[1]} adlı karakter dizisini "${m[3]}" metniyle doldurur; sonuna metnin bittiğini gösteren sıfır eklenir.`,
    "c.k05-metinler",
  ],
  [
    r(`^${TUR}\\s+(\\w+)\\[(\\w+)\\]`),
    (m) =>
      `${m[1]} adında ${m[2]} elemanlı bir dizi oluşturur; indisler 0’dan başlar ve ${/^\d+$/.test(m[2] ?? "") ? Number(m[2]) - 1 : `${m[2]} - 1`} ile biter.`,
    "c.k05-diziler",
  ],
  [
    r(`^${TUR}\\s*\\*\\s*(\\w+)\\s*=\\s*&(\\w+)`),
    (m) => `${m[1]} işaretçisi ${m[2]} değişkeninin adresini tutar.`,
    "c.k06-adres-ve-isaretci",
  ],
  [
    /^\*(\w+)\s*=\s*(.+);/,
    (m) => `${m[1]} işaretçisinin gösterdiği yere ${m[2]} değerini yazar.`,
    "c.k06-adres-ve-isaretci",
  ],
  [
    r(
      `^(?:static\\s+)?(?:void|${TUR})\\s*\\*?\\s*(\\w+)\\s*\\([^=]*\\)\\s*\\{?$`,
    ),
    (m) =>
      `${m[1]} adlı fonksiyonun başlığıdır; ayraç içinde parametreleri yazar.`,
    "c.k04-fonksiyonlar",
  ],
  [
    r(`^(${TUR})\\s+(\\w+)\\s*=\\s*(.+);`),
    (m) =>
      `${m[1]} türünde ${m[2]} değişkenini oluşturur ve ${m[3]} değerini verir.`,
    "c.k02-degiskenler",
  ],
  [
    r(`^(${TUR})\\s+(\\w+)\\s*;`),
    (m) =>
      `${m[1]} türünde ${m[2]} değişkenini oluşturur. İlk değer verilmediği için içeriği belirsizdir.`,
    "c.k02-degiskenler",
  ],
  [
    /^(\w+)\s*(\+\+|--)\s*;/,
    (m) => `${m[1]} değerini bir ${m[2] === "++" ? "artırır" : "azaltır"}.`,
    "c.k02-aritmetik",
  ],
  [
    /^(\w+)\s*([+\-*/%])=\s*(.+);/,
    (m) => `${m[1]} değerini ${m[1]} ${m[2]} ${m[3]} sonucuyla değiştirir.`,
    "c.k02-aritmetik",
  ],
  [
    /^(\w+(?:\[[^\]]+\])?)\s*=\s*([^=].*);/,
    (m) => `${m[1]} içine ${m[2]} değerini koyar; eski değer silinir.`,
    "c.k02-degiskenler",
  ],
];
