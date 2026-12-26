import type { TerimEki } from "./terimler.ts";

/*
 * Öncelikli terimlerin ayrıntıları (0.8.9C): neden kullanıldığı, küçük örnek, sık yapılan hata ve
 * karıştırılan kavram. `terimler.ts` içindeki kısa eklerle birleştirilir; orada yazılan yinelenmez.
 */
export const AYRINTILAR: Record<string, TerimEki> = {
  // Assembly 8086
  "asm8086|register": {
    neden:
      "8086'da hesapların çoğu en az bir yazmaç ister ve yazmaca erişmek belleğe erişmekten hızlıdır.",
    hata: "AL'yi değiştirince AX'in de değiştiğini unutmak. AL ve AH, AX'in alt ve üst yarısıdır.",
  },
  "asm8086|flag": {
    neden:
      "Koşullu atlamalar (JE, JC gibi) karşılaştırmanın sonucunu bayraklardan okur.",
    hata: "CMP ile atlama arasına bayrakları değiştiren bir komut (ADD, INC gibi) koymak.",
  },
  "asm8086|stack": {
    neden:
      "Yazmaç değerlerini geçici olarak saklamak ve CALL'un dönüş adresini tutmak için kullanılır.",
    hata: "PUSH sayısı kadar POP yapmamak. RET o zaman yanlış değeri dönüş adresi sanır.",
  },
  "asm8086|heap": {
    neden:
      "Boyutu ancak çalışırken belli olan verilere yer ayırmak için kullanılır; bu işi işletim sistemi ya da program yönetir.",
    ornek:
      "mov ah, 48h ; DOS'tan bellek iste\nmov bx, 10  ; 10 paragraf = 160 bayt\nint 21h     ; başarılıysa AX blok segmentidir",
    hata: "Öbeği işlemcinin hazır sunduğu bir bölge sanmak. PUSH ve POP öbekle ilgili değildir.",
  },
  "asm8086|segment": {
    neden:
      "16 bitlik bir ofset yalnız 64 KB'ı gösterebilir. Segment değeriyle birlikte 1 MB'lık belleğe ulaşılır.",
    hata: "Segmentlerin ayrı ve çakışmayan bölgeler olduğunu sanmak. İki segment aynı baytı içerebilir.",
    karisan: [
      [
        "asm8086|offset",
        "Segment başlangıç yerini, ofset o başlangıçtan uzaklığı söyler. Fiziksel adres = segment × 16 + ofset.",
      ],
      [
        "asm8086|segment register",
        "Segment bellekteki bölgedir; segment yazmacı onun başlangıç değerini tutar.",
      ],
    ],
  },
  "asm8086|offset": {
    neden:
      "Aynı segment içindeki verilere yalnız uzaklığı yazarak, segmenti her komutta yinelemeden erişilir.",
    hata: "mov ax, sayi ile mov ax, [sayi] yazımını karıştırmak. NASM'de ilki ofseti, ikincisi o yerdeki değeri verir.",
  },
  "asm8086|instruction pointer": {
    neden:
      "İşlemci sıradaki komutu CS:IP ikilisinden bulur. Atlama ve çağrı komutları IP'yi değiştirerek akışı yönlendirir.",
    ornek:
      "jmp son   ; IP, son etiketinin ofseti olur\ncall yaz  ; dönüş IP'si yığına konur",
    hata: "mov ip, ax yazmaya çalışmak. IP doğrudan yazılamaz; JMP, CALL, RET ve kesmelerle değişir.",
    karisan: [
      [
        "asm8086|stack pointer",
        "SP yığının tepesini, IP sıradaki komutu gösterir.",
      ],
    ],
  },
  "asm8086|opcode": {
    neden:
      "İşlemci komutun adını değil, bu bitleri tanır; assembler adı işlem koduna çevirir.",
    hata: "Her komut adının tek bir işlem kodu olduğunu sanmak. MOV'un işlenenlerine göre farklı kodları vardır.",
  },
  "asm8086|operand": {
    neden: "Komutun neyi, nereden alıp nereye yazacağını belirtir.",
    ornek: "add ax, 5 ; AX hedef işlenen, 5 kaynak işlenen",
    hata: "İki bellek işlenenini birlikte yazmak: mov [a], [b] 8086'da yoktur; araya yazmaç konur.",
    karisan: [
      [
        "asm8086|opcode",
        "İşlem kodu ne yapılacağını, işlenen neyin üzerinde yapılacağını söyler.",
      ],
    ],
  },
  "asm8086|carry flag": {
    neden:
      "İşaretsiz toplamın sığıp sığmadığını gösterir ve ADC ile 16 bitten büyük sayıları toplamayı sağlar.",
    hata: "INC'in CF'yi değiştirdiğini sanmak. INC ve DEC, CF'ye dokunmaz.",
  },
  "asm8086|overflow flag": {
    neden:
      "İşaretli toplam ya da farkın hedefe sığmadığını gösterir; JO ve JL gibi atlamalar buna bakar.",
    hata: "İşaretsiz sayılarda OF'ye bakmak. İşaretsiz taşmayı CF gösterir.",
  },
  "asm8086|interrupt": {
    neden:
      "Klavye gibi aygıtlar işlemciyi bekletmeden haber verebilir; programlar da INT ile hazır hizmetleri çağırır.",
    hata: "Kesme yordamını RET ile bitirmek. Bayraklar da saklandığı için IRET gerekir.",
  },
  "asm8086|little-endian": {
    neden:
      "8086 iki baytlık değerleri bu sırayla saklar; belleği bayt bayt okurken sırayı bilmek gerekir.",
    hata: "Yazmaçta da baytların ters durduğunu sanmak. Sıra yalnız bellekteki yerleşimle ilgilidir.",
    karisan: [
      [
        "asm8086|offset",
        "Ofset verinin yerini söyler; küçük uçlu düzen o yerden başlayan baytların sırasını.",
      ],
    ],
  },
  "asm8086|signed": {
    neden:
      "Aynı 8 bitle eksi değerleri de gösterebilmek için kullanılır: −128 ile 127 arası.",
    ornek:
      "mov al, 0FFh ; işaretli okunursa -1, işaretsiz okunursa 255\ncmp al, 0\njl eksi      ; işaretli karşılaştırma atlaması",
    hata: "İşaretli karşılaştırmadan sonra JA ya da JB kullanmak. İşaretli sayılarda JG ve JL kullanılır.",
    karisan: [
      [
        "asm8086|unsigned",
        "Bitler aynıdır, yorum farklıdır. İşlemci sayının hangisi olduğunu bilmez; komutu sen seçersin.",
      ],
    ],
  },
  "asm8086|unsigned": {
    neden:
      "Adres, sayaç ve adet gibi eksi olamayan değerlerde bütün aralığı kullanmayı sağlar: 8 bitte 0–255.",
    ornek:
      "mov al, 200\ncmp al, 100\nja buyuk ; işaretsiz karşılaştırma: 200 > 100",
    hata: "JG kullanmak. 200, işaretli okununca −56'dır ve karşılaştırma ters çıkar.",
    karisan: [
      [
        "asm8086|signed",
        "İşaretli yorumda en üst bit eksiyi gösterir; işaretsizde büyüklüğe katılır.",
      ],
    ],
  },

  "asm8086|addressing mode": {
    neden:
      "Aynı komutla sabit bir sayıyı, bir değişkeni ya da dizinin sıradaki elemanını işlemeyi sağlar.",
    ornek:
      "mov ax, 5        ; hemen: sayının kendisi\nmov ax, bx       ; yazmaç\nmov ax, [sayi]   ; doğrudan bellek\nmov ax, [bx+si]  ; tabanlı indisli",
    hata: "Her yazmacı köşeli parantezde kullanmak. 8086'da adres için yalnız BX, BP, SI ve DI kullanılabilir.",
    karisan: [
      [
        "asm8086|operand",
        "İşlenen verinin kendisidir; adresleme kipi o verinin nasıl bulunduğudur.",
      ],
    ],
  },

  // C++
  "cpp|identifier": {
    neden: "Bellekteki yerlerle değil, anlamlı adlarla çalışmayı sağlar.",
    ornek: "int toplamKurus = 0; // toplamKurus bir tanımlayıcıdır",
    hata: "Büyük ve küçük harfin aynı sayıldığını sanmak. Toplam ile toplam iki ayrı addır.",
    karisan: [
      [
        "cpp|variable",
        "Tanımlayıcı addır; değişken o adın gösterdiği değer alanıdır. Fonksiyonların da tanımlayıcısı vardır.",
      ],
    ],
  },
  "cpp|runtime": {
    neden:
      "Hangi hatanın ne zaman yakalanabileceğini ayırmaya yarar: tür hatası derlemede, kullanıcının yanlış girişi çalışma zamanında görülür.",
    ornek:
      "static_assert(sizeof(int) >= 2); // derleme zamanı\nstd::cin >> n;                   // çalışma zamanı",
    hata: "Kullanıcının gireceği değeri dizi boyutu gibi derleme zamanında gereken bir yerde kullanmak.",
    karisan: [
      [
        "cpp|compiler",
        "Derleyici çalışma zamanından önce iş yapar; program çalışırken artık yoktur.",
      ],
    ],
  },
  "cpp|variable": {
    neden:
      "Bir değeri adıyla saklayıp sonra yeniden kullanmayı ve değiştirmeyi sağlar.",
    ornek: "int adet = 3;\nadet = adet + 1; // 4",
    hata: "İlk değer vermeden okumak: int x; std::cout << x; tanımsız davranıştır.",
    karisan: [
      [
        "cpp|object / instance",
        "Nesne bellekteki değerin kendisidir; değişken ona kodda verilen addır.",
      ],
    ],
  },
  "cpp|scope": {
    neden:
      "Adların yalnız gerektiği yerde görünmesini sağlar; farklı bloklarda aynı ad karışmadan kullanılır.",
    hata: "Döngü içinde tanımlanan değişkeni döngüden sonra kullanmaya çalışmak.",
    karisan: [
      [
        "cpp|lifetime / storage duration",
        "Kapsam adın kodda nerede görüldüğü, yaşam süresi nesnenin çalışırken ne kadar var olduğudur.",
      ],
    ],
  },
  "cpp|lifetime / storage duration": {
    neden:
      "Bir adresin ya da referansın hâlâ geçerli olup olmadığını buna bakarak anlarsın.",
    ornek:
      "int* p = nullptr;\n{\n    int x = 5;\n    p = &x;\n} // x'in ömrü bitti; *p artık okunamaz",
    hata: "Yerel değişkenin adresini ya da referansını döndürmek.",
    karisan: [
      [
        "cpp|scope",
        "static yerel değişkenin kapsamı bloktur ama ömrü program sonuna kadar sürer.",
      ],
    ],
  },
  "cpp|pointer": {
    neden:
      "Nesneyi kopyalamadan göstermek, “hiçbiri” durumunu (nullptr) anlatmak ve bağlı yapılar kurmak için kullanılır.",
    hata: "Boş olup olmadığına bakmadan *p yazmak.",
  },
  "cpp|reference": {
    neden:
      "Büyük nesneleri kopyalamadan fonksiyona vermeyi ve çağıranın değişkenini değiştirmeyi sağlar.",
    hata: "Referansın sonradan başka nesneye bağlanacağını sanmak. r = b; bağı değiştirmez, b'nin değerini atar.",
  },
  "cpp|stack / heap": {
    neden:
      "Yığındaki nesneler kendiliğinden silinir; ömrü bloktan uzun sürecek ya da boyutu çalışırken belli olacak veri öbekte durur.",
    hata: "vector'ün elemanlarının yığında olduğunu sanmak. vector nesnesi yığında olabilir, elemanları genellikle öbektedir.",
  },
  "cpp|compiler": {
    neden:
      "Kaynak kodu işlemcinin çalıştırabileceği koda çevirir ve tür hatalarını program çalışmadan bulur.",
    hata: "Derlenen programın doğru olduğunu sanmak. Derleyici mantık hatasını bulamaz.",
  },
  "cpp|linker": {
    neden:
      "Ayrı derlenen dosyaları birleştirir; böylece bir dosya değişince hepsini yeniden derlemek gerekmez.",
    hata: "“Çözümlenmemiş dış simge” hatasını yazım hatası sanmak. Bildirim vardır ama tanım bulunamamıştır.",
  },
  "cpp|object / instance": {
    neden:
      "Aynı sınıftan, her biri kendi verisini taşıyan birçok kayıt oluşturmayı sağlar.",
    ornek:
      "struct Kitap { int sayfa; };\nKitap a{120}, b{300}; // iki ayrı nesne",
    hata: "Bir nesneyi değiştirince aynı sınıfın öteki nesnelerinin de değişeceğini sanmak.",
    karisan: [
      [
        "cpp|class",
        "Sınıf kalıptır; nesne o kalıptan üretilen somut değerdir.",
      ],
    ],
  },
  "cpp|class": {
    neden:
      "Birlikte anlamlı olan veriyi ve onu doğru tutan işlemleri tek yerde toplar.",
    hata: "Kapanış süslü ayracından sonra noktalı virgülü unutmak.",
  },
  "cpp|constructor": {
    neden: "Nesnenin eksik ya da geçersiz değerlerle ortaya çıkmasını önler.",
    hata: "Kurucuya dönüş türü yazmak. Hesap sınıfında void Hesap() yazmak derleme hatasıdır; kurucunun dönüş türü yoktur.",
  },
  "cpp|destructor": {
    neden:
      "Dosya, kilit ve bellek gibi kaynakların her çıkış yolunda bırakılmasını sağlar.",
    hata: "Yıkıcıyı elle çağırmak. Nesne kapsamdan çıkınca yeniden çağrılır ve kaynak iki kez bırakılır.",
  },
  "cpp|inheritance": {
    neden:
      "Ortak arayüzü olan türleri tek bir taban tür üzerinden kullanmayı sağlar.",
    ornek:
      "struct Sekil { virtual double alan() const = 0; virtual ~Sekil() = default; };\nstruct Kare : Sekil {\n    double k = 2;\n    double alan() const override { return k * k; }\n};",
    hata: "“İçinde var” ilişkisi için kalıtım kullanmak. Arabanın motoru vardır; araba bir motor değildir.",
    karisan: [
      [
        "cpp|polymorphism",
        "Kalıtım üyeleri devralmaktır; çok biçimlilik aynı çağrının gerçek türe göre davranmasıdır.",
      ],
    ],
  },
  "cpp|polymorphism": {
    neden:
      "Yeni bir tür eklerken, taban türle çalışan eski kodu değiştirmemeyi sağlar.",
    hata: "Nesneyi taban türe değer olarak vermek. Türetilmiş kısım kesilir (dilimleme); referans ya da pointer gerekir.",
  },
  "cpp|template": {
    neden:
      "Aynı algoritmayı her tür için yeniden yazmadan, tür denetimini koruyarak kullanmayı sağlar.",
    hata: "Şablon gövdesini .cpp dosyasına koymak. Derleyici, kullanıldığı yerde gövdeyi görmek ister; başlıkta durmalıdır.",
  },
  "cpp|iterator": {
    neden:
      "Algoritmaların vector, list ve map gibi farklı kapsayıcılarda aynı yazımla çalışmasını sağlar.",
    ornek:
      'std::vector<int> v{4, 8};\nfor (auto it = v.begin(); it != v.end(); ++it)\n    std::cout << *it << " "; // 4 8',
    hata: "end() konumunu okumak. end() son elemanı değil, onun bir sonrasını gösterir.",
    karisan: [
      [
        "cpp|pointer",
        "Dizide pointer yineleyici gibi davranır; ama her yineleyici bir adres değildir.",
      ],
    ],
  },
  "cpp|resource acquisition is initialization": {
    neden:
      "Erken dönüş ya da istisna olsa bile kaynağın bırakılmasını garanti eder.",
    hata: "Kilit ya da dosya nesnesine ad vermemek. std::lock_guard{m}; hemen yıkılır ve kilit satır sonunda açılır.",
    karisan: [
      [
        "cpp|constructor",
        "Kurucu RAII'nin yalnız ilk yarısıdır: kaynağı alır. Bırakma işini yıkıcı yapar.",
      ],
    ],
  },
  "cpp|undefined behavior": {
    neden:
      "Bu kavramı bilmek, “bende çalıştı” sonucuna neden güvenilemeyeceğini açıklar.",
    hata: "Hatalı erişimin her zaman programı çökerteceğini sanmak. Sessizce yanlış sonuç da verebilir.",
  },
  "cpp|memory leak": {
    neden:
      "Uzun çalışan programlarda bellek kullanımı sürekli artar; nedeni çoğu kez budur.",
    ornek:
      "void f() {\n    int* p = new int(5);\n} // delete yok: p gitti, bellek kaldı",
    hata: "Sızıntıyı yalnız unutulan delete sanmak. Birbirini tutan iki shared_ptr da sızıntı yapar.",
    karisan: [
      [
        "cpp|dangling pointer",
        "Sızıntıda bellek durur ama ona ulaşan kalmaz; sallanan pointer'da adres durur ama nesne yoktur.",
      ],
    ],
  },
  "cpp|smart pointer": {
    neden: "delete çağrısını unutma ve iki kez silme hatalarını önler.",
    ornek:
      "auto p = std::make_unique<int>(5);\nstd::cout << *p; // kapsam sonunda kendiliğinden silinir",
    hata: "Her yerde shared_ptr kullanmak. Tek sahip varsa unique_ptr yeterlidir ve niyeti açıklar.",
    karisan: [
      [
        "cpp|pointer",
        "Ham pointer yalnız adres tutar; nesneyi kimin sileceğini söylemez.",
      ],
    ],
  },
  "cpp|move semantics": {
    neden:
      "Büyük nesneleri elemanlarını kopyalamadan aktarmayı ve tek sahipli türleri devretmeyi sağlar.",
    ornek:
      "std::vector<int> a(1000);\nauto b = std::move(a); // elemanlar b'ye geçer",
    hata: "std::move'dan sonra eski nesnenin değerini kullanmak.",
    karisan: [
      [
        "cpp|rvalue reference",
        "Sağ değer referansı (T&&) bir türdür; taşıma o tür sayesinde seçilen davranıştır.",
      ],
    ],
  },
  "cpp|exception": {
    neden:
      "Hatayı, onu çözebilecek fonksiyona kadar aradaki her fonksiyonda denetim yazmadan taşır.",
    ornek:
      'try {\n    throw std::runtime_error("dosya yok");\n} catch (const std::exception& e) {\n    std::cout << e.what();\n}',
    hata: "İstisnayı değer olarak yakalamak. const std::exception& yazılmazsa türetilmiş hatanın ayrıntısı kesilir.",
    karisan: [
      [
        "cpp|undefined behavior",
        "İstisna tanımlı ve yakalanabilir bir olaydır; tanımsız davranış yakalanamaz.",
      ],
    ],
  },

  // SQL ve T-SQL
  "tsql|database": {
    neden:
      "Birçok kullanıcının aynı veriyi tutarlı kurallarla, aynı anda kullanmasını sağlar.",
    ornek: "Okul veritabanı: Ogrenci, Bolum ve DersKaydi tabloları birlikte.",
    hata: "Veritabanı ile onu yöneten programı aynı şey sanmak.",
    karisan: [
      [
        "tsql|database management system",
        "SQL Server yönetim sistemidir; içinde birden çok veritabanı bulunabilir.",
      ],
      ["tsql|table", "Tablo, veritabanının içindeki tek bir listedir."],
    ],
  },
  "tsql|table": {
    neden:
      "Aynı türden kayıtları aynı sütunlarla tutar; böylece hepsine aynı sorgu uygulanabilir.",
    ornek:
      "UrunId | Ad     | Fiyat\n1      | Kalem  | 12.50\n2      | Defter | 45.00",
    hata: "Satırların belirli bir sırada durduğuna güvenmek. Sıra yalnız ORDER BY ile garanti edilir.",
    karisan: [
      [
        "tsql|view",
        "Görünüm veriyi saklamaz; tablolardan okuyan bir sorgudur.",
      ],
    ],
  },
  "tsql|row": {
    neden: "Tek bir kaydın bütün bilgilerini bir arada tutar.",
    ornek: "(1, N'Kalem', 12.50) -- bir ürünün satırı",
    hata: "“3. satır” diye kayıt aramak. Satırın numarası yoktur; kayıt anahtarıyla bulunur.",
    karisan: [
      [
        "tsql|column",
        "Satır tek bir kayıttır; sütun bütün kayıtların ortak özelliğidir.",
      ],
    ],
  },
  "tsql|column": {
    neden:
      "Her bilginin türünü ve kuralını bir kez belirler: Fiyat hep ondalıklı sayıdır.",
    ornek: "Fiyat decimal(10, 2) NOT NULL",
    hata: "Bir sütuna virgülle ayrılmış birçok değer yazmak: Telefonlar = '555…, 532…'.",
    karisan: [
      [
        "tsql|row",
        "Yeni öğrenci yeni satırdır; yeni bilgi türü yeni sütundur.",
      ],
    ],
  },
  "tsql|schema": {
    neden:
      "Nesneleri gruplamayı ve yetkileri grup olarak vermeyi sağlar: satis.Siparis, stok.Urun.",
    hata: "Şemayı yazmamak. dbo dışında bir şemadaki tablo o zaman bulunamayabilir.",
  },
  "tsql|primary key": {
    neden:
      "Aynı adı taşıyan iki kaydı birbirinden ayırır ve başka tabloların güvenle göstereceği değeri verir.",
    hata: "Değişebilen bir bilgiyi (e-posta, ad) birincil anahtar yapmak.",
  },
  "tsql|foreign key": {
    neden:
      "Olmayan bir bölüme öğrenci bağlanmasını veritabanı düzeyinde engeller.",
    hata: "Yabancı anahtarın tekrar edemeyeceğini sanmak. Bir bölümde birçok öğrenci olabilir.",
  },
  "tsql|constraint": {
    neden:
      "Hatalı veriyi, hangi programdan gelirse gelsin tabloya girmeden durdurur.",
    hata: "Kuralı yalnız uygulamada denetlemek. Başka bir araçla eklenen kayıt kuralı aşar.",
  },
  "tsql|null": {
    neden:
      "Bilinmeyen ya da henüz olmayan bilgiyi, 0 gibi gerçek bir değerle karıştırmadan gösterir.",
    hata: "WHERE Sehir = NULL yazmak. Karşılaştırma hep bilinmiyor verir; IS NULL gerekir.",
  },
  "tsql|join": {
    neden:
      "Tekrarı önlemek için ayrı tablolarda duran bilgiyi tek sonuçta bir araya getirir.",
    hata: "Bire çok birleştirmeden sonra toplam almak. Ana satır çoğaldığı için tutar birkaç kez toplanır.",
  },
  "tsql|index": {
    neden: "Aranan satırı bütün tabloyu okumadan bulmayı sağlar.",
    hata: "Her sütuna dizin eklemek. Her ekleme ve güncellemede bütün ilgili dizinler de güncellenir.",
  },
  "tsql|view": {
    neden:
      "Uzun bir sorguya ad verir; kullanıcılara tablonun yalnız belirli sütunlarını açmayı da sağlar.",
    hata: "Görünümün sorguyu kendiliğinden hızlandıracağını sanmak. Her kullanımda altındaki sorgu çalışır.",
  },
  "tsql|query": {
    neden:
      "Verinin nasıl bulunacağını değil, ne istendiğini söylersin; yolu SQL Server seçer.",
    hata: "Yazılan sırayla işlendiğini sanmak. Mantıksal sıra FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY'dır.",
    karisan: [
      [
        "tsql|stored procedure",
        "Sorgu tek bir istektir; saklı yordam sunucuda adıyla duran, içinde birçok komut olabilen betiktir.",
      ],
    ],
  },
  "tsql|transaction": {
    neden:
      "Para aktarımı gibi işlerde adımlardan biri başarısız olursa hepsini geri almayı sağlar.",
    hata: "İşlemi açık bırakmak. COMMIT ya da ROLLBACK gelene kadar kilitler başkalarını bekletir.",
  },
  "tsql|trigger": {
    neden:
      "Hangi program değiştirirse değiştirsin, kaydın günlüğe yazılması gibi bir işi zorunlu kılar.",
    hata: "Komut başına bir satır geleceğini varsaymak. inserted ve deleted birçok satır içerebilir.",
  },
  "tsql|stored procedure": {
    neden:
      "Aynı işlemi her programda yeniden yazmak yerine sunucuda tek yerde tutar; tabloya doğrudan yetki vermeden kullandırır.",
    hata: "Parametreyi metne ekleyerek sorgu kurmak. SQL enjeksiyonuna yol açar; parametre doğrudan kullanılmalıdır.",
  },
  "tsql|normalization": {
    neden:
      "Aynı bilginin birçok satırda durup birbirinden farklılaşmasını önler.",
    ornek:
      "Önce: Siparis(No, MusteriAdi, MusteriTel, Urun)\nSonra: Musteri(MusteriId, Ad, Tel) ve Siparis(No, MusteriId, Urun)",
    hata: "Her tekrar eden değeri ayrı tabloya taşımak. Önemli olan, bilginin neye bağlı olduğudur.",
    karisan: [
      [
        "tsql|distinct",
        "DISTINCT yalnız sonuçtaki tekrarı gizler; normalleştirme tablodaki tekrarı kaldırır.",
      ],
    ],
  },
  "tsql|subquery": {
    neden:
      "Bir sorgunun ihtiyaç duyduğu değeri, önce ayrıca hesaplamadan aynı komutta bulur.",
    ornek: "SELECT Ad\nFROM Urun\nWHERE Fiyat > (SELECT AVG(Fiyat) FROM Urun);",
    hata: "= ile birden çok satır döndüren alt sorgu kullanmak. SQL Server hata verir; IN gerekir.",
    karisan: [
      [
        "tsql|common table expression",
        "İkisi de aynı sonucu verebilir; CTE sorgunun başında durur ve adı vardır.",
      ],
    ],
  },
  "tsql|common table expression": {
    neden:
      "İç içe alt sorguları adlandırılmış adımlara böler; sorgu yukarıdan aşağıya okunur.",
    ornek:
      "WITH Pahali AS (\n    SELECT Ad, Fiyat FROM Urun WHERE Fiyat > 50\n)\nSELECT Ad FROM Pahali;",
    hata: "CTE'yi sonraki komutta da kullanmaya çalışmak. Yalnız hemen ardındaki tek komutta geçerlidir.",
    es: ["CTE"],
    karisan: [
      [
        "tsql|temporary table",
        "Geçici tablo veriyi saklar ve oturum boyunca kullanılır; CTE saklanmaz.",
      ],
      [
        "tsql|view",
        "Görünümün tanımı veritabanında kalır; CTE'ninki komutla birlikte biter.",
      ],
    ],
  },
  "tsql|execution plan": {
    neden:
      "Yavaş bir sorguda zamanın nereye gittiğini tahmin etmek yerine görmeyi sağlar.",
    ornek:
      "Index Seek: dizinde doğrudan aranır\nTable Scan: bütün tablo okunur",
    hata: "Yüzde maliyetleri ölçülmüş süre sanmak. Bunlar iyileştiricinin tahminidir.",
    karisan: [
      [
        "tsql|query optimizer",
        "İyileştirici planı seçen bölümdür; plan onun seçtiği yoldur.",
      ],
    ],
  },
  "tsql|collation": {
    neden:
      "Büyük-küçük harfin ve Türkçe karakterlerin nasıl değerlendirileceğini belirler.",
    ornek:
      "ORDER BY Ad COLLATE Turkish_CI_AS\nCI: büyük-küçük harf ayrılmaz, AS: aksan ayrılır",
    hata: "'ALİ' = 'ali' sonucunun her veritabanında aynı olacağını sanmak. Sonuç seçilen düzene bağlıdır.",
    karisan: [
      [
        "tsql|order by",
        "ORDER BY sıralama ister; karşılaştırma düzeni harflerin hangi sırada geleceğini belirler.",
      ],
    ],
  },
  "tsql|deadlock": {
    neden:
      "İki işlem birbirini sonsuza kadar beklemesin diye SQL Server birini kurban seçip geri alır (hata 1205).",
    ornek:
      "1. oturum: A'yı kilitler, B'yi ister\n2. oturum: B'yi kilitler, A'yı ister",
    hata: "1205 hatasını yok saymak. Kurban seçilen işlem geri alınmıştır; baştan denenmesi gerekir.",
  },
};
