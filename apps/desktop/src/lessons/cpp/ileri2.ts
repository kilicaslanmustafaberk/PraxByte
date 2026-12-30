import { type Ileri, p } from "./ileri.ts";

/* C21–C23 alıştırmalarının derse özel soruları (0.8.9A). Açıklama ileri.ts dosyasındadır. */

const DUGUM = "struct Dugum { int veri; std::unique_ptr<Dugum> ileri; };";

export const ILERI2: Record<string, Ileri> = {
  "cpp.C21.bagli-liste": {
    kolay: [
      {
        ad: "Ortadan ekleme",
        p: "Elinde bağlı listedeki bir düğümün adresi var. Hemen ardına yeni düğüm eklemenin maliyeti nedir?",
        a: "Sabit: yalnız iki bağlantı değişir",
        w: {
          "Doğrusal: sonraki düğümler kaydırılır":
            "Kaydırma dizide olur. Düğümler bellekte yan yana durmaz; yerlerinden oynamazlar.",
          "Doğrusal: önce listenin sonuna gidilir":
            "Yer zaten belli. Sona gitmek yalnız sona eklerken gerekebilir.",
        },
        neden:
          "Pahalı olan ekleme değil, doğru yeri aramaktır; arama baştan başlayarak düğüm düğüm ilerler.",
      },
      {
        ad: "Kaçıncı eleman",
        p: "1000 elemanlı bir bağlı listede 500. elemana nasıl ulaşılır?",
        a: "Baştan başlayıp bağlantıları tek tek izleyerek",
        w: {
          "Adresi hesaplayıp doğrudan giderek":
            "Bu, elemanları yan yana duran dizide olur. Düğümlerin adresleri birbirinden bağımsızdır.",
          "Listeyi her adımda ikiye bölerek":
            "Ortadaki düğüme atlamak için de önce ona yürümek gerekir; ikiye bölmek kazanç sağlamaz.",
        },
        neden:
          "Bu yüzden indisle sık erişim gereken yerde vector daha uygundur.",
      },
      {
        ad: "Son düğüm",
        p: "Tek bağlı listede son düğümün ileri bağlantısı neyi gösterir?",
        a: "Hiçbir şeyi (boş bağlantı)",
        w: {
          "Listenin başını":
            "Bu, dairesel liste denen başka bir yapıdır. Sıradan listede dolaşma o zaman hiç bitmezdi.",
          Kendisini: "Dolaşan döngü aynı düğümde sonsuza dek dönerdi.",
          "Bir önceki düğümü":
            "Geriye bağlantı çift bağlı listede vardır ve ayrı bir üyedir.",
        },
        neden: "Dolaşma, bağlantı boş olunca durur.",
      },
    ],
    yanlis: [
      [
        [
          () => 2,
          "Yeni düğümün ardındaki eski baş da toplanıyor: yeni->ileri->veri.",
        ],
        [(x) => x, "Yeni düğümün kendi değeri 2 de toplama girer."],
      ],
      [
        [() => 1, "pop_front ilk düğümü (1) sildi; baş artık x değeridir."],
        [() => 3, "pop_front sondan değil baştan siler; 3 hâlâ sondadır."],
      ],
      [
        [
          (x) => x + 1,
          "Liste eşit değerleri birleştirmez. x iki kez bulunduğu için iki kez toplanır.",
        ],
      ],
    ],
    tamamla: {
      ad: "Sonraki düğüme geç",
      p: "Döngünün ilerlemesi için boşluğu doldur.",
      kod: (n) =>
        p(
          [DUGUM],
          [
            "auto bas = std::make_unique<Dugum>();",
            `bas->veri = ${n};`,
            "bas->ileri = std::make_unique<Dugum>();",
            "bas->ileri->veri = 3;",
            "int toplam = 0;",
            "for (Dugum* d = bas.get(); d; d = d->___)",
            "    toplam += d->veri;",
            'std::cout << toplam << "\\n";',
          ],
          "memory",
        ),
      kabul: [["ileri.get()"]],
      cikti: (n) => [String(n + 3)],
      tuzak: [
        {
          blank: 0,
          values: ["ileri"],
          message:
            "ileri bir unique_ptr'dır; ham işaretçiye kendiliğinden dönüşmez. Adresini get() ile ödünç al.",
        },
        {
          blank: 0,
          values: ["ileri.release()"],
          message:
            "release() sahipliği bırakır: zincir kopar ve sonraki düğümü silecek kimse kalmaz.",
        },
        {
          blank: 0,
          values: ["veri"],
          message: "veri düğümdeki sayıdır; sonraki düğümün yerini tutmaz.",
        },
      ],
      neden: "get() adresi ödünç verir; zincirin sahipliği değişmez.",
    },
    zor: [
      {
        ad: "Zinciri koparma",
        p: "Başa ekleme yapılmak isteniyor. Bu program derlenir; mantık hatası nedir?",
        kod: p(
          [DUGUM],
          [
            "auto bas = std::make_unique<Dugum>();",
            "bas->veri = 5;",
            "auto yeni = std::make_unique<Dugum>();",
            "yeni->veri = 2;",
            "bas = std::move(yeni);",
            'std::cout << bas->veri << " " << (bas->ileri ? "devam" : "son") << "\\n";',
          ],
          "memory",
        ),
        a: "Eski baş yeni düğüme bağlanmadan bırakıldı, 5 silindi",
        w: {
          "Yeni düğüm listeye hiç girmedi, 5 başta kaldı":
            "bas artık yeni düğümü tutar ve 2 yazılır. Kaybolan, eski düğümdür.",
          "Eski düğüm bellekte sızdı":
            "unique_ptr'a yeni değer atanınca eski düğüm silinir. Sızıntı yok ama veri kaybı var.",
          "Hata yok; 2'nin ardında 5 durur":
            "yeni->ileri hiç atanmadı. Çıktıdaki “son” bunu gösterir.",
        },
        neden:
          "Önce yeni->ileri = std::move(bas); sonra bas = std::move(yeni); yazılmalıdır. Sıra önemlidir.",
      },
      {
        ad: "Liste mi vector mü",
        p: "Program 10 000 ölçümü sona ekliyor, sonra sık sık i. ölçümü okuyor. Hangi yapı neden uygun?",
        a: "vector, çünkü indisle erişim sabit sürelidir",
        w: {
          "Bağlı liste, çünkü ekleme her zaman daha hızlıdır":
            "vector'de sona ekleme de ortalamada sabittir. Liste asıl iş olan indisle okumada yavaş kalır.",
          "Bağlı liste, çünkü daha az bellek kullanır":
            "Her düğüm veriye ek olarak bağlantı da tutar; bellek artar.",
          "vector, çünkü ortasına ekleme sabit sürelidir":
            "Sonuç doğru, gerekçe yanlış: ortaya ekleme sonraki elemanları kaydırır.",
        },
        neden:
          "Yapıyı en sık yapılan işlem belirler; burada bu iş indisle okumadır.",
      },
    ],
  },
  "cpp.C21.yigin-kuyruk": {
    kolay: [
      {
        ad: "Hangisi yığın",
        p: "Hangi iş yığın (LIFO, son giren ilk çıkar) ister?",
        a: "Metin düzenleyicide geri alma",
        w: {
          "Yazıcıda bekleyen belgeler":
            "İlk gönderilen önce basılır. Bu kuyruktur (FIFO, ilk giren ilk çıkar).",
          "Bankada sıra numarası": "Önce gelen önce çağrılır; bu da kuyruktur.",
          "Öğrencileri ada göre listeleme":
            "Burada sıra geliş zamanına değil ada bağlıdır; ne yığın ne kuyruk gerekir.",
        },
        neden: "Geri alma en son yapılan işten başlar.",
      },
      {
        ad: "pop ne döndürür",
        p: "std::stack<int> s için int a = s.pop(); yazıldı. Ne olur?",
        a: "Derlenmez, pop değer döndürmez",
        w: {
          "a üstteki değeri alır, eleman silinir":
            "Birçok dilde pop böyledir. C++'ta okuma top(), silme pop() ile ayrı yapılır.",
          "a üstteki değeri alır, eleman kalır":
            "Bu top() fonksiyonunun davranışıdır.",
          "a kalan eleman sayısını alır": "Eleman sayısını size() verir.",
        },
        neden: "Doğrusu: int a = s.top(); s.pop();",
      },
      {
        ad: "Boş yığın",
        p: "Boş olabilecek bir yığından değer alacaksın. Doğru sıra hangisi?",
        a: "empty() ile denetle, top() ile oku, pop() ile sil",
        w: {
          "top() ile oku, sonuç 0 ise boş say":
            "Boş yığında top() 0 vermez, tanımsız davranıştır. Ayrıca 0 geçerli bir değer olabilir.",
          "pop() ile sil, sonra top() ile oku":
            "Silinen değeri artık okuyamazsın; top() alttakini gösterir.",
          "top() çağır, istisna gelirse boş say":
            "std::stack boşken istisna atmaz; denetim senin işindir.",
        },
        neden: "Standart yığın ve kuyruk, boşken okumayı denetlemez.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x,
          "Bu kuyruktaki ilk giren olurdu. Yığında top() son ekleneni gösterir.",
        ],
      ],
      [
        [
          () => 3,
          "3 sonradan girdi ve arkada bekliyor. Kuyrukta front() ilk gireni gösterir.",
        ],
      ],
      [
        [
          (x) => 2 * x,
          "Önde artık x yok; çıkarılıp arkaya eklendi. Önde x + 2 var.",
        ],
        [
          (x) => 2 * x + 4,
          "Arkadaki x + 2 değil, yeniden eklenen x değeridir.",
        ],
      ],
    ],
    tamamla: {
      ad: "Sıradakini oku",
      p: "Yazıcı sırasındaki ilk belgeyi oku. Boşluğa kuyruğun fonksiyonunu yaz.",
      kod: (n) =>
        p(
          [],
          [
            "std::queue<int> sira;",
            `sira.push(${n});`,
            `sira.push(${n + 5});`,
            "int belge = sira.___();",
            "sira.pop();",
            'std::cout << belge << " " << sira.size() << "\\n";',
          ],
          "queue",
        ),
      kabul: [["front"]],
      cikti: (n) => [`${n} 1`],
      tuzak: [
        {
          blank: 0,
          values: ["top"],
          message:
            "top yığındadır (std::stack). Kuyrukta öndeki eleman front ile okunur.",
        },
        {
          blank: 0,
          values: ["back"],
          message: "back en son ekleneni verir; o belge en son basılacak.",
        },
        {
          blank: 0,
          values: ["pop"],
          message: "pop değer döndürmez, yalnız siler.",
        },
      ],
      neden:
        "front ilk gireni gösterir, silmez. Silme ayrı bir pop çağrısıdır.",
    },
    zor: [
      {
        ad: "Silinen elemana referans",
        p: "Bu programı çalıştırmadan incele. Hata nedir?",
        kod: p(
          [],
          [
            "std::stack<int> s;",
            "s.push(8);",
            "int& son = s.top();",
            "s.pop();",
            'std::cout << son << "\\n";',
          ],
          "stack",
        ),
        hatali: "davranis",
        a: "son, pop ile yok edilen elemana bağlı kaldı",
        w: {
          "Hata yok, 8 yazar":
            "8 ancak int son = s.top(); ile kopya alınsaydı güvenle yazılırdı.",
          "Tek elemanlı yığında pop çağrılamaz":
            "Çağrılabilir; yığın boşalır. Yasak olan boş yığında çağırmaktır.",
          "top() referans döndürmediği için derlenmez":
            "top() referans döndürür. Kod derlenir ve hata bu yüzden gizli kalır.",
        },
        neden: "Önce değeri kopyala, sonra sil: int son = s.top(); s.pop();",
      },
      {
        ad: "Parantez denetimi",
        p: "( [ ] ) gibi iç içe ayraçların doğru kapandığını denetleyeceksin. Hangi yapı neden uygun?",
        a: "Yığın; son açılan ayraç ilk kapanmalıdır",
        w: {
          "Kuyruk; ayraçlar soldan sağa okunur":
            "Okuma sırası soldan sağadır ama eşleşme sırası değildir. Kuyruk ( ile ] karşılaştırırdı.",
          "Yalnız bir sayaç; açılan ve kapanan sayısı eşit olmalı":
            "( ] ) [ örneğinde sayılar eşittir ama eşleşme yanlıştır.",
          "Harita; her ayracın kaç kez geçtiği tutulur":
            "Sayılar sırayı göstermez; iç içelik kaybolur.",
        },
        neden:
          "Açılan ayraç yığına konur. Kapanan ayraç üsttekiyle eşleşmiyorsa yazım hatalıdır.",
      },
    ],
  },
  "cpp.C21.agac-temelleri": {
    kolay: [
      {
        ad: "Nereye eklenir",
        p: "İkili arama ağacında kök 8, solunda 3 var. 6 nereye eklenir?",
        a: "3'ün sağına",
        w: {
          "8'in sağına":
            "6, 8'den küçüktür. 8'in sağındaki her değer 8'den büyük olmalı.",
          "3'ün soluna":
            "6, 3'ten büyüktür; 3'ün soluna yalnız 3'ten küçükler gelir.",
          "8'in soluna, 3'ün yerine":
            "Ekleme var olan düğümü yerinden etmez; boş yer bulunana kadar inilir.",
        },
        neden: "6 < 8 olduğu için sola, 6 > 3 olduğu için sağa gidilir.",
      },
      {
        ad: "Sıralı gezinme",
        p: "Kök 8, solunda 3, sağında 10 olan arama ağacı sol–kök–sağ sırasıyla gezildi. Çıktı nedir?",
        a: "3 8 10",
        w: {
          "8 3 10": "Bu kök–sol–sağ sırasıdır: kök en önce yazılmış.",
          "3 10 8": "Bu sol–sağ–kök sırasıdır: kök en sona kalmış.",
          "10 8 3": "Bu sağ–kök–sol sırasıdır ve büyükten küçüğe verir.",
        },
        neden:
          "Arama ağacında sol–kök–sağ gezinme değerleri her zaman küçükten büyüğe verir.",
      },
      {
        ad: "Zincirleşen ağaç",
        p: "Dengelenmeyen bir arama ağacına 1, 2, 3, 4, 5 sırayla eklendi. En derin değeri aramak kaç düğüme bakar?",
        a: "5",
        w: {
          "3": "3, dengeli bir ağaçta en çok bakılacak düğüm sayısıdır. Burada her değer sağa eklenir ve denge oluşmaz.",
          "1": "Yalnız kökteki değer tek bakışta bulunur; kök burada 1'dir.",
          "2": "Kökün iki yanı da dolu olsaydı bile 5 değer iki düzeye sığmazdı.",
        },
        neden:
          "Sıralı ekleme ağacı bağlı listeye benzetir; arama doğrusal olur. Dengeli ağaçlar bunu önler.",
      },
    ],
    yanlis: [
      [[(x) => x, "Dönen kökün değil, sağ çocuğun değeridir: kok.sag->deger."]],
      [
        [
          () => 0,
          "Hedef ağaçta var. Kökten küçük olduğu için sola inilir ve yaprakta bulunur.",
        ],
        [(x) => x, "Döngü kökte durmaz; hedef x - 1 kökten farklıdır."],
      ],
      [
        [
          (x) => x + 3,
          "map ekleme sırasını değil, anahtar sırasını izler. begin() en küçük anahtardır.",
        ],
        [() => 2, "first anahtarı verir; 2 o anahtarın değeridir (second)."],
      ],
    ],
    tamamla: {
      ad: "Aramada yön",
      p: "Hedef düğümden küçükse sola gidilsin. Boşluğa karşılaştırma işlecini yaz.",
      kod: (n) =>
        p(
          ["struct Dal { int deger; Dal* sol; Dal* sag; };"],
          [
            `Dal kucuk{${n}, nullptr, nullptr};`,
            `Dal kok{${n + 4}, &kucuk, nullptr};`,
            "Dal* d = &kok;",
            `int hedef = ${n};`,
            "while (d && d->deger != hedef)",
            "    d = hedef ___ d->deger ? d->sol : d->sag;",
            'std::cout << (d ? "bulundu" : "yok") << "\\n";',
          ],
        ),
      kabul: [["<", "<="]],
      cikti: () => ["bulundu"],
      tuzak: [
        {
          blank: 0,
          values: [">", ">="],
          message:
            "Bu, küçük hedefi sağa gönderir. Sağda yalnız büyükler olduğu için değer bulunamaz.",
        },
        {
          blank: 0,
          values: ["=="],
          message:
            "Eşitlik zaten döngü koşulunda denetlendi. Burada yön kararı gerekiyor.",
        },
      ],
      neden:
        "Küçükler solda durur. Eşitlik döngüde elendiği için burada < ile <= aynı işi yapar.",
    },
    zor: [
      {
        ad: "Kuralı bozan düğüm",
        p: "Kök 8; sol çocuğu 3; 3'ün sağ çocuğu 9. Bu geçerli bir ikili arama ağacı mı?",
        a: "Hayır, 9 kökün solunda ama 8'den büyük",
        w: {
          "Evet, 9 kendi ebeveyni 3'ten büyük ve sağında":
            "Kural yalnız ebeveyn için değildir: kökün solundaki bütün değerler kökten küçük olmalıdır.",
          "Hayır, 3'ün sol çocuğu yok":
            "Eksik çocuk kuralı bozmaz; düğümün tek çocuğu olabilir.",
          "Evet, sıralı gezinme yine 3 8 9 verir":
            "Sol–kök–sağ gezinme 3 9 8 verir. Sıranın bozulması hatayı gösterir.",
        },
        neden: "9 aranırken kökte sağa gidilir ve değer hiç bulunamaz.",
      },
      {
        ad: "map mi unordered_map mi",
        p: "Tarih anahtarlı kayıtlardan iki tarih arasındakileri sırayla listeleyeceksin. Hangisi neden uygun?",
        a: "std::map, anahtarları sıralı tutar",
        w: {
          "std::unordered_map, tek anahtarı ortalamada daha hızlı bulur":
            "Tek anahtar için doğru; ama aralık isterken sırasız tabloda bütün kayıtlara bakman gerekir.",
          "std::map, ekleme sırasını korur":
            "Seçim doğru, gerekçe yanlış: map geliş sırasını değil anahtar sırasını izler.",
          "std::stack, son tarihi üstte tutar":
            "Yığında yalnız en son eklenene ulaşılır; aralık alınamaz.",
        },
        neden:
          "lower_bound ile ilk tarihe gidilir, ikinci tarihe kadar sırayla ilerlenir.",
      },
    ],
  },
  "cpp.C21.karma-tablo": {
    kolay: [
      {
        ad: "Aynı kova",
        p: "Kova numarası anahtar % 5 ile bulunuyor. 7 ile hangi anahtar aynı kovaya düşer?",
        a: "12",
        w: {
          "10": "10 % 5 = 0, 7 % 5 = 2. Kovalar farklı.",
          "14": "14, 7'nin iki katıdır ama 14 % 5 = 4'tür. Önemli olan kalandır.",
          "8": "Sayıların yakın olması aynı kovayı göstermez: 8 % 5 = 3.",
        },
        neden:
          "12 % 5 = 2 ve 7 % 5 = 2. Buna çakışma denir; iki anahtar yine de ayrı kayıttır.",
      },
      {
        ad: "Yoklarken ekleme",
        p: "std::unordered_map<int,int> stok boşken if (stok[7] == 0) yazıldı. Sonra stok.size() kaçtır?",
        a: "1",
        w: {
          "0": "Köşeli ayraç yalnız okumaz: anahtar yoksa 0 değeriyle ekler.",
          "7": "7 anahtardır, kayıt sayısı değildir.",
        },
        neden: "Eklemeden yoklamak için contains(7) ya da find(7) kullanılır.",
      },
      {
        ad: "Sıra beklentisi",
        p: "unordered_map'e 3, 1, 2 anahtarları eklendi ve dolaşıldı. Hangi sırayla gelirler?",
        a: "Belirli bir sıraya güvenilemez",
        w: {
          "3, 1, 2 (ekleme sırası)":
            "Tablo ekleme sırasını saklamaz. Bir denemede böyle çıkması güvence değildir.",
          "1, 2, 3 (küçükten büyüğe)": "Anahtar sırasını koruyan std::map'tir.",
        },
        neden:
          "Kayıtların yeri karma değerine ve kova sayısına bağlıdır; tablo büyüyünce sıra değişebilir.",
      },
    ],
    yanlis: [
      [
        [(x) => x, "++m[7] aynı sayacı bir kez daha artırır."],
        [
          () => 1,
          "m[7] ikinci satırda yeniden oluşmaz; x değeri zaten içindedir.",
        ],
      ],
      [
        [
          () => 6,
          "Aynı kovaya düşmek aynı anahtar demek değildir. m[2] = 3, m[1]'in üzerine yazmaz.",
        ],
        [(x) => x, "İkinci kayıt kaybolmadı; m.at(2) hâlâ 3 verir."],
      ],
      [
        [
          (x) => x + 9,
          "Tabloda 2 anahtarı yok. contains false verir ve 0 eklenir.",
        ],
      ],
    ],
    tamamla: {
      ad: "Eklemeden sor",
      p: "Ürünün kaydı var mı diye bak, ama tabloya yeni kayıt ekleme.",
      kod: (n) =>
        p(
          [],
          [
            `std::unordered_map<int, int> stok{{${n}, 4}};`,
            `bool var = stok.___(${n + 1});`,
            'std::cout << (var ? "var" : "yok") << " " << stok.size() << "\\n";',
          ],
          "unordered_map",
        ),
      kabul: [["contains", "count"]],
      cikti: () => ["yok 1"],
      tuzak: [
        {
          blank: 0,
          values: ["at"],
          message: "at() eksik anahtarda false vermez, istisna atar.",
        },
        {
          blank: 0,
          values: ["find"],
          message:
            "find bir yineleyici döndürür; bool'a dönüşmez. Onu stok.end() ile karşılaştırman gerekirdi.",
        },
        {
          blank: 0,
          values: ["insert"],
          message: "insert kayıt ekler; istenen yalnız sormaktı.",
        },
      ],
      neden:
        "contains (C++20) doğrudan evet ya da hayır verir. count da 0 ya da 1 döndürdüğü için çalışır.",
    },
    zor: [
      {
        ad: "Sessiz ekleme",
        p: "Rapor, stokta 1 ürün varken 2 ürün gösteriyor. Neden?",
        kod: p(
          [],
          [
            "std::unordered_map<int, int> stok{{10, 5}};",
            "if (stok[20] > 0)",
            '    std::cout << "20 var\\n";',
            'std::cout << stok.size() << " urun\\n";',
          ],
          "unordered_map",
        ),
        a: "stok[20], olmayan ürünü 0 adetle ekledi",
        w: {
          "size() adetleri de sayar":
            "size() yalnız kayıt sayısını verir; adetlerin toplamıyla ilgisi yoktur.",
          "10 ve 20 aynı kovaya düştüğü için kayıt iki kez sayıldı":
            "Çakışma kayıt sayısını değiştirmez; her anahtar bir kez sayılır.",
          "if koşulu doğru olduğu için ürün eklendi":
            "Koşul yanlıştı: 0 > 0 değil. Ekleme, koşul hesaplanırken köşeli ayraçla oldu.",
        },
        neden:
          "if (auto it = stok.find(20); it != stok.end() && it->second > 0) eklemeden denetler.",
      },
      {
        ad: "Kötü karma fonksiyonu",
        p: "Bir karma fonksiyonu her anahtar için 0 döndürüyor. 10 000 kayıtlı tabloda ne olur?",
        a: "Sonuçlar doğru kalır ama arama doğrusal yavaşlar",
        w: {
          "Kayıtlar birbirinin üzerine yazılır":
            "Tablo aynı kovadaki kayıtları anahtar eşitliğiyle ayırır; veri kaybolmaz.",
          "Arama yine ortalama sabit sürede biter":
            "Sabit süre, kayıtların kovalara dağılmasına dayanır. Burada hepsi tek kovadadır.",
          "Tablo kova sayısını artırınca sorun çözülür":
            "Karma değeri hep 0 olduğu için kova sayısı ne olursa olsun aynı kova seçilir.",
        },
        neden:
          "Karma fonksiyonu doğruluğu değil hızı belirler; iyi dağıtması gerekir.",
      },
    ],
  },
  "cpp.C22.arama": {
    kolay: [
      {
        ad: "Ön koşul",
        p: "İkili arama hangi durumda doğru sonuç verir?",
        a: "Veri aranan ölçüte göre sıralıysa",
        w: {
          "Veri herhangi bir sıradaysa":
            "İkili arama her adımda yarıyı atar. Sırasız veride atılan yarıda aranan değer bulunabilir.",
          "Eleman sayısı ikinin kuvvetiyse":
            "Yarıya bölme tam olmak zorunda değildir; 5 ya da 100 eleman da olur.",
          "Aranan değer kesinlikle varsa":
            "Değer yoksa da çalışır; aralık boşalınca “yok” sonucuna varır.",
        },
        neden:
          "Bir yarının atılabilmesi, değerlerin sırasına güvenmeye dayanır.",
      },
      {
        ad: "Kaç adım",
        p: "Sıralı 1000 elemanda ikili arama en çok yaklaşık kaç karşılaştırma yapar?",
        a: "10",
        w: {
          "500":
            "500, doğrusal aramanın ortalamasıdır. İkili arama her adımda kalanı yarıya indirir.",
          "1000": "Bu, doğrusal aramanın en kötü durumudur.",
          "100": "Her adım onda bire değil yarıya indirir: 1000, 500, 250, …",
        },
        neden: "2¹⁰ = 1024 olduğu için 10 yarılama 1000 elemanı bire indirir.",
      },
      {
        ad: "Tek sorgu",
        p: "Sırasız 1000 kayıtta yalnız bir kez arama yapacaksın. Doğru sonucu en az işle hangisi verir?",
        a: "Baştan sona doğrusal arama",
        w: {
          "Önce sıralayıp ikili arama yapmak":
            "Sıralamak tek başına bir taramadan çok daha pahalıdır. Sıralama, arama çok tekrarlanacaksa değer.",
          "Veriyi sıralamadan ikili arama yapmak":
            "Hızlı görünür ama sırasız veride yanlış sonuç verebilir.",
        },
        neden:
          "Hızlı yöntem değil, hazırlığıyla birlikte toplam işi az olan yöntem seçilir.",
      },
    ],
    yanlis: [
      [
        [(x) => x, "Dönen değer bulunan sayı değil, onun indisidir."],
        [() => 2, "İndis sıfırdan başlar; ikinci elemanın indisi 1'dir."],
      ],
      [
        [
          () => 1,
          "x + 1 dizide yok; dizide x, x + 2 ve x + 4 var. binary_search en yakını değil, eşiti arar.",
        ],
      ],
      [
        [
          () => 0,
          "lower_bound eşit değer bulamayınca bitişi vermez; hedeften küçük olmayan ilk elemanı verir.",
        ],
        [(x) => x, "x, hedef x + 1'den küçüktür; lower_bound küçükleri atlar."],
      ],
    ],
    tamamla: {
      ad: "Yarıyı at",
      p: "Ortadaki değer hedeften küçükse sol yarı atılsın.",
      kod: (n) =>
        p(
          [],
          [
            `int a[]{${n}, ${n + 2}, ${n + 5}, ${n + 9}};`,
            `int hedef = ${n + 9};`,
            "int sol = 0, sag = 3;",
            "while (sol < sag) {",
            "    int orta = sol + (sag - sol) / 2;",
            "    if (a[orta] < hedef) sol = ___;",
            "    else sag = orta;",
            "}",
            'std::cout << sol << "\\n";',
          ],
        ),
      kabul: [["orta + 1", "1 + orta"]],
      cikti: () => ["3"],
      tuzak: [
        {
          blank: 0,
          values: ["orta"],
          message:
            "sol = 2, sag = 3 olunca orta yine 2 çıkar. sol hiç ilerlemez ve döngü sonsuza dek sürer.",
        },
        {
          blank: 0,
          values: ["orta - 1"],
          message:
            "Hedef sağdayken sol geriye çekilir; elenmiş bölüm yeniden aramaya girer.",
        },
        {
          blank: 0,
          values: ["sag"],
          message:
            "Aradaki elemanlara bakılmadan atlanır; hedef orada olabilir.",
        },
      ],
      neden:
        "a[orta] hedeften küçükse orta da aday değildir; arama bir sonrakinden sürer.",
    },
    zor: [
      {
        ad: "Sırasız veride arama",
        p: "Dizide 9 var ama program güvenilir değil. Neden?",
        kod: p(
          [],
          [
            "std::array<int, 5> a{9, 1, 5, 2, 7};",
            "bool var = std::binary_search(a.begin(), a.end(), 9);",
            'std::cout << (var ? "var" : "yok") << "\\n";',
          ],
          "algorithm",
          "array",
        ),
        hatali: "davranis",
        a: "Dizi sıralı değil; binary_search'ün ön koşulu sağlanmıyor",
        w: {
          "binary_search yalnız vector ile çalışır":
            "Yineleyici veren her aralıkla çalışır; array uygundur.",
          "9 ilk eleman olduğu için atlanır":
            "İlk eleman özel değildir. Sorun, sırasız veride yanlış yarının atılmasıdır.",
          "Bitiş olarak a.end() - 1 yazılmalıydı":
            "a.end() son elemanın bir sonrasıdır ve doğru sınır budur; 1 çıkarmak 7'yi dışarıda bırakır.",
        },
        neden:
          "Önce std::sort çağrılır ya da tek arama için std::find kullanılır.",
      },
      {
        ad: "Var mı, nerede mi",
        p: "Sıralı fiyat listesinde 50 varsa kaçıncı sırada olduğunu da bilmek istiyorsun. Hangisi yeterli?",
        a: "lower_bound, sonra bitiş ve eşitlik denetimi",
        w: {
          binary_search: "Yalnız var ya da yok der; yerini bildirmez.",
          "lower_bound, denetim yapmadan":
            "50 yoksa 50'den büyük ilk elemanı ya da bitişi verir. Denetlemeden “bulundu” sayılırsa sonuç yanlış olur.",
          "std::sort": "Liste zaten sıralı; sıralamak konumu söylemez.",
        },
        neden: "p != son && *p == 50 ise bulundu; sırası p - bas ile alınır.",
      },
    ],
  },
  "cpp.C22.siralama": {
    kolay: [
      {
        ad: "Seçmeli sıralamanın ilk turu",
        p: "4 2 3 1 dizisine seçmeli sıralama uygulandı (en küçük, başla yer değiştirir). İlk turdan sonra dizi nedir?",
        a: "1 2 3 4",
        w: {
          "1 4 2 3":
            "En küçüğü başa alıp ötekileri kaydırdın. Seçmeli sıralama kaydırmaz, iki elemanın yerini değiştirir.",
          "2 4 3 1":
            "Bu, eklemeli sıralamanın ilk adımıdır: 2, soldaki 4'ün önüne alındı.",
          "2 3 1 4":
            "Bu, komşuları karşılaştıran kabarcık sıralamanın ilk turudur.",
        },
        neden:
          "En küçük 1'dir; baştaki 4 ile yer değiştirir. Bu dizide tek tur rastlantıyla hepsini sıralar.",
      },
      {
        ad: "Kararlı sıralama",
        p: "Aynı puandaki iki öğrencinin listedeki önceki sırası korunmalı. Hangisi bunu garanti eder?",
        a: "std::stable_sort",
        w: {
          "std::sort":
            "Eşit sayılanların sırasını garanti etmez. Küçük bir denemede korunması güvence değildir.",
          "std::binary_search": "Bu bir arama fonksiyonudur, sıralama yapmaz.",
          "Hiçbiri, eşitlerin sırası korunamaz":
            "stable_sort tam bu söz için vardır.",
        },
        neden:
          "Kararlı sıralama, karşılaştırmada eşit çıkan elemanların önceki sırasını değiştirmez.",
      },
      {
        ad: "Sıralıya yakın veri",
        p: "Neredeyse sıralı bir dizide eklemeli sıralama neden hızlıdır?",
        a: "Her eleman yalnız birkaç adım kayar",
        w: {
          "Karşılaştırma yapmadan sıralı olduğunu anlar":
            "Her eleman için en az bir karşılaştırma yapılır; kazanç, kaydırmanın azalmasındadır.",
          "Diziyi yarılara böldüğü için":
            "Yarılara bölen birleştirmeli sıralamadır.",
          "Hızlı değildir, her zaman n² adım yapar":
            "n² en kötü durumdur (ters sıralı dizi). Sıralı dizide yaklaşık n adım yeter.",
        },
        neden: "İç döngü, soldaki eleman büyük olmadığı anda durur.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x + 3,
          "x + 3 başlangıçta öndeydi. İlk turda en küçük olan x başa alınır.",
        ],
        [(x) => x + 1, "x + 1 ikinci en küçüktür; başa x gelir."],
      ],
      [
        [
          (x) => x,
          "x sıralama sonunda 0 indisindedir. a[1] ortadaki değerdir.",
        ],
        [(x) => x + 3, "x + 3 en büyüktür ve sona kayar."],
      ],
      [
        [
          (x) => x + 1,
          "a + 3 son elemanın bir sonrasıdır; üç eleman da sıralanır ve en büyüğü sona gelir.",
        ],
        [(x) => x, "sort küçükten büyüğe sıralar; a[2] en büyüktür."],
      ],
    ],
    tamamla: {
      ad: "Büyükten küçüğe",
      p: "Puanlar büyükten küçüğe sıralansın. Boşluğa karşılaştırma işlecini yaz.",
      kod: (n) =>
        p(
          [],
          [
            `int a[]{${n + 1}, ${n + 6}, ${n}};`,
            "std::sort(a, a + 3, [](int x, int y) { return x ___ y; });",
            'std::cout << a[0] << " " << a[1] << " " << a[2] << "\\n";',
          ],
          "algorithm",
        ),
      kabul: [[">"]],
      cikti: (n) => [`${n + 6} ${n + 1} ${n}`],
      tuzak: [
        {
          blank: 0,
          values: ["<"],
          message: "x < y küçükten büyüğe sıralar; bu zaten varsayılandır.",
        },
        {
          blank: 0,
          values: [">=", "<="],
          message:
            "Eşit elemanlar için true dönmemeli. sort “x kesin önce gelir mi” diye sorar; eşitlikte true demek tanımsız davranışa yol açar.",
        },
      ],
      neden:
        "Karşılaştırıcı “x, y'den önce mi gelmeli” sorusunu yanıtlar. Büyük önce gelecekse x > y.",
    },
    zor: [
      {
        ad: "Eksik tur",
        p: "Dizi tam sıralanmıyor. Hata hangisi?",
        kod: p(
          [],
          [
            "int a[]{3, 2, 1};",
            "for (int i = 0; i < 2; ++i)",
            "    for (int j = 0; j < 1; ++j)",
            "        if (a[j] > a[j + 1]) std::swap(a[j], a[j + 1]);",
            'std::cout << a[0] << " " << a[1] << " " << a[2] << "\\n";',
          ],
          "utility",
        ),
        a: "İç döngü yalnız ilk çifte bakıyor; son eleman hiç karşılaştırılmıyor",
        w: {
          "Dış döngü 3 tur olmalı, iç döngü doğru":
            "Dış döngü kaç tur dönerse dönsün iç döngü yalnız a[0] ile a[1]'e bakar.",
          "a[j + 1] dizinin dışına taşıyor":
            "j en çok 0 olduğu için en çok a[1] okunur. Taşma yok, eksiklik var.",
          "> yerine < yazılmalı":
            "Soldaki büyükse yer değiştirmek küçükten büyüğe sıralar; yön doğrudur.",
        },
        neden: "İç döngü j < 2 - i olmalıdır. Bu hâliyle çıktı 2 3 1 olur.",
      },
      {
        ad: "Yöntem seç",
        p: "Bir milyon kaydı tarihe göre sıralayacaksın; eşit tarihlerde sıra önemli değil. Hangisi uygun?",
        a: "std::sort",
        w: {
          "Kendi seçmeli sıralaman":
            "Yaklaşık n²/2 karşılaştırma yapar: bir milyon kayıtta 500 milyar. Ders için iyidir, bu boyut için değil.",
          "std::stable_sort, çünkü daha doğru sıralar":
            "İkisi de doğru sıralar. Fark yalnız eşitlerin sırasıdır ve burada buna gerek yok.",
          "Kayıtları tek tek std::stack'e koymak":
            "Yığın sıralamaz; yalnız ekleme sırasını ters çevirir.",
        },
        neden:
          "std::sort en kötü durumda da n log n ile sınırlıdır; bir milyon kayıtta yaklaşık 20 milyon karşılaştırma eder.",
      },
    ],
  },
  "cpp.C22.karmasiklik": {
    kolay: [
      {
        ad: "Girdi iki katı",
        p: "O(n²) bir işlem 1000 kayıtta 1 saniye sürüyor. 2000 kayıtta yaklaşık ne kadar sürer?",
        a: "4 saniye",
        w: {
          "2 saniye":
            "Bu doğrusal (O(n)) büyümedir. Karesel büyümede iki kat girdi, 2 × 2 kat iş demektir.",
          "1 saniye": "Süre girdiden bağımsız değildir; bu O(1) olurdu.",
          "1000 saniye":
            "Büyüme oranı girdinin kendisi değil, artış katının karesidir.",
        },
        neden: "Girdi 2 katına çıkınca iş 2² = 4 katına çıkar.",
      },
      {
        ad: "Baskın terim",
        p: "Bir program 3n² + 100n + 500 adım yapıyor. Büyük O gösterimi hangisi?",
        a: "O(n²)",
        w: {
          "O(3n² + 100n + 500)":
            "Büyük O'da sabit çarpanlar ve yavaş büyüyen terimler yazılmaz.",
          "O(n)": "n büyüdükçe n² terimi 100n'yi geçer; büyümeyi o belirler.",
          "O(500)": "500 girdiyle değişmeyen kısımdır; büyümeyi göstermez.",
        },
        neden:
          "n = 1000 için n² terimi 3 000 000, öteki terimler toplam 100 500'dür.",
      },
      {
        ad: "Küçük girdi",
        p: "A yöntemi O(n²), B yöntemi O(n). 5 elemanlı dizide hangisi kesin daha hızlıdır?",
        a: "Büyük O'dan söylenemez, ölçmek gerekir",
        w: {
          "B, çünkü O(n) her zaman daha hızlıdır":
            "Büyük O büyük girdilerdeki büyümeyi anlatır. Küçük girdide sabit çarpanlar belirleyici olabilir.",
          "A, çünkü küçük girdide kareler küçüktür":
            "Olabilir ama kesin değildir; adımların ne kadar sürdüğü bilinmiyor.",
        },
        neden: "Büyük O saniye değil, büyüme biçimi verir.",
      },
    ],
    yanlis: [
      [
        [
          (x) => x + 1,
          "Koşul i < x olduğu için x değeri dahil değildir; 0'dan x - 1'e x tur vardır.",
        ],
        [(x) => x - 1, "0'dan başlayan tur da sayılır."],
      ],
      [
        [
          (x) => 2 * x,
          "İç içe döngülerde turlar toplanmaz, çarpılır: her dış turda x iç tur döner.",
        ],
      ],
      [
        [
          (x) => Math.floor(x / 2),
          "Döngü sayıyı birer değil, her turda yarıya indirir. Tur sayısı çok daha azdır.",
        ],
        [
          (x) => Math.floor(Math.log2(x)) + 1,
          "x 1 olunca koşul x > 1 sağlanmaz; o son tur dönmez.",
        ],
      ],
    ],
    tamamla: {
      ad: "Her çift bir kez",
      p: "Her farklı çift yalnız bir kez sayılsın (0-1 sayıldıysa 1-0 sayılmasın).",
      kod: (n) =>
        p(
          [],
          [
            `int n = ${n + 1};`,
            "int say = 0;",
            "for (int i = 0; i < n; ++i)",
            "    for (int j = ___; j < n; ++j) ++say;",
            'std::cout << say << "\\n";',
          ],
        ),
      kabul: [["i + 1", "1 + i"]],
      cikti: (n) => [String(((n + 1) * n) / 2)],
      tuzak: [
        {
          blank: 0,
          values: ["0"],
          message:
            "Böyle n × n tur döner: her çift iki kez, her eleman da kendisiyle bir kez sayılır.",
        },
        {
          blank: 0,
          values: ["i"],
          message:
            "j = i iken eleman kendisiyle eşleşir; bu bir çift değildir.",
        },
        {
          blank: 0,
          values: ["1"],
          message:
            "Başlangıç i'ye bağlı olmalı. Hep 1'den başlarsa çiftler yine tekrarlanır.",
        },
      ],
      neden:
        "n(n − 1) / 2 tur döner. İş yarıya iner ama büyüme yine O(n²)'dir.",
    },
    zor: [
      {
        ad: "Gizli döngü",
        p: "Tek bir for döngüsü var. v'de n eleman varsa ve hiçbiri tekrar etmiyorsa büyüme nedir?",
        kod: p(
          [],
          [
            "std::vector<int> v{4, 8, 1, 9};",
            "bool tekrar = false;",
            "for (std::size_t i = 0; i < v.size(); ++i)",
            "    if (std::count(v.begin(), v.end(), v[i]) > 1) tekrar = true;",
            'std::cout << (tekrar ? "var" : "yok") << "\\n";',
          ],
          "algorithm",
          "vector",
        ),
        a: "O(n²), çünkü count her turda bütün diziyi gezer",
        w: {
          "O(n), çünkü tek döngü yazılmış":
            "Döngü sayısını görünen for'lardan sayma. Çağrılan fonksiyonun içinde de bir tarama var.",
          "O(1), çünkü dizide 4 eleman var":
            "Buradaki 4 yalnız örnektir. Büyüme, eleman sayısı artınca ne olacağını sorar.",
          "O(log n), çünkü count sıralı arama yapar":
            "count her elemana tek tek bakar; yarıya bölme yoktur.",
        },
        neden:
          "Görülenleri unordered_set'te tutmak aynı işi ortalamada O(n) yapar, karşılığında ek bellek ister.",
      },
      {
        ad: "Süre mi bellek mi",
        p: "Tekrarları bulmak için her sayıyı bir unordered_set'e koyuyorsun. Çift döngüye göre ne değişir?",
        a: "Süre ortalamada O(n)'e iner, ek bellek O(n)'e çıkar",
        w: {
          "Süre de bellek de azalır":
            "Kazanç bedelsiz değildir: görülen sayıların saklanması gerekir.",
          "Süre aynı kalır, bellek azalır":
            "Çift döngü hiç ek bellek istemiyordu; küme kullanınca bellek artar, süre azalır.",
          "En kötü durumda bile süre kesin O(n) olur":
            "Bütün sayılar aynı kovaya düşerse aramalar doğrusal olur. O(n) ortalama durumdur.",
        },
        neden: "Bellek vererek süre kazanmak sık yapılan bir seçimdir.",
      },
    ],
  },
  "cpp.C23.coklu-dosya": {
    kolay: [
      {
        ad: "Başlıkta ne durur",
        p: "ucret fonksiyonu iki .cpp dosyasından çağrılacak. ucret.hpp içine ne yazılır?",
        a: "int ucret(int adet); bildirimi",
        w: {
          "int ucret(int adet) { return adet * 3; } tanımı":
            "Başlığı alan her .cpp aynı fonksiyonu yeniden tanımlar ve bağlama sırasında çift tanım hatası çıkar.",
          '#include "ucret.cpp"':
            "Bu da gövdeyi her dosyaya kopyalar; sonuç yine çift tanımdır.",
          "Hiçbir şey, derleyici fonksiyonu kendisi bulur":
            "Derleyici her .cpp dosyasını ayrı işler ve öteki dosyayı görmez. Bildirim gerekir.",
        },
        neden:
          "Bildirim “böyle bir fonksiyon var” der; gövde tek bir .cpp dosyasında kalır.",
      },
      {
        ad: "Hatayı kim verir",
        p: "ucret bildirildi ve çağrıldı ama gövdesi hiçbir dosyada yok. Hatayı hangi aşama verir?",
        a: "Bağlayıcı (linker)",
        w: {
          Derleyici:
            "Derleyici bildirimi görünce çağrıyı kabul eder; gövdenin başka dosyada olduğunu varsayar.",
          "Program çalışırken işletim sistemi":
            "Çalıştırılabilir dosya hiç oluşmaz; iş çalışmaya kadar gelmez.",
          "Ön işlemci":
            "Ön işlemci #include ve #define ile metin düzenler; fonksiyonları tanımaz.",
        },
        neden:
          "“Çözümlenmemiş dış simge” iletisi bağlayıcıdan gelir: çağrı var, tanım yok.",
      },
      {
        ad: "Başlık koruması",
        p: "#pragma once ya da #ifndef koruması neyi önler?",
        a: "Başlığın aynı .cpp içinde iki kez eklenmesini",
        w: {
          "Başlığın iki ayrı .cpp dosyasında kullanılmasını":
            "Her .cpp ayrı derlenir ve başlığı alabilmelidir; koruma her birinde baştan başlar.",
          "Fonksiyonun iki .cpp dosyasında tanımlanmasını":
            "Bunu koruma değil, tek tanım kuralı yasaklar; hata bağlamada çıkar.",
          "Başlığın değiştirilmesini": "Koruma dosyaya erişimi kısıtlamaz.",
        },
        neden:
          "Aynı yapı bir .cpp içinde iki kez tanımlanırsa derleme hatası olur; koruma bunu önler.",
      },
    ],
    yanlis: [
      [[(x) => x + 3, "Gövde 3 eklemez, 3 ile çarpar: adet * 3."]],
      [
        [
          (x) => 3 * x,
          "Çağrılan ucret değil ek fonksiyonudur; o yalnız 2 ekler.",
        ],
        [(x) => 2 * x, "ek, tutarı 2 ile çarpmaz; 2 ekler."],
      ],
      [
        [
          (x) => 3 * (x + 2),
          "Önce içteki çağrı çalışır: ucret(x) bulunur, sonra 2 eklenir.",
        ],
        [(x) => 3 * x, "Dıştaki ek çağrısının 2 eklemesini atladın."],
      ],
    ],
    tamamla: {
      ad: "Başlıkta tanım",
      p: "Küçük bir fonksiyonun gövdesi başlıkta duracak ve birden çok .cpp bu başlığı alacak. Bütün dosyalar aynı tek fonksiyonu kullanacak. Çift tanıma izin vermekten başka anlam katmayan sözcüğü yaz.",
      kod: (n) =>
        p(
          ["// kdv.hpp", "___ int kdvEkle(int tutar) { return tutar + 2; }"],
          [`std::cout << kdvEkle(${n}) << "\\n";`],
        ),
      kabul: [["inline"]],
      cikti: (n) => [String(n + 2)],
      tuzak: [
        {
          blank: 0,
          values: ["static"],
          message:
            "static de bağlanır ama her .cpp kendi ayrı kopyasını taşır. Başlıktaki ortak fonksiyon için beklenen inline'dır.",
        },
        {
          blank: 0,
          values: ["extern"],
          message:
            "extern başka yerdeki tanımı duyurur. Gövdeli fonksiyonda çift tanımı önlemez.",
        },
        {
          blank: 0,
          values: ["constexpr"],
          message:
            "constexpr fonksiyon kendiliğinden inline sayılır, yani çalışır; ama burada amacı doğrudan söyleyen sözcük inline'dır.",
        },
      ],
      neden:
        "inline, aynı tanımın birden çok derleme biriminde bulunmasına izin verir. Çağrının yerine açılması ayrı bir konudur.",
    },
    zor: [
      {
        ad: "Bildirim uyuşmazlığı",
        p: "Bildirim ucret(int), tanım ise başka dosyada ucret(long) olarak yazılmış. main.cpp ucret(5) çağırıyor. Ne olur?",
        a: "Derlenir ama bağlanmaz; ucret(int) gövdesi yoktur",
        w: {
          "Çalışır, int kendiliğinden long'a dönüşür":
            "Dönüşüm, derleyici iki fonksiyonu birlikte görseydi olurdu. main.cpp yalnız ucret(int) bildirimini görür.",
          "main.cpp derlenmez":
            "main.cpp kendi içinde tutarlıdır: bildirim var, çağrı ona uyuyor.",
          "Program açılınca hata verir":
            "Çalıştırılabilir dosya oluşmaz; hata bağlamada çıkar.",
        },
        neden:
          "Farklı parametre türü C++'ta farklı fonksiyondur. Tanımın bulunduğu dosya da başlığı alırsa bu tür farkları bulmak kolaylaşır.",
      },
      {
        ad: "Eksik bildirim",
        p: "Bu program neden derlenmez?",
        kod: [
          "#include <iostream>",
          "",
          "int main() {",
          '    std::cout << ucret(4) << "\\n";',
          "    return 0;",
          "}",
          "",
          "int ucret(int adet) { return adet * 3; }",
        ],
        hatali: "derleme",
        a: "Çağrıdan önce ucret bildirilmemiş",
        w: {
          "Bir dosyada main'den sonra fonksiyon yazılamaz":
            "Yazılabilir. Yukarıya int ucret(int); bildirimi eklemek yeterlidir.",
          "ucret inline olmadığı için main onu göremez":
            "inline görünürlüğü değil, çoklu tanımı ilgilendirir.",
          "Gövde bulunamadığı için bağlayıcı hata verir":
            "Gövde aynı dosyada var. Hata daha erken, derleyici çağrı satırına geldiğinde çıkar.",
        },
        neden:
          "Derleyici dosyayı yukarıdan aşağıya okur; adı kullanmadan önce görmek ister.",
      },
    ],
  },
  "cpp.C23.tanimsiz-davranis": {
    kolay: [
      {
        ad: "Bir kez çalıştı",
        p: "Dizi sınırını aşan bir program denemede doğru sonuç verdi. Ne söylenebilir?",
        a: "Hiçbir güvence yoktur, hata sürüyor",
        w: {
          "Program doğrudur, çünkü çalıştı":
            "Tanımsız davranışta doğru görünen sonuç da olasıdır. Başka bir derleyici ya da ayarda değişebilir.",
          "Hata yalnız başka bilgisayarda çıkar":
            "Aynı bilgisayarda da çıkabilir; komşu bellekteki veri değişince sonuç değişir.",
          "Derleyici hatayı kendisi düzeltti":
            "Derleyici bu hatayı bildirmek zorunda bile değildir, düzeltmez.",
        },
        neden:
          "Standart bu durum için hiçbir sonuç vaat etmez; tek deneme kanıt sayılmaz.",
      },
      {
        ad: "Hangisi tanımsız",
        p: "int a = 2147483647; (int'in en büyük değeri) için hangisi tanımsız davranıştır?",
        a: "a + 1",
        w: {
          "a - 1": "Sonuç int aralığındadır; sorun yok.",
          "a / 2": "Bölme sonucu küçülür, taşma olmaz.",
          "a == 2147483647": "Karşılaştırma değer üretirken taşmaz.",
        },
        neden:
          "İşaretli tam sayı taşması tanımsızdır. İşaretsiz türlerde ise değer başa sarar ve bu tanımlıdır.",
      },
      {
        ad: "Geçerli indis",
        p: "std::array<int, 3> a için güvenle okunabilecek en büyük indis hangisidir?",
        a: "2",
        w: {
          "3": "3 eleman sayısıdır. İndis 0'dan başladığı için son eleman 2'dir.",
          "4": "Dizide o kadar eleman yok; a[4] sınır dışıdır.",
        },
        neden:
          "a[3] derlenir ama tanımsız davranıştır. a.at(3) ise denetler ve istisna atar.",
      },
    ],
    yanlis: [
      [
        [
          (x) => 4 + x,
          "Dizide 3 eleman var. x 3 ya da büyükse eleman okunmaz, 0 seçilir.",
        ],
        [
          (x) => (x >= 3 ? 6 : 4 + x),
          "Son eleman kendiliğinden seçilmez; sınır dışında yazılan yedek değer 0'dır.",
        ],
        [
          () => 0,
          "x burada 0, 1 ya da 2'dir; bu indisler geçerlidir ve eleman okunur.",
        ],
      ],
      [
        [
          (x) => x,
          "x en büyük int değeri değil; ilk koşul yanlış olur ve toplama yapılır.",
        ],
      ],
      [
        [
          (x) => (x % 2 ? 0 : x),
          "Koşulu ters okudun: x tekse kalan 1'dir ve adres alınır.",
        ],
      ],
    ],
    tamamla: {
      ad: "Sınırı denetle",
      p: "Geçersiz indiste eleman okunmasın. Boşluğa karşılaştırma işlecini yaz.",
      kod: (n) =>
        p(
          [],
          [
            `std::array<int, 3> a{${n}, ${n + 1}, ${n + 2}};`,
            "for (std::size_t i : {std::size_t{2}, std::size_t{3}})",
            '    std::cout << (i ___ a.size() ? a[i] : -1) << "\\n";',
          ],
          "array",
          "cstddef",
        ),
      kabul: [["<"]],
      cikti: (n) => [String(n + 2), "-1"],
      tuzak: [
        {
          blank: 0,
          values: ["<="],
          message:
            "i = 3 iken 3 <= 3 doğrudur ve a[3] okunur. Bir fazla sayma en sık görülen sınır hatasıdır.",
        },
        {
          blank: 0,
          values: ["!="],
          message:
            "i = 3'ü yakalar ama 4 ve üstünü geçirir; sınır denetimi olarak eksiktir.",
        },
        {
          blank: 0,
          values: [">", ">="],
          message:
            "Bu, geçerli indisleri eler ve yalnız geçersiz olanları okur.",
        },
      ],
      neden: "Geçerli indisler 0 ile size() - 1 arasındadır; yani i < size().",
    },
    zor: [
      {
        ad: "Geç kalan denetim",
        p: "Bu programı çalıştırmadan incele. Taşma denetimi neden işe yaramaz?",
        kod: p(
          [
            "int artir(int x) {",
            "    int y = x + 1;",
            "    if (y < x) return x;",
            "    return y;",
            "}",
          ],
          ['std::cout << artir(std::numeric_limits<int>::max()) << "\\n";'],
          "limits",
        ),
        hatali: "davranis",
        a: "Taşma denetimden önce oluyor; derleyici y < x koşulunu silebilir",
        w: {
          "İşe yarar; taşınca y eksi olur ve koşul yakalar":
            "Başa sarma işaretli int için güvence altında değildir. Derleyici taşma olmayacağını varsayabilir.",
          "y < x yerine y <= x yazılmalıydı":
            "İşleç değişse de toplama daha önce yapılmış olur; sorun sıradadır.",
          "numeric_limits yalnız işaretsiz türlerle çalışır":
            "int için de çalışır ve en büyük değeri verir.",
        },
        neden:
          "Doğru sıra: önce if (x == std::numeric_limits<int>::max()) ile sor, sonra topla.",
      },
      {
        ad: "Güvenli seçim",
        p: "Kullanıcının girdiği indisle vector okuyacaksın. Hatalı indiste programın tanımlı bir tepki vermesi gerekiyor. Hangisi uygun?",
        a: "v.at(i) kullanıp istisnayı yakalamak",
        w: {
          "v[i] okuyup sonucun mantıklı olup olmadığına bakmak":
            "Hatalı okuma zaten yapılmış olur; sonuca bakmak tanımsız davranışı geri almaz.",
          "v[i] çevresine try/catch koymak":
            "Köşeli ayraç istisna atmaz; yakalanacak bir şey oluşmaz.",
          "Programı birkaç hatalı girişle deneyip sorun çıkmadığını görmek":
            "Deneme yalnız o andaki belleği gösterir; tanımsız davranışın yokluğunu kanıtlamaz.",
        },
        neden:
          "at() sınırı denetler ve std::out_of_range atar. Önceden i < v.size() diye sormak da uygundur.",
      },
    ],
  },
  "cpp.C23.kod-duzeni": {
    kolay: [
      {
        ad: "Adlandırma",
        p: "Kuruş cinsinden sepet toplamını döndüren fonksiyon için en açıklayıcı ad hangisi?",
        a: "sepetToplamiKurus",
        w: {
          hesapla:
            "Neyi hesapladığını söylemez; çağıran gövdeyi okumak zorunda kalır.",
          st: "Kısaltma yalnız yazan kişiye açıktır.",
          sepetToplami:
            "Neyi verdiğini söyler ama birimi gizler; kuruş ile lira karışabilir.",
        },
        neden:
          "Ad hem sonucu hem birimi söylerse yanlış kullanım çağrı satırında görünür.",
      },
      {
        ad: "Yararlı yorum",
        p: "Hangi yorum koda bilgi ekler?",
        a: "// Banka 5 kuruşa yuvarlıyor, bu yüzden önce kuruşa çevrilir",
        w: {
          "// i'yi bir artır":
            "Kodun söylediğini yineler; ++i zaten bunu anlatır.",
          "// döngü başlıyor": "for satırı görünürken yeni bilgi vermez.",
          "// burası önemli":
            "Neden önemli olduğu yazmıyor; okuyan ne yapacağını bilemez.",
        },
        neden: "İyi yorum “ne”yi değil “neden”i açıklar.",
      },
      {
        ad: "Fonksiyonu bölme",
        p: "Bir fonksiyon dosyayı okuyor, ortalamayı buluyor ve sonucu ekrana yazıyor. Neden bölünmeli?",
        a: "Hesap, dosya ve ekran olmadan sınanabilsin diye",
        w: {
          "Kısa fonksiyonlar her zaman daha hızlı çalıştığı için":
            "Bölmenin amacı hız değildir; okunabilirlik ve sınanabilirliktir.",
          "Bir fonksiyonda birden çok satır olması yasak olduğu için":
            "Böyle bir kural yoktur. Ölçü satır sayısı değil, fonksiyonun tek bir işi olmasıdır.",
          "Bölünmezse derlenmediği için":
            "Derlenir ve çalışır; sorun ilerideki değişikliklerde çıkar.",
        },
        neden:
          "ortalama(sayilar) ayrı olursa ekranda da raporda da kullanılabilir, dosyasız sınanabilir.",
      },
    ],
    yanlis: [
      [[(x) => x + 3, "Birim fiyat adetle toplanmaz, çarpılır."]],
      [
        [() => 2, "Eşik 5'tir. x bundan küçükse indirim 0 olur."],
        [() => 0, "Koşul >= olduğu için 5 ve üstü indirim alır."],
      ],
      [
        [
          (x) => 3 * x,
          "Bu brüt tutar. 5 ve üstü adette 2 kuruş indirim düşülür.",
        ],
        [
          (x) => 3 * x - 2,
          "İndirim yalnız 5 ve üstünde uygulanır; burada 0'dır.",
        ],
      ],
    ],
    tamamla: {
      ad: "Büyülü sayıyı adlandır",
      p: "Koddaki anlamı belirsiz sayıya ad verildi. Hesapta sayı yerine bu adı kullan.",
      kod: (n) =>
        p(
          [
            "constexpr int kargoKurus = 250;",
            "int toplamKurus(int urunKurus) { return urunKurus + ___; }",
          ],
          [`std::cout << toplamKurus(${n * 100}) << "\\n";`],
        ),
      kabul: [["kargoKurus"]],
      cikti: (n) => [String(n * 100 + 250)],
      tuzak: [
        {
          blank: 0,
          values: ["250"],
          message:
            "Sonuç aynı olur ama kargo ücreti değişince iki yeri düzeltmen gerekir; biri unutulabilir.",
        },
        {
          blank: 0,
          values: ["urunKurus"],
          message: "Bu, ürün tutarını iki kez toplar; kargo eklenmez.",
        },
      ],
      neden: "Adlı sabit hem anlamı söyler hem değişikliği tek satıra indirir.",
    },
    zor: [
      {
        ad: "Birim karışıklığı",
        p: "Program derlenip çalışıyor ama 2 adet üründe de indirim uygulanıyor. Hata nerede?",
        kod: p(
          [
            "int tutarKurus(int adet) { return adet * 3; }",
            "int indirimKurus(int adet) { return adet >= 5 ? 2 : 0; }",
          ],
          [
            "int adet = 2;",
            "int tutar = tutarKurus(adet);",
            'std::cout << tutar - indirimKurus(tutar) << "\\n";',
          ],
        ),
        a: "indirimKurus'a adet yerine tutar verilmiş",
        w: {
          "Eşik >= yerine > olmalıydı":
            "2 adet her iki koşulda da eşik altındadır. Sorun eşikte değil, gönderilen değerdedir.",
          "tutarKurus çarpma yerine toplama yapmalı":
            "2 adet × 3 kuruş = 6 kuruş doğrudur.",
          "İndirim iki kez çıkarılıyor":
            "Çıkarma tek kez yapılıyor; yanlış olan indirimin hak edilmemiş olmasıdır.",
        },
        neden:
          "İki değer de int olduğu için derleyici uyarmaz. Doğrusu indirimKurus(adet).",
      },
      {
        ad: "Yinelenen kural",
        p: "KDV hesabı üç ayrı fonksiyonda aynı formülle yazılmış. Oran değişti. En sağlam düzeltme hangisi?",
        a: "Formülü tek fonksiyona taşıyıp üç yerden onu çağırmak",
        w: {
          "Üç yerdeki oranı da elle değiştirmek":
            "Bugün çalışır; bir sonraki değişiklikte biri unutulursa toplamlar tutmaz.",
          "Her yere hangi oranın geçerli olduğunu yorum olarak yazmak":
            "Yorum hesabı değiştirmez ve kodla uyumu bozulabilir.",
          "Üç fonksiyonu tek büyük fonksiyonda birleştirmek":
            "Yineleme biter ama ayrı işler birbirine karışır; her biri tek başına kullanılamaz.",
        },
        neden:
          "Bir kuralın tek bir yeri olursa değişiklik de tek yerde yapılır.",
      },
    ],
  },
};
