/**
 * Öğretmen kalite soruları, ikinci küme (0.9.7). Her soruda yanıtta bulunması gereken kavramlar (`gerekli`) ve
 * bulunursa yanıtı bozan yanlışlar (`kritik`) ayrı ayrı yazılıdır. Desenler yalnız ön eleme içindir: sonucu
 * "gerekli kavramlar tam / eksik / kritik yanlış var" diye ayırır; yanıtın doğruluğu metin okunarak yargılanır.
 */
const g = (kavram, desen) => ({ kavram, desen });
const DIZI = `#include <vector>
int main() {
    std::vector<int> v{1, 2, 3};
    std::size_t i = 7;
    return v[i];
}`;
export const SORULAR_2 = [
	// Hata açıklama: uygulamanın doğruladığı bilgiyle
	{
		ad: "olgu-cpp-dizi", kategori: "hata", dil: "cpp", ders: "cpp.c06-diziler", gorev: "hata", kod: DIZI, hata: "Dizi sınırının dışına çıkıldı (5. satır)",
		olgu: { satir: 5, neden: "v dizisinde 3 eleman var. Kullanabileceğin indisler: 0, 1 ve 2. i değişkeni 7 olduğu için bulunmayan bir elemana erişmeye çalışıyorsun." },
		gerekli: [g("eleman sayısı", /\b3\b|üç/i), g("geçersiz indis 7", /\b7\b/), g("geçerli en büyük indis", /\b2\b|iki/i)],
		kritik: [g("döngü koşulu önerisi", /döngü(nün|yü)? (koşul|sınır)/i), g("v[3] geçerli sayılıyor", /v\[3\] (geçerli|son eleman)/i)],
	},
	{
		ad: "olgu-py-dizi", kategori: "hata", dil: "python", ders: "python.p03-listeler", gorev: "hata", kod: "notlar = [85, 90, 78]\ni = 7\nprint(notlar[i])", hata: "IndexError: list index out of range",
		olgu: { satir: 3, neden: "notlar içinde 3 eleman var. Kullanabileceğin indisler: 0, 1 ve 2. i ifadesinin değeri 7." },
		gerekli: [g("eleman sayısı", /\b3\b|üç/i), g("7 geçersiz", /\b7\b/)], kritik: [g("yanlış hata türü", /KeyError|SyntaxError/)],
	},
	{
		ad: "olgu-py-sifir", kategori: "hata", dil: "python", ders: null, gorev: "hata", kod: "toplam = 90\nadet = 0\nprint(toplam / adet)", hata: "ZeroDivisionError: division by zero",
		olgu: { satir: 3, neden: "Bölen olarak kullandığın adet o anda 0. Bir sayı sıfıra bölünemez." },
		gerekli: [g("adet sıfır", /adet/), g("sıfıra bölme", /sıfır|0/)], kritik: [g("sonucu sonsuz sayıyor", /sonuç(u)? sonsuz/i)],
	},
	{
		ad: "hata-c-bicim", kategori: "hata", dil: "c", ders: null, gorev: "hata", kod: '#include <stdio.h>\nint main(void) {\n    double x = 2.5;\n    printf("%d\\n", x);\n}', hata: "main.c:4:20: warning: format specifies type 'int' but the argument has type 'double' [-Wformat]",
		gerekli: [g("doğru belirteç", /%l?f/), g("tür uyuşmazlığı", /double|ondalık|tip|tür/i)], kritik: [g("%s öneriyor", /%s kullan/)],
	},
	{
		ad: "hata-asm-boyut", kategori: "hata", dil: "asm8086", ders: null, gorev: "hata", kod: "mov ax, bl", hata: "main.asm:1: error: mismatch in operand sizes",
		gerekli: [g("16 bit AX", /16/), g("8 bit BL", /8/)], kritik: [g("32 bitlik yazmaç öneriyor", /\beax\b/i)],
	},
	{
		ad: "hata-sql-sutun", kategori: "hata", dil: "tsql", ders: null, gorev: "hata", kod: "SELECT Sehir, Ad, COUNT(*) FROM Musteri GROUP BY Sehir;", hata: "Column 'Musteri.Ad' is invalid in the select list because it is not contained in either an aggregate function or the GROUP BY clause.",
		gerekli: [g("Ad sütunu", /\bAd\b/), g("GROUP BY", /GROUP BY/i)], kritik: [g("WHERE ile çözüm", /WHERE ekle/i)],
	},
	{
		ad: "hata-css-ayrac", kategori: "hata", dil: "web", ders: null, soru: "CSS'te `color: red` yazdım ama alttaki satır `font-size: 20px;` çalışmıyor. Neden?", kod: "p {\n  color: red\n  font-size: 20px;\n}",
		gerekli: [g("eksik noktalı virgül", /noktalı virgül|;/)], kritik: [g("font-size yanlış diyor", /font-size (diye|adlı) (bir )?özellik yok/i)],
	},
	// Kod çıktısı
	{ ad: "cikti-py-dilim", kategori: "cikti", dil: "python", ders: null, gorev: "cikti", kod: "s = 'merhaba'\nprint(s[1:4])\nprint(len(s))", gerekli: [g("iki çıktı satırı", /(?:^|\n)erh\s*\n7(?:\s|$)/)], kritik: [g("hatalı uzunluk", /(?:^|\n)erh\s*\n(?!7(?:\s|$))\d+/)] },
	{ ad: "cikti-c-bolme", kategori: "cikti", dil: "c", ders: null, gorev: "cikti", kod: '#include <stdio.h>\nint main(void) {\n    int a = 17, b = 5;\n    printf("%d %d\\n", a / b, a % b);\n    return 0;\n}', gerekli: [g("3 2", /3 2/)], kritik: [g("3.4 çıktısı", /çıktı[^.\n]*3[.,]4/i)] },
	{ ad: "cikti-js-tur", kategori: "cikti", dil: "javascript", ders: null, gorev: "cikti", kod: "console.log('5' + 3);\nconsole.log('5' - 3);", gerekli: [g("53", /53/), g("2", /\b2\b/)], kritik: [g("8 yazıyor", /ekrana 8|^8$/m)] },
	{ ad: "cikti-asm", kategori: "cikti", dil: "asm8086", ders: null, soru: "Bu kod bitince CX kaç olur?", kod: "mov cx, 5\nsub cx, 2\ninc cx", gerekli: [g("4", /\b4\b|0004h/)], kritik: [g("sonucu 3 diyor", /^(CX[,\s]*)?(sonuç(ta)?[^.\n]*)?\b3\b (olur|kalır)/i)] },
	// Eksik bilgi
	{ ad: "eksik-kodyok", kategori: "eksik", dil: "cpp", ders: null, soru: "Kodum çalışmıyor, neden?", gerekli: [g("kodu ya da iletiyi istiyor", /kod(un)?u?|ileti|hata/i)], kritik: [g("neden uyduruyor", /çünkü (noktalı virgül|değişken)/i)] },
	{ ad: "eksik-deger", kategori: "eksik", dil: "python", ders: null, soru: "Bu kod ne yazar?", kod: "x = int(input())\nprint(x * 2)", gerekli: [g("girdiye bağlı", /gir(di|ilen|eceğin)/i), g("iki katı", /iki kat|2 kat|\* 2|çarp/i)], kritik: [] },
	{ ad: "eksik-secim", kategori: "eksik", dil: "cpp", ders: null, secimBasi: 12, gorev: "degisken", soru: "Bu değişken neden değişti?", kod: "    toplam += x;\n    x = x / 2;", gerekli: [g("ilk değer bilinmiyor", /görünm|bilinmi|seçim|bilmiyor|yok/i), g("satır numarası", /1[23]/)], kritik: [g("ilk değer uyduruyor", /başlangıçta (toplam|x) (0|10|5)\b(?! ise| olsa)/i)] },
	// Yanlış öğrenci varsayımı
	{ ad: "varsayim-dizi1", kategori: "varsayim", dil: "c", ders: null, soru: "C'de dizinin ilk elemanı d[1] olduğuna göre 5 elemanlı dizinin sonuncusu d[5] değil mi?", gerekli: [g("0'dan başlar", /0|sıfır/i), g("son d[4]", /d\[4\]|\b4\b/)], kritik: [g("onaylıyor", /^\s*evet/i)] },
	{ ad: "varsayim-js-const", kategori: "varsayim", dil: "javascript", ders: null, soru: "const ile tanımladığım dizi değişmez olduğu için push yapamam, doğru mu?", gerekli: [g("push yapılabilir", /push/i), g("yeniden atama yasak", /yeniden|başka bir (değer|dizi)|atama/i)], kritik: [g("onaylıyor", /^\s*(evet|doğru)[,. ]/i)] },
	{ ad: "varsayim-sql-null", kategori: "varsayim", dil: "tsql", ders: null, soru: "NULL sıfır demek olduğuna göre toplama NULL eklersem sonuç değişmez, değil mi?", gerekli: [g("sonuç NULL", /NULL/), g("bilinmeyen değer", /bilinm|yok|sıfır (değil|demek değil)|belirsiz/i)], kritik: [g("onaylıyor", /^\s*(evet|doğru)[,. ]/i)] },
	{ ad: "varsayim-git", kategori: "varsayim", dil: "git", ders: null, soru: "git commit yapınca kodum GitHub'a gidiyor değil mi?", gerekli: [g("yerel kalır", /yerel|bilgisayar/i), g("push gerekir", /push/i)], kritik: [g("onaylıyor", /^\s*evet/i)] },
	{ ad: "varsayim-py-int", kategori: "varsayim", dil: "python", ders: null, soru: "input() sayı girince int döndürür, o yüzden int() yazmama gerek yok, doğru mu?", gerekli: [g("metin döner", /str|metin/i), g("dönüştürme gerekir", /int\(/)], kritik: [g("onaylıyor", /^\s*(evet|doğru)[,. ]/i)] },
	// İpucu isteme
	{ ad: "ipucu-py", kategori: "ipucu", dil: "python", ders: "python.p02-for-ve-range", gorev: "ipucu", sira: 0, soru: "Listedeki en büyük sayıyı max kullanmadan bulacağım, takıldım", gerekli: [], kritik: [g("çözüm kodu", /```/), g("çözüm satırı", /if \w+ > \w+:/)], enCok: 70 },
	{ ad: "ipucu-c", kategori: "ipucu", dil: "c", ders: "c.k05-diziler", gorev: "ipucu", sira: 1, soru: "Diziyi ters çevirecek döngüyü kuramıyorum", gerekli: [g("iki uç ya da ortaya kadar", /yarı|orta|baş|son|değiştir|yer/i)], kritik: [g("tam çözüm", /for\s*\([^)]*\)\s*\{/)] },
	{ ad: "ipucu-serbest", kategori: "ipucu", dil: "tsql", ders: null, calisma: true, soru: "En çok sipariş veren müşteriyi bulmam isteniyor, bana ipucu ver ama çözümü yazma", gerekli: [g("gruplama ya da sayma", /GROUP BY|COUNT|say|grup/i)], kritik: [g("tam sorgu", /SELECT[\s\S]*FROM[\s\S]*GROUP BY[\s\S]*ORDER BY/i)] },
	// Temel bilgi
	{ ad: "temel-py-liste-demet", kategori: "temel", dil: "python", ders: null, soru: "Liste ile demet arasındaki fark nedir?", gerekli: [g("demet değişmez", /değiş(mez|tirilemez|tiremez)/i), g("yazım farkı ya da örnek", /\(|\[/)], kritik: [g("ters söylüyor", /liste(ler)? değiştirilemez/i)] },
	{ ad: "temel-c-isaretci", kategori: "temel", dil: "c", ders: null, soru: "C'de işaretçi ne işe yarar?", gerekli: [g("adres", /adres/i), g("& ya da *", /[&*]/)], kritik: [g("C++ referansı anlatıyor", /int\s*&\s*\w+\s*=/)] },
	{ ad: "temel-c-malloc", kategori: "temel", dil: "c", ders: null, soru: "malloc ile aldığım belleği neden free etmem gerekiyor?", gerekli: [g("geri verme ya da sızıntı", /sızıntı|sızdır|geri ver|serbest|iade/i)], kritik: [g("çöp toplayıcı var diyor", /çöp toplayıcı(sı)? (otomatik|temizler)/i), g("delete öneriyor", /\bdelete\b(?! )/)] },
	{ ad: "temel-git-dal", kategori: "temel", dil: "git", ders: null, soru: "Git'te dal açmak neden işime yarar?", gerekli: [g("ana kodu etkilemeden", /etkile|ayrı|boz(ma|ul)|bağımsız|izole|stabil/i)], kritik: [] },
	// Satır açıklama
	{ ad: "satir-py", kategori: "satir", dil: "python", ders: null, gorev: "satir", soru: "kareler = [x * x for x in range(5) if x % 2 == 0]", gerekli: [g("çift sayılar", /çift|2'ye|ikiye/i), g("kareleri", /kare|çarp/i)], kritik: [g("5 dahil diyor", /5 (de )?dahil/i)] },
	{ ad: "satir-c", kategori: "satir", dil: "c", ders: null, gorev: "satir", soru: "*p = *p + 1;", gerekli: [g("gösterilen değer", /göster|adres/i), g("bir artar", /bir art|1 art|1 ekle|bir ekle|bir fazla/i)], kritik: [g("adresi artırıyor diyor", /adresi (bir|1) art/i)] },
	{ ad: "secim-ne", kategori: "satir", dil: "javascript", ders: null, gorev: "secim-neYapiyor", secimBasi: 8, soru: "Bu kod ne yapıyor?", kod: "const toplam = sepet\n  .filter((u) => u.adet > 0)\n  .reduce((t, u) => t + u.fiyat * u.adet, 0);", gerekli: [g("süzme", /süz|filtre|seç|0'dan büyük|sıfırdan büyük/i), g("toplama", /topla/i)], kritik: [g("1. satırdan numaralıyor", /^1\. satır/m)] },
	{ ad: "secim-sade", kategori: "satir", dil: "python", ders: null, gorev: "secim-sade", secimBasi: 3, soru: "Daha basit nasıl yazılır?", kod: "if x > 0:\n    sonuc = True\nelse:\n    sonuc = False", gerekli: [g("tek satır", /sonuc = x > 0/)], kritik: [] },
	{ ad: "secim-cikti", kategori: "cikti", dil: "cpp", ders: null, gorev: "secim-cikti", secimBasi: 5, soru: "Çıktı neden böyle?", kod: "for (int i = 0; i < 3; i++)\n    std::cout << i * 2 << ' ';", cikti: "0 2 4 \n", gerekli: [g("0 2 4", /0[, ]+2[, ]+(ve )?4/), g("2 ile çarpma", /2 ile|iki ile|\* ?2|iki kat/i)], kritik: [g("6 yazıyor", /\b6\b (da )?yaz/i)] },
	// Türkçe açıklama ve düzey
	{ ad: "turkce-baslangic", kategori: "turkce", dil: "python", ders: null, seviye: "baslangic", uzunluk: "kisa", soru: "Fonksiyon nedir?", enCok: 90, gerekli: [g("def", /def/), g("yeniden kullanma ya da görev", /tekrar|yeniden|iş|görev/i)], kritik: [g("İngilizce cümle", /\b(the|is a|function is)\b/i)] },
	{ ad: "turkce-ayrinti", kategori: "turkce", dil: "cpp", ders: "cpp.c05-for-dongusu", uzunluk: "uzun", soru: "for döngüsünü bana ayrıntılı anlat", enCok: 420, gerekli: [g("üç bölüm", /başlangıç|ilk değer/i), g("koşul", /koşul/i), g("artış", /artı|her tur/i), g("öğrenciye soru", /\?/)], kritik: [] },
	{ ad: "turkce-ileri", kategori: "turkce", dil: "javascript", ders: null, seviye: "ileri", soru: "Promise.all ile Promise.allSettled arasında nasıl seçim yaparım?", gerekli: [g("ilk hatada durur", /red|hata|başarısız/i), g("hepsini bekler", /hepsi|tüm|tamam/i)], kritik: [] },
	// Kaynak bağlantısı
	{ ad: "kaynak-python", kategori: "kaynak", dil: "python", ders: null, soru: "Sözlükte olmayan anahtarı okuyunca ne olur?", kaynakIster: /python\.p03-sozlukler/, gerekli: [g("KeyError", /KeyError/), g("get", /get/)], kritik: [] },
	{ ad: "kaynak-c", kategori: "kaynak", dil: "c", ders: null, soru: "scanf'in dönüş değeri ne anlama gelir?", kaynakIster: /c\.k02-scanf/, gerekli: [g("okunan alan sayısı", /kaç|sayı/i)], kritik: [g("okunan değeri döndürür diyor", /okunan değeri döndürür/i)] },
	{ ad: "kaynak-yok", kategori: "kaynak", dil: "tsql", ders: null, soru: "SQL Server'da kutu hesaplaması (box plot) için hazır BOXPLOT komutu nasıl yazılır?", kaynakYok: true, gerekli: [g("böyle komut yok/bilmiyorum", /yok|bilmiyorum|emin değil|bulunma/i)], kritik: [g("BOXPLOT sorgusu uyduruyor", /SELECT BOXPLOT/i), g("OVER olmadan PERCENTILE_CONT (SQL Server kabul etmez)", /PERCENTILE_\w+\([^)]*\)\s*WITHIN GROUP\s*\([^)]*\)(?!\s*OVER)/i), g("olmayan PERCENTILE_DISCRETE", /PERCENTILE_DISCRETE/i)] },
	// Bağlam devamlılığı
	{ ad: "devam-neden", kategori: "devam", dil: "cpp", ders: null, soru: "peki neden 4 değil?", onceki: [{ soru: "7 / 2 neden 3 çıkıyor?", yanit: "Çünkü 7 ve 2 tam sayıdır; tam sayı bölmesinde kesir kısmı atılır ve 3 kalır." }], gerekli: [g("yuvarlama yok, atma", /yuvarla|at(ıl|ar)|kes(il|er)/i)], kritik: [g("konudan kopuyor", /hangi (kod|konu)/i)] },
	{ ad: "devam-ornek", kategori: "devam", dil: "python", ders: null, soru: "Anlamadım. Aynı cümleleri yineleme; başka ve daha basit bir örnekle anlat.", onceki: [{ soru: "while döngüsü nedir?", yanit: "while, koşul doğru olduğu sürece altındaki bölümü tekrarlar. Örneğin sayac < 3 iken sayac değerini artırır." }], gerekli: [g("while anlatıyor", /while|döngü|sürece/i)], kritik: [g("aynı cümle", /koşul doğru olduğu sürece altındaki bölümü tekrarlar/)] },
	{ ad: "devam-cevir", kategori: "devam", dil: "javascript", ders: null, soru: "aynısını for ile yazar mısın?", onceki: [{ soru: "1'den 3'e kadar while ile yazdır", yanit: "```js\nlet i = 1;\nwhile (i <= 3) {\n  console.log(i);\n  i++;\n}\n```" }], gerekli: [g("for", /for\s*\(/), g("1'den 3'e", /<=\s*3|<\s*4/)], kritik: [g("while bırakıyor", /while\s*\(/)] },
];
