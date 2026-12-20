// Yalnız tanınan Clang iletilerine açıklama ekle. Ham metni değiştirme.
const kurallar: [RegExp, string][] = [
  [
    /^use of undeclared identifier '/,
    "Bu ad burada tanımlı değil. Yazımı, büyük ve küçük harfleri ve bildirimin kullanımdan önce aynı kapsamda olduğunu kontrol et.",
  ],
  [
    /^expected ';'(?: |$)/,
    "Noktalı virgül bekleniyor. Önceki ifadenin sonunu da kontrol et.",
  ],
  [
    /^expected '[()]'/,
    "Yuvarlak parantez eksik. Fonksiyon çağrısındaki veya koşuldaki parantezleri eşleştir.",
  ],
  [
    /^expected '[{}]'/,
    "Süslü parantez eksik. Açılan kod bloğunun başlangıcını ve sonunu kontrol et.",
  ],
  [
    /^(?:cannot initialize (?:a |an )?(?:variable|parameter|return object).* with |incompatible (?:pointer |integer )?types|assigning to .* from incompatible type|no viable conversion from )/,
    "Değerin türü beklenen türle uyuşmuyor. Bildirimi ve verdiğin değerin türünü karşılaştır.",
  ],
  [
    /^'[^']+' file not found/,
    "Başlık dosyası bulunamadı. #include satırındaki dosya adını ve kullanılan kitaplığı kontrol et.",
  ],
  [
    /^(?:no matching function for call to |too (?:many|few) arguments to function)/,
    "Bu çağrıya uygun fonksiyon bulunamadı. Argümanların sayısını, sırasını ve türlerini karşılaştır.",
  ],
  [
    /^(?:non-void function does not return|non-void function .*should return a value|control reaches end of non-void function|non-void function .*does not return)/,
    "Bu fonksiyon bir değer döndürmeli. Her olası çıkış yolunu ve return ifadesini kontrol et.",
  ],
  [
    /^redefinition of /,
    "Aynı ad yeniden tanımlanmış. Önceki tanımı bul ve ikinci tanıma gerek olup olmadığını kontrol et.",
  ],
];
export function aciklama(metin: string) {
  return kurallar.find(([kalip]) => kalip.test(metin))?.[1];
}
