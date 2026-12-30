/** İleri C++ derslerinin ilk paragrafı (0.9.4): tanımdan önce, günlük dille konunun ne işe yaradığı. */
export const GIRISLER: Record<string, string> = {
  "c19-raii":
    "Kütüphaneden aldığın kitabı geri vermeyi unutabilirsin. Kitap, sen odadan çıkınca kendiliğinden rafa dönseydi unutma diye bir sorun kalmazdı. C++’ta bir nesne bu işi yapabilir: kurulurken kaynağı alır, ömrü bitince geri verir. Kaynak; bellek, dosya, kilit ya da buradaki gibi boş bir yuva olabilir.",
  "c19-akilli-pointerlar":
    "new ile oluşturulan her nesneyi birinin silmesi gerekir. Kimin sileceği yazılı değilse nesne ya hiç silinmez ya da iki kez silinir. Akıllı pointer bu sorumluluğu türün adına yazar: unique_ptr “tek sahibi benim”, shared_ptr “ortak sahibiz”, weak_ptr “yalnız bakıyorum” der.",
  "c19-tasima":
    "Bir klasörü arkadaşına iki yolla verebilirsin: bütün sayfaların fotokopisini çekersin ya da klasörü doğrudan uzatırsın. Fotokopi kopyalama, uzatmak taşımadır. Taşıma hızlıdır, çünkü içerik çoğaltılmaz; buna karşılık klasör artık sende değildir.",
  "c19-sifir-uc-bes":
    "Bir sınıfın kopyalanınca, taşınınca ve yok olunca ne yapacağını beş özel fonksiyon belirler. Çoğu sınıfta bunları hiç yazmazsın; derleyici üyelere bakıp doğru olanı üretir. Birini elle yazman gerekiyorsa öteki dördünü de düşünmelisin. Dersteki sıfır, üç ve beş sayıları, elle yazılan bu fonksiyonların sayısıdır.",
  "c20-auto":
    "Bazı tür adları uzundur ve sağ taraftan zaten bellidir. auto yazınca türü derleyici bulur, sen yazmazsın. Bu, türün belirsiz ya da sonradan değişebilir olduğu anlamına gelmez: tür derleme sırasında bir kez belirlenir ve öyle kalır.",
  "c20-structured-binding":
    "Bir fonksiyon iki bilgi birden döndürdüğünde onlara p.first ve p.second diye ulaşırsın; hangisinin ne olduğu adından anlaşılmaz. Yapısal bağlama, bu parçalara tek satırda anlamlı adlar verir.",
  "c20-constexpr-consteval":
    "Bazı sonuçlar program çalışmadan önce de bellidir: bir haftadaki saat sayısı her zaman 168’dir. Derleyici böyle hesapları önceden yapabilir. Program sonucu hazır bulur, yanlış bir değer de kullanıcıya ulaşmadan, derleme sırasında yakalanabilir.",
  "c20-span-string-view":
    "Uzun bir yazının yalnız bir cümlesini göstermek için onu yeniden yazman gerekmez; parmağınla başını ve sonunu işaret edersin. Görünüm de böyledir: veriyi saklamaz, nerede başladığını ve ne kadar uzadığını bilir. Yazı ortadan kalkarsa işaret ettiğin yer de anlamsızlaşır.",
  "c20-cpp23":
    "C++ standardı üç yılda bir yenilenir. Yeni bir özelliği kullanabilmek için hem derleyicinin hem de standart kitaplığın onu desteklemesi gerekir. Bu derste iki yeni aracı tanır, aynı işin C++20 ile nasıl yapıldığını görürsün.",
  "c21-bagli-liste":
    "Hazine avında her not, bir sonraki notun yerini söyler; onuncu nota ulaşmak için ilk dokuzunu okuman gerekir. Bağlı liste böyle çalışır. Araya yeni bir not koymak kolaydır, yalnız iki yönlendirme değişir. Belirli bir sıradakine doğrudan atlamak ise mümkün değildir.",
  "c21-yigin-kuyruk":
    "Üst üste konan tabaklardan en son koyduğunu ilk alırsın. Market kasasında ise ilk gelen ilk hizmeti görür. Birincisi yığın, ikincisi kuyruktur. Hangisini seçeceğini tek soru belirler: sıradaki iş en yeni olan mı, en eski olan mı?",
  "c21-agac-temelleri":
    "Birinin aklından tuttuğu sayıyı “daha büyük” ya da “daha küçük” yanıtlarıyla ararken her soruda olasılıkların bir bölümünü elersin. İkili arama ağacı bu soruları veriye yerleştirir: her düğümde sola ya da sağa gidersin, öteki tarafa hiç bakmazsın.",
  "c21-karma-tablo":
    "Bir otelde anahtarın oda numarasına göre bir göze konduğunu düşün; bütün gözlere bakmadan doğru yere uzanırsın. Karma tablo da anahtardan bir yer hesaplar ve doğrudan oraya bakar. İki anahtar aynı yere düşerse o yerdeki kayıtlar birbirinden anahtarlarıyla ayrılır.",
  "c22-arama":
    "Karışık bir yığında bir belge arıyorsan hepsine tek tek bakarsın. Alfabetik bir sözlükte ise ortadan açar, aradığın sözcüğün önde mi arkada mı olduğuna göre yarısını bir anda elersin. Verinin sıralı olup olmaması, hangi yolu kullanabileceğini belirler.",
  "c22-siralama":
    "Elindeki oyun kartlarını dizerken büyük olasılıkla bir yöntem kullanıyorsun: yeni kartı alıp doğru aralığa sokmak eklemeli, kalanların en küçüğünü bulup sıralı bölümün sonuna eklemek seçmeli sıralamadır. Bu derste iki yöntemi adım adım izler, gerçek programlarda kullanılan hazır std::sort’u tanırsın.",
  "c22-karmasiklik":
    "Sınıftaki herkesle tokalaşan bir kişi, sınıf iki katına çıkınca iki kat el sıkar. Herkes herkesle tokalaşıyorsa sayı yaklaşık dört katına çıkar. Karmaşıklık, programın kaç saniye sürdüğünü değil, veri büyüdükçe işin nasıl büyüdüğünü anlatır.",
  "c23-coklu-dosya":
    "Bütün program tek dosyada durursa aradığını bulmak ve iki kişiyle çalışmak zorlaşır. Kod dosyalara bölünür: başlık dosyası “şu fonksiyon var, böyle çağrılır” der, kaynak dosyası fonksiyonun kendisini içerir. Derleyici dosyaları ayrı ayrı çevirir, bağlayıcı en sonda birleştirir.",
  "c23-tanimsiz-davranis":
    "Bazı hatalarda C++ ne olacağını hiç söylemez. Program çöker, yanlış sonuç verir ya da bugün çalışıp yarın bozulur; üçü de kurala uygundur. Bu yüzden “denedim, çalıştı” demek yetmez. Korunmanın yolu, böyle bir işlemi yapmadan önce koşulunu denetlemektir.",
  "c23-kod-duzeni":
    "Kod bir kez yazılır, birçok kez okunur. Altı ay sonra kendi kodunu anlamakta zorlanıyorsan sorun çoğu zaman adlarda ve birden çok iş yapan fonksiyonlardadır. C++ Core Guidelines, bu konuda deneyimli geliştiricilerin yazdığı açık bir öneri listesidir.",
};
