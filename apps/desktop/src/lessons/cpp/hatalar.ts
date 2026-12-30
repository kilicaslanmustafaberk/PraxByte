/**
 * İleri C++ derslerinin sık yapılan hataları ve gerçek kullanım örnekleri (0.9.4).
 * Her hata: [neden böyle sanılır, doğrusu ve nasıl düzeltilir]. Sıra, dersteki üç örneğin sırasıdır.
 */
type Ek = {
  hatalar: [[string, string], [string, string], [string, string]];
  gercek: string;
};

export const HATALAR: Record<string, Ek> = {
  "c19-raii": {
    hatalar: [
      [
        "Süslü ayraçlar yalnız görsel gruplama sanılır.",
        "Her blok kendi kapsamıdır. Kaynağın erken bırakılması gerekiyorsa nesneyi iç blokta kur; kapanan ayraçta yıkıcı çalışır.",
      ],
      [
        "return satırı fonksiyonun son işi gibi görünür.",
        "Önce dönüş değeri hazırlanır, sonra yerel nesneler yıkılır. Yıkıcının yaptığı değişikliği dönüş değerinde bekleme.",
      ],
      [
        "İstisna, kalan satırları atladığı için temizliğin de atlandığı düşünülür.",
        "Yakalanan bir istisnada, aradaki kapsamların tamamlanmış yerel nesneleri yıkılır. Temizliği catch içine değil yıkıcıya yaz.",
      ],
    ],
    gercek:
      "std::lock_guard bir kilidi kurucusunda alır, yıkıcısında bırakır. Fonksiyondan hangi satırda çıkılırsa çıkılsın kilit açık unutulmaz.",
  },
  "c19-akilli-pointerlar": {
    hatalar: [
      [
        "Ham işaretçi kopyalanabildiği için aynısı beklenir.",
        "unique_ptr kopyalanamaz; kopya denemesi derlenmez. Sahipliği std::move ile devret, ortaklık gerçekten gerekiyorsa shared_ptr seç.",
      ],
      [
        "reset adı nesnenin kendisini sıfırlıyor gibi okunur.",
        "reset yalnız çağrıldığı işaretçiyi bırakır. Nesne, son shared_ptr sahibi de bırakınca yok edilir.",
      ],
      [
        "weak_ptr da nesneyi gösterdiği için sahip sayılır.",
        "weak_ptr yalnız izler. Kullanmadan önce lock() çağır ve dönen shared_ptr’ın dolu olup olmadığına bak.",
      ],
    ],
    gercek:
      "Ağaç yapılarında ebeveyn çocuğunu shared_ptr ile, çocuk ebeveynini weak_ptr ile tutar. İkisi de shared_ptr olsaydı birbirlerini yaşatır, bellek hiç bırakılmazdı.",
  },
  "c19-tasima": {
    hatalar: [
      [
        "Başka dillerde liste ataması çoğu zaman aynı listeye ikinci bir ad verir.",
        "C++’ta vector ataması elemanları kopyalar. Aynı veriye ikinci ad istiyorsan referans kullan: auto& b = a;",
      ],
      [
        "Kaynak değişken hâlâ kapsamda olduğu için değeri de duruyor sanılır.",
        "Taşınan unique_ptr boşalır ve nullptr olur. Taşımadan sonra yeni sahibi kullan; eskisini okumadan önce denetle.",
      ],
      [
        "Adındaki move sözcüğü bir iş yapıldığını düşündürür.",
        "std::move yalnız “buradan taşınabilir” diyen bir dönüşümdür. Taşımayı, sonucu alan kurucu ya da atama yapar.",
      ],
    ],
    gercek:
      "vector büyürken elemanlarını yeni yere aktarır. Taşıma kurucusu noexcept ise taşır; değilse ve tür kopyalanabiliyorsa güvenlik için kopyalar.",
  },
  "c19-sifir-uc-bes": {
    hatalar: [
      [
        "Kuruluşta da atamada da aynı = işareti yazılır.",
        "Belge b = a; yeni nesne kurar ve kopya kurucusunu çağırır. Kopya ataması, zaten var olan b için b = a; yazıldığında çalışır.",
      ],
      [
        "Hedefte veri varken yenisinin onu koruyacağı düşünülür.",
        "Atama hedefin eski içeriğini değiştirir. Sona eklemek için insert ya da push_back kullan.",
      ],
      [
        "“Taşınmış nesneye dokunma” uyarısı fazla geniş yorumlanır.",
        "Taşınmış vector geçerlidir ama içeriğine güvenilmez. Yeni değer atayabilir ya da clear() ile boşaltabilirsin.",
      ],
    ],
    gercek:
      "Dosya tanıtıcısı saran bir sınıf kopyalanırsa iki nesne aynı dosyayı kapatmaya kalkar. Bu sınıflarda kopya silinir, yalnız taşıma tanımlanır.",
  },
  "c20-auto": {
    hatalar: [
      [
        "Sağ taraf bir referanssa auto’nun da onu koruyacağı sanılır.",
        "Düz auto referansı ve en dıştaki const’u atar, kopya üretir. Asıl nesneye bağlanmak için auto& yaz.",
      ],
      [
        "Yeni bir ad, yeni bir değişken gibi görünür.",
        "auto& var olan nesnenin ikinci adıdır; değiştirirsen asıl nesne değişir. Yalnız okuyacaksan const auto& kullan.",
      ],
      [
        "Fazladan parantez aritmetikte olduğu gibi etkisiz sanılır.",
        "decltype(x) değişkenin bildirildiği türü, decltype((x)) ifadenin türünü verir. x bir int değişkeniyse ikincisi int& olur.",
      ],
    ],
    gercek:
      "for (auto satir : tablo) her satırı kopyalar. Binlerce uzun metinde const auto& yazmak bu kopyaları kaldırır; tek karakterlik fark ölçülebilir süre kazandırabilir.",
  },
  "c20-structured-binding": {
    hatalar: [
      [
        "Yeni adlar çiftin üyelerine bağlı görünür.",
        "auto [a, b] = p; önce p’yi kopyalar, adlar kopyanın üyeleridir. Aslını değiştirmek için auto& [a, b] = p; yaz.",
      ],
      [
        "Adlar anlamlı seçilince doğru üyeye kendiliğinden bağlanacağı düşünülür.",
        "Bağlama yalnız sıraya bakar: ilk ad ilk üyeyi alır. Üyelerin bildirim sırasını denetle; aynı türden iki üyede derleyici yanlışı göstermez.",
      ],
      [
        "Anahtar değiştirilemediği için bütün kaydın salt okunur olduğu sanılır.",
        "map’te yalnız anahtar const’tur. auto& [k, v] ile v değiştirilebilir; const auto& yazarsan ikisi de salt okunur olur.",
      ],
    ],
    gercek:
      "map’e ekleme yapan insert iki bilgi döndürür: konum ve eklenip eklenmediği. auto [yer, eklendi] = m.insert(...) yazımı, ikinci bilginin unutulmasını zorlaştırır.",
  },
  "c20-constexpr-consteval": {
    hatalar: [
      [
        "constexpr “derleme sırasında çalışır” diye özetlenir.",
        "constexpr buna izin verir, zorlamaz. Sonucun sabit olmasını istiyorsan onu constexpr değişkene yaz ya da fonksiyonu consteval yap.",
      ],
      [
        "consteval’in kısıtı, sonucu kullanan satırlara da taşınıyor sanılır.",
        "Yalnız çağrının kendisi sabit olmalıdır. Dönen değer sıradan bir sayıdır; çalışma anındaki x ile toplanabilir.",
      ],
      [
        "Adındaki assert, çalışırken denetleyen assert ile karıştırılır.",
        "static_assert derlemede denetlenir ve programa komut eklemez. Çalışma anında bilinen değerler için if ya da assert kullan.",
      ],
    ],
    gercek:
      "Gömülü sistemlerde sağlama toplamı tabloları constexpr ile derlemede hesaplanır. Cihaz açılışta zaman harcamaz; tablo hazır veri olarak bellekte durur.",
  },
  "c20-span-string-view": {
    hatalar: [
      [
        "span, vector gibi kullanıldığı için veriyi de sakladığı sanılır.",
        "span başlangıç adresi ile uzunluğu tutar; elemana yazmak asıl diziyi değiştirir. Bağımsız kopya gerekiyorsa vector oluştur.",
      ],
      [
        "Parametredeki 1, “birinci eleman” diye okunur.",
        "Sayı atlanacak eleman sayısıdır. subspan(1) bir elemanı geçer ve ikinciden başlar.",
      ],
      [
        "remove sözcüğü silme işlemini düşündürür.",
        "remove_prefix yalnız görünümün başlangıcını ilerletir. Kaynak metin aynı kalır; kesmeden önce uzunluğun yettiğini denetle.",
      ],
    ],
    gercek:
      "Metin ayrıştırıcılar büyük bir dosyayı bir kez okur, her sözcük için string_view tutar. Kopya olmadığı için hızlıdır; buna karşılık dosya metni görünümlerden uzun yaşamalıdır.",
  },
  "c20-cpp23": {
    hatalar: [
      [
        "std::format C++20 ile geldiği için print de aynı sürümde sanılır.",
        "std::print C++23’tür. C++20’de std::format sonucunu std::cout ile yaz ve gereken makroyu denetle.",
      ],
      [
        "Boş dönmenin nedeni de içinde saklanır diye düşünülür.",
        "optional yalnız “değer yok” der. Nedeni de iletmek için variant ya da C++23’teki std::expected kullan.",
      ],
      [
        "Yeni özellik tek yol gibi anlatılır.",
        "C++20’de std::variant<Deger, Hata> aynı ayrımı kurar. expected bu kalıbın daha kısa ve hazır biçimidir.",
      ],
    ],
    gercek:
      "Birden çok derleyiciyi destekleyen kitaplıklar __cpp_lib_expected gibi makrolara bakar. Özellik varsa onu, yoksa kendi yedek türünü kullanır.",
  },
  "c21-bagli-liste": {
    hatalar: [
      [
        "Yeni baş gelince eskisinin yerini aldığı düşünülür.",
        "Eski baş silinmez, yeni düğümün ileri bağına aktarılır. Önce yeni düğümü eskisine bağla, sonra bas’ı güncelle.",
      ],
      [
        "pop işlemi yığındaki gibi son ekleneni çıkarır sanılır.",
        "front baştır: pop_front ilk, pop_back son düğümü siler. Değer gerekiyorsa silmeden önce front() ile oku.",
      ],
      [
        "Kümenin (set) davranışıyla karıştırılır.",
        "Liste her eklemeyi ayrı düğüm olarak tutar. Yinelenenleri istemiyorsan set kullan ya da sıralayıp unique() çağır.",
      ],
    ],
    gercek:
      "En son kullanılanı tutan önbellekler (LRU) listeyle kurulur. Kullanılan kayıt splice ile başa alınır: elemanlar kopyalanmaz, yalnız bağlar değişir.",
  },
  "c21-yigin-kuyruk": {
    hatalar: [
      [
        "“Üst” ile “baş” sözcükleri karışır.",
        "Yığında son giren ilk çıkar; top() en yeni kaydı verir. En eskisi gerekiyorsa kuyruk kullan ve front() oku.",
      ],
      [
        "Öncelikli kuyruk (priority_queue) ile karıştırılır.",
        "queue yalnız geliş sırasını korur. En büyük ya da en acil kayıt önce çıksın istiyorsan priority_queue seç.",
      ],
      [
        "pop değer döndürmediği için ne yaptığı belirsiz kalır.",
        "pop tek eleman çıkarır ve değerini vermez. Önce front() ya da top() ile oku, sonra pop() çağır; boşken ikisini de çağırma.",
      ],
    ],
    gercek:
      "Fonksiyon çağrıları yığınla yürür: en son çağrılan ilk biter. Sunucular ise istekleri kuyruğa alır; ilk gelen ilk işlenir.",
  },
  "c21-agac-temelleri": {
    hatalar: [
      [
        "Sol ve sağ yalnız çizimdeki yer gibi görünür.",
        "Yön bir kuraldır: küçük anahtar sola, büyük sağa gider. Kural bozulursa arama, var olan kaydı bulamaz.",
      ],
      [
        "Ağacın dallanması bütün dallara bakmayı düşündürür.",
        "Her karşılaştırma bir alt ağacı eler, tek yol izlenir. Bu kazanç ağaç dengeliyken büyüktür; sıralı eklemede ağaç listeye döner.",
      ],
      [
        "vector gibi ekleme sırasını koruduğu sanılır.",
        "map anahtara göre sıralıdır; begin() en küçük anahtarı verir. Ekleme sırası gerekiyorsa kayıtları vector’de tut.",
      ],
    ],
    gercek:
      "Veritabanı dizinleri de sıralı ağaçlardır. Her düğümde çok sayıda anahtar bulunur; milyonlarca satırda aranan kayda birkaç adımda inilir.",
  },
  "c21-karma-tablo": {
    hatalar: [
      [
        "Dizide sınır dışı indis hata olduğu için aynısı beklenir.",
        "m[k] eksik anahtarı 0 ile ekler. İstisna atan at() fonksiyonudur; eklemeden bakmak için contains ya da find kullan.",
      ],
      [
        "Karma değeri kimlik numarası gibi düşünülür.",
        "Farklı anahtarlar aynı karma değerini üretebilir. Tablo, aynı kovada anahtarları ayrıca == ile karşılaştırır.",
      ],
      [
        "[] eklediği için bütün erişimler ekler sanılır.",
        "contains yalnız var mı diye bakar ve true ya da false döndürür. Tabloyu büyüten [] kullanımıdır.",
      ],
    ],
    gercek:
      "Bir metinde sözcük saymak tek satırdır: ++sayac[sozcuk]. Eksik sözcük önce 0 ile eklenir, hemen ardından 1 olur.",
  },
  "c22-arama": {
    hatalar: [
      [
        "İkili aramanın sıralılık şartı bütün aramalara yayılır.",
        "Doğrusal arama her elemana baktığı için sıra istemez. Sıralılık, yarısını atlayan ikili aramada zorunludur.",
      ],
      [
        "Arama fonksiyonunun konum döndürmesi beklenir.",
        "binary_search yalnız var ya da yok der. Konum için lower_bound çağır, sonra bulunan değerin aranana eşit olduğunu denetle.",
      ],
      [
        "find ile karıştırılır; o, bulamayınca bitişi verir.",
        "lower_bound aranandan küçük olmayan ilk yeri verir. Bitiş yalnız bütün elemanlar küçükse döner.",
      ],
    ],
    gercek:
      "Git’in bisect komutu, hatayı getiren değişikliği ikili aramayla bulur. Bin değişiklikte yaklaşık on deneme yeter.",
  },
  "c22-siralama": {
    hatalar: [
      [
        "Kabarcık sıralamasının komşu takası genellenir.",
        "Seçmeli sıralama kalan bölümün tamamında en küçüğü arar, sonra tek takas yapar. Komşu karşılaştırması kabarcığa özgüdür.",
      ],
      [
        "Değer dizide durduğu için kaybolmaz sanılır.",
        "İlk kaydırma o yerin üzerine yazar. Değeri önce geçici değişkene al, açılan boşluğa en sonda koy.",
      ],
      [
        "Eşit elemanlar küçük denemelerde yerinde kaldığı için genellenir.",
        "std::sort eşitlerin sırası için söz vermez. Önceki sıra önemliyse std::stable_sort kullan.",
      ],
    ],
    gercek:
      "Bir tabloyu önce ada, sonra bölüme göre sıraladığında bölüm içindeki ad sırasının bozulmaması kararlı sıralama sayesindedir.",
  },
  "c22-karmasiklik": {
    hatalar: [
      [
        "Kullanılan bellek ile yapılan iş karıştırılır.",
        "Tek sayaç sabit bellektir; döngü x kez dönüyorsa süre x ile büyür. İkisini ayrı say.",
      ],
      [
        "İki durumda da iki döngü yazılır.",
        "Ardışık döngüler toplanır: n + n. İç içe olanlar çarpılır: n × n. 1000 elemanda 2 bin ile 1 milyon farkı vardır.",
      ],
      [
        "Yarıya bölmek “işin yarısı” diye düşünülür.",
        "Değer her turda yarılanır, tur sayısı logaritmayla büyür. 1024 on turda 1’e iner, 512 turda değil.",
      ],
    ],
    gercek:
      "Bin kayıtla denenen bir ekran hızlı görünür. Kayıt sayısı yüz katına çıkınca iç içe taramanın işi on bin kat artar; sorun çoğu zaman ilk kez gerçek veride fark edilir.",
  },
  "c23-coklu-dosya": {
    hatalar: [
      [
        "Derleme aşaması geçince fonksiyonun tamam olduğu düşünülür.",
        "Bildirim yalnız çağrının biçimini tanıtır. Gövde hiçbir dosyada yoksa bağlayıcı tanımı bulamadığını bildirir (“undefined reference” ya da “unresolved external symbol”); tanımı içeren .cpp dosyasını derlemeye ekle.",
      ],
      [
        "Sözcüğün eski anlamı hız iyileştirmesidir.",
        "inline, aynı tanımın birden çok birimde bulunmasına izin verir. Çağrıyı yerine açıp açmamaya derleyici karar verir.",
      ],
      [
        "Koruma “bir kez eklenir” diye anlatılır, kapsamı söylenmez.",
        "Koruma tek derleme biriminde işler. Başlıktaki fonksiyon tanımını inline yap ya da gövdesini tek bir .cpp dosyasına taşı.",
      ],
    ],
    gercek:
      "Büyük projelerde tek .cpp değişince yalnız o dosya yeniden derlenip bağlanır. Çok yerde kullanılan bir başlık değişirse onu ekleyen bütün dosyalar derlenir.",
  },
  "c23-tanimsiz-davranis": {
    hatalar: [
      [
        "“Üç eleman var” cümlesindeki 3, son indis sanılır.",
        "İndisler 0’dan başlar; üç elemanda son indis 2’dir. Koşulu i < boyut diye yaz, i <= boyut diye değil.",
      ],
      [
        "Denemelerde çoğu zaman en küçük değere dönmüş görünür.",
        "İşaretli taşma tanımsızdır; derleyici hiç olmayacağını varsayabilir. Sınırı toplamadan önce denetle.",
      ],
      [
        "nullptr sayısal 0 ile karıştırılır.",
        "Boş işaretçiyi okumak tanımsızdır, çoğu ortamda program çöker. Okumadan önce if (p) ile denetle.",
      ],
    ],
    gercek:
      "Derleyici, tanımsız davranışın olmayacağını varsayarak kod siler. Taşmadan sonra yazılan if (x + 1 < x) denetimi bu yüzden sürüm derlemesinde kaybolabilir.",
  },
  "c23-kod-duzeni": {
    hatalar: [
      [
        "Adın bir anlam taşıması, etkisi de varmış gibi düşündürür.",
        "Ad yalnız okuyana bilgi verir. Lirayı kuruşa çevirmek için 100 ile çarpan satırı açıkça yaz.",
      ],
      [
        "Kod kısa olunca bakarak doğrulandığı sanılır.",
        "Hatalar en çok eşikte çıkar. İndirim 5 adette başlıyorsa 4, 5 ve 6’yı ayrı ayrı dene.",
      ],
      [
        "Sonucu görmek için eklenen satır fonksiyonda kalır.",
        "Hesaplayan fonksiyon değeri döndürsün, yazdırma çağıranda olsun. Böylece aynı hesap testte ve başka ekranlarda da kullanılır.",
      ],
    ],
    gercek:
      "Para tutarlarını double yerine tam sayı kuruş olarak tutmak yaygındır: 0,1 + 0,2 ikilik kesirlerde tam 0,3 etmez, küçük farklar toplamlarda birikir.",
  },
};
