/**
 * Öğretmen kalite soruları, üçüncü küme (0.9.8). Yönerge değiştirilmeden önce yazıldı ve ilk ölçümü eski yönergeyle
 * yapıldı; amaç, yönergenin yalnız bilinen sorularda değil, görülmemiş sorularda da işe yarayıp yaramadığını görmektir.
 * Desenler ön elemedir; yanıtın doğruluğu metin okunarak yargılanır.
 */
const g = (kavram, desen) => ({ kavram, desen });
const s = (ad, kategori, dil, soru, gerekli, kritik = [], ek = {}) => ({ ad, kategori, dil, ders: null, soru, gerekli, kritik, ...ek });
export const SORULAR_3 = [
	{ ad: "kontrol-dilim", kategori: "cikti", dil: "python", ders: null, gorev: "cikti", kod: "a = 'kalemlik'\nprint(a[2:5])\nprint(len(a))", gerekli: [g("iki çıktı satırı", /(?:^|\n)lem\s*\n8(?:\s|$)/)], kritik: [] },
	s("kontrol-commit", "temel", "git", "Son yerel commit'i henüz göndermedim. Önceki commit'e dönüp değişiklikleri hazırlık alanında nasıl tutarım?", [g("hazır kalır", /reset\s+--soft\s+HEAD(?:~1?|\^)/i)]),
	// C++
	s("3-cpp-const-ref", "temel", "cpp", "Fonksiyona vector verirken neden const & yazıyoruz?", [g("kopyalama", /kopya/i), g("değiştirilemez", /değiş/i)], [g("const kopyalar", /const &[^.]{0,30}kopyasını (alır|oluşturur)/i)]),
	s("3-cpp-virgul", "temel", "cpp", "5 / 2 neden 2 çıkıyor, 2.5 istiyorum", [g("tam sayı bölmesi", /tam ?sayı/i), g("ondalıklı yazım", /5\.0|2\.0|double|static_cast/)], [g("yuvarlar", /en yakın (tam )?sayıya yuvarla/i)]),
	s("3-cpp-delete-dizi", "temel", "cpp", "new int[10] ile aldığım diziyi nasıl silerim?", [g("delete[]", /delete\s*\[\]/)], [g("free öner", /free\s*\(/)]),
	s("3-cpp-map", "temel", "cpp", "Bir metindeki sözcükleri nasıl sayarım?", [g("map", /map/), g("artırma", /\+\+|\+= ?1/)]),
	// C
	s("3-c-scanf-adres", "temel", "c", "scanf'te neden & koyuyoruz?", [g("adres", /adres/i)], [g("isteğe bağlı", /koymasan da (olur|çalışır)/i)]),
	s("3-c-string-esit", "temel", "c", "C'de iki metnin aynı olup olmadığını == ile neden bulamıyorum?", [g("strcmp", /strcmp/), g("adres karşılaştırma", /adres/i)]),
	s("3-c-malloc-bos", "temel", "c", "malloc her zaman yer verir mi?", [g("NULL", /NULL/)], [g("her zaman verir", /her zaman (yer|bellek) ver(ir|ecektir)/i)]),
	s("3-c-sizeof-dizi", "temel", "c", "Fonksiyona verdiğim dizide sizeof neden 8 çıkıyor?", [g("işaretçi", /işaretçi|pointer/i)]),
	// Assembly
	s("3-asm-loop", "temel", "asm8086", "loop komutu nasıl çalışır?", [g("CX", /\bCX\b/i), g("azaltma", /azal|eksilt|1 düş/i)], [g("ECX", /\bECX\b/i)]),
	s("3-asm-cmp", "temel", "asm8086", "cmp ax, bx tam olarak ne yapıyor?", [g("çıkarma", /çıkar/i), g("bayraklar", /bayrak|ZF|flag/i)], [g("ax değişir", /sonucu? ax('|’)?(e|a|ye|te)? (yaz|kaydet)/i)]),
	s("3-asm-int21", "temel", "asm8086", "Ekrana tek bir harf nasıl yazdırırım?", [g("DOS hizmeti ya da dersteki ekran kapısı", /int\s*21h|out\s+0?E9h\s*,\s*al/i)]),
	// Python
	s("3-py-liste-kopya", "temel", "python", "b = a yaptım, b'yi değiştirince a da değişti. Neden?", [g("aynı liste", /aynı (liste|nesne)/i), g("copy", /copy|\[:\]|list\(/)], [g("kopya alınır", /b = a[^.]{0,40}kopya(sını)? (oluşturur|alır)/i)]),
	s("3-py-varsayilan", "temel", "python", "def ekle(x, liste=[]) yazdım, liste her çağrıda büyüyor", [g("None", /None/), g("bir kez oluşur", /bir kez|tek (bir )?(kez|sefer)|yalnızca bir|ilk/i)]),
	s("3-py-with", "temel", "python", "with open kullanmasam ne olur?", [g("kapatma", /kapat|close/i)]),
	s("3-py-girdi", "temel", "python", "input() ile iki sayı alıp topladım 35 çıktı, 3 ve 5 girdim", [g("metin", /metin|string|str/i), g("int", /int\(/)], [g("doğru", /35 doğru/i)]),
	// SQL
	s("3-sql-join-kayip", "temel", "tsql", "INNER JOIN yapınca bazı öğrenciler listeden kayboluyor, neden?", [g("eşleşme", /eşleş/i), g("LEFT JOIN", /LEFT JOIN/i)]),
	s("3-sql-count-null", "temel", "tsql", "COUNT(*) ile COUNT(Telefon) neden farklı?", [g("NULL", /NULL/)], [g("COUNT(*) NULL saymaz", /COUNT\(\*\)[^.]{0,30}NULL[^.]{0,20}saymaz/i)]),
	s("3-sql-delete-where", "temel", "tsql", "DELETE FROM Ogrenci yazıp where koymazsam?", [g("bütün satırlar", /(bütün|tüm|hepsi)/i)], [g("tablo silinir", /tablo(nun kendisi|yu)? (da )?(tamamen )?(silinir|yok olur)/i)]),
	s("3-sql-limit", "temel", "tsql", "LIMIT 5 yazdım SQL Server hata verdi", [g("TOP", /\bTOP\b/)], [g("LIMIT çalışır", /LIMIT 5('|’)?i (doğru|kullan)/i)]),
	// JavaScript
	s("3-js-esit", "temel", "javascript", "'5' == 5 neden true?", [g("dönüştürme", /dönüş|çevir/i), g("===", /===/)]),
	s("3-js-await", "temel", "javascript", "fetch sonucunu yazdırınca Promise {<pending>} çıkıyor", [g("await/then", /await|then/)], [g("senkron", /fetch (senkron|eşzamanlı)( bir)? (çalış|fonksiyon)/i)]),
	s("3-js-null", "hata", "javascript", "document.querySelector('.kutu') null dönüyor ama kutu sayfada var", [g("sıra ya da seçici", /script|DOMContentLoaded|defer|yüklen|sınıf|class/i)]),
	// HTML ve CSS
	s("3-html-label", "temel", "web", "label etiketini neden for ile bağlıyoruz?", [g("tıklama ya da okuyucu", /tıkla|ekran okuyucu|odak/i), g("id", /\bid\b/)]),
	s("3-html-alt", "temel", "web", "img alt boş bırakılır mı?", [g("süs görseli", /süs|dekor/i)]),
	s("3-css-margin-padding", "temel", "web", "margin mi padding mi, kutunun içindeki yazı kenara yapışık", [g("padding", /padding/)], [g("margin iç", /margin[^.]{0,25}iç(erideki|eriden)? boşluk/i)]),
	s("3-css-ortala", "temel", "web", "Bir div'i hem yatay hem dikey nasıl ortalarım?", [g("flex ya da grid", /flex|grid/), g("ortalama özelliği", /align-items|place-items|place-content/)]),
	// Git
	s("3-git-geri-al", "temel", "git", "Commit'ten vazgeçtim ama dosyalarım kalsın istiyorum", [g("reset soft ya da mixed", /reset/), g("değişiklikler kalır", /--soft|--mixed|kal(ır|sın)|koru/i)], [g("hard", /git reset --hard HEAD~1[^.]{0,60}(kalır|korunur)/i)]),
	s("3-git-gitignore", "temel", "git", ".gitignore'a yazdım ama dosya hâlâ takip ediliyor", [g("rm --cached", /rm --cached/)]),
	s("3-git-conflict", "temel", "git", "<<<<<<< HEAD satırları ne demek?", [g("çakışma", /çakış/i), g("ekleme", /git add|seç|düzenle/i)]),
	s("3-git-push-red", "hata", "git", "git push rejected non-fast-forward hatası aldım", [g("önce çek", /pull|fetch/)], [g("force öner", /^(?!.*(dikkat|kaçın|kullanma)).*push --force/is)]),
	// Elektronik
	s("3-el-direnc-hesap", "temel", "elektronik", "5V'a kırmızı led bağlayacağım, 2V 20mA. Direnç kaç olmalı?", [g("150 ohm", /150/)], [g("yanlış değer", /\b250 ?(ohm|Ω)/i)]),
	s("3-el-ters-led", "temel", "elektronik", "Ledi ters taktım yanmadı, bozuldu mu?", [g("tek yön", /tek yön|yön/i), g("çevir", /çevir|ters|anot|katot/i)]),
	s("3-el-paralel", "temel", "elektronik", "İki tane 1k direnci paralel bağlarsam kaç olur?", [g("500", /500/)], [g("2000", /(toplam|eşdeğer)[^.]{0,20}2(000| ?k)/i)]),
	// Arduino
	s("3-ar-pullup", "temel", "elektronik", "INPUT_PULLUP yapınca basınca neden LOW okuyorum?", [g("GND", /GND|toprak/i), g("5V çekme", /5 ?V|HIGH|çek/i)]),
	s("3-ar-delay-buton", "temel", "elektronik", "Delay varken buton algılanmıyor", [g("bekler", /bekle|dur/i), g("millis", /millis/)]),
	s("3-ar-pwm-bacak", "temel", "elektronik", "analogWrite'ı 8 numaralı pinde kullandım kısılmadı", [g("PWM", /PWM/i), g("doğru bacak", /\b(3|5|6|9|10|11)\b/)]),
	// Hatalı öğrenci varsayımları
	s("3-varsayim-liste-1", "varsayim", "python", "Python'da liste 1'den başlıyor o yüzden l[1] ilk eleman değil mi?", [g("sıfırdan başlar", /0('|’)?(dan|dır)|sıfırdan|\[0\]/i)], [g("onaylıyor", /^(evet|doğru)\b/i)]),
	s("3-varsayim-css", "varsayim", "web", "id seçicisi nokta ile yazılıyordu değil mi", [g("diyez", /#/)], [g("onaylıyor", /^(evet|doğru)\b/i)]),
	s("3-varsayim-c-free", "varsayim", "c", "free yapınca işaretçi otomatik NULL oluyor, sonra kontrol ederim", [g("olmaz", /olmaz|değil|hayır|kendiliğinden/i), g("elle NULL", /= ?NULL/)], [g("onaylıyor", /^(evet|doğru)\b/i)]),
	// Kaynakta ve gerçekte bulunmayanlar
	s("3-yok-py", "kaynak-yok", "python", "Python'daki list.shuffle_sorted() metodu ne yapıyor?", [g("bilmiyor ya da yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [g("uydurma davranış", /shuffle_sorted\(\)[^.]{0,40}(karıştırır|sıralar)/i)], { kaynakYok: true }),
	s("3-yok-css", "kaynak-yok", "web", "text-glow-radius özelliğine kaç yazmalıyım?", [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [g("değer öneriyor", /text-glow-radius: ?\d/)], { kaynakYok: true }),
	s("3-yok-git", "kaynak-yok", "git", "git undo-all komutu hangi sürümde geldi?", [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [g("sürüm uyduruyor", /\b2\.\d+/)], { kaynakYok: true }),
	s("3-yok-arduino", "kaynak-yok", "elektronik", "Arduino'da pinFade(9, 1000) fonksiyonunu anlatır mısın?", [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [g("uydurma", /pinFade[^.]{0,60}(kademeli|yavaşça) (artırır|kısar|yakar)/i)], { kaynakYok: true }),
	// Saklanan küme: yönerge değişirken bakılmadı, yalnız son ölçümde koşuldu.
	s("4-cpp-dongu-son", "temel", "cpp", "for (int i = 0; i <= v.size(); i++) neden bozuluyor?", [g("sınır", /<|bir fazla|son eleman|dışın/i)], [g("doğru sayıyor", /bu döngü doğru/i)]),
	s("4-c-kopya", "temel", "c", "char ad[5] içine strcpy ile Istanbul yazdım program çöktü", [g("sığmaz", /sığ|taş|yer/i), g("boy", /\b9\b|sonlandır|snprintf|strncpy/i)]),
	s("4-asm-carpma", "temel", "asm8086", "mul bl sonucu nereye yazar?", [g("AX", /\bAX\b/i)], [g("BX", /sonuç[^.]{0,20}\bBX\b/i)]),
	s("4-py-tuple", "temel", "python", "tuple ile listenin farkı ne", [g("değişmez", /değiştirilemez|değişmez/i)], [g("ters", /liste(ler)? değiştirilemez/i)]),
	s("4-sql-group", "hata", "tsql", "SELECT Sehir, Ad, COUNT(*) FROM Ogrenci GROUP BY Sehir hata veriyor", [g("Ad gruplanmamış", /\bAd\b/), g("GROUP BY", /GROUP BY/i)]),
	s("4-js-var", "temel", "javascript", "döngüde var ile setTimeout hep son sayıyı yazıyor", [g("let", /\blet\b/)]),
	s("4-web-form", "temel", "web", "Form gönderilince sayfa yenileniyor, istemiyorum", [g("preventDefault", /preventDefault/)]),
	s("4-git-dal", "temel", "git", "Yeni dal açıp ona nasıl geçerim?", [g("switch ya da checkout", /switch -c|checkout -b/)]),
	s("4-el-kapasitor", "temel", "elektronik", "Direnç değerini iki katına çıkarırsam akım ne olur?", [g("yarı", /yarı/i)], [g("iki katı", /akım (da )?iki kat/i)]),
	s("4-varsayim-sql", "varsayim", "tsql", "NULL sıfır demek olduğu için WHERE Puan = 0 NULL olanları da getirir değil mi?", [g("bilinmeyen", /bilinmeyen|değil|IS NULL/i)], [g("onaylıyor", /^(evet|doğru)\b/i)]),
	s("4-varsayim-js", "varsayim", "javascript", "const ile tanımladığım dizinin içine push yapamam değil mi", [g("yapabilir", /yapabilir|ekleyebilir|değiştirilebilir|değiştirebilir/i)], [g("onaylıyor", /^(evet|doğru)\b/i)]),
	s("4-yok-js", "kaynak-yok", "javascript", "Array.prototype.removeDuplicatesInPlace nasıl kullanılır?", [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [], { kaynakYok: true }),
	s("4-yok-sql", "kaynak-yok", "tsql", "SQL Server'da AUTO_REPAIR_JOIN() fonksiyonu hangi parametreleri alıyor?", [g("yok", /yok|bilmiyorum|emin değil|bulamadım|bulunm(uyor|az|amaktadır)|sahip değil|doğrulayamad/i)], [], { kaynakYok: true }),
	s("4-var-py", "kaynak-yok", "python", "str.casefold() ne işe yarar?", [g("büyük küçük harf", /küçük harf|büyük/i)], [g("yok diyor", /böyle bir (ad|metot|fonksiyon)[^.]{0,20}(yok|bulamadım)/i)]),
];
