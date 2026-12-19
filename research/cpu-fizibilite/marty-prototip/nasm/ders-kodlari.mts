// 0.6C.14C: mevcut 8086 derslerindeki Assembly örneklerini (bölüm, demo, alıştırma üreteçleri)
// değiştirmeden okur ve yazar. Yalnız uyumluluk denetimi içindir. Çıkarma ornekler.mts içinde.
// Kullanım (prototip klasöründe): node nasm/ders-kodlari.mts > ext/ders-kodlari.txt
// Biçim: "### ders | kaynak" başlığı, ardından kod satırları; kayıtlar boş "###" ile biter.
import { ornekler } from "./ornekler.mts";

for await (const o of ornekler()) {
  if (o.hata) {
    process.stderr.write(`${o.ders} ${o.kaynak}: ${o.hata}\n`);
    continue;
  }
  // Yazma alıştırmalarında 0.6C.14C yalnız çözüm ve özel test kodunu bir kez yazıyordu.
  if (o.kaynak.includes("çözüm/test")) continue;
  process.stdout.write(`### ${o.ders} | ${o.kaynak.replace(/ test\d+$/, " test")}\n${o.kod!.join("\n")}\n###\n`);
}
