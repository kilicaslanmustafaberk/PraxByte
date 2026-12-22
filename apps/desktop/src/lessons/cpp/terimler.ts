/** C19–C23 derslerinin ikinci ve sonraki terimleri: [Türkçe, İngilizce, anlam]. Anahtar konu kimliğidir. */
export const EK_TERIMLER: Record<string, [string, string, string][]> = {
  "cpp.C19.raii": [
    [
      "Yıkıcı",
      "destructor",
      "Nesnenin ömrü bitince kendiliğinden çağrılan fonksiyondur; RAII'de kaynağı geri verir.",
    ],
    [
      "Yığın çözülmesi",
      "stack unwinding",
      "İstisna yakalayıcısına giderken aradaki yerel nesnelerin ters sırayla yıkılmasıdır.",
    ],
  ],
  "cpp.C19.akilli-pointerlar": [
    [
      "Tek sahipli işaretçi",
      "unique_ptr",
      "Nesnenin yalnız bir sahibi olur; kopyalanamaz, sahipliği taşınabilir.",
    ],
    [
      "Ortak sahipli işaretçi",
      "shared_ptr",
      "Aynı nesneyi birden çok sahip tutar; son sahip bırakınca nesne yıkılır.",
    ],
  ],
  "cpp.C19.tasima": [
    [
      "Sağ değer referansı",
      "rvalue reference",
      "T&& biçiminde yazılır; içeriği devralınabilecek bir nesneye bağlanır.",
    ],
    [
      "Taşıma kurucusu",
      "move constructor",
      "Yeni nesneyi, kaynağın içindeki varlıkları devralarak kurar.",
    ],
  ],
  "cpp.C19.sifir-uc-bes": [
    [
      "Yüzeysel kopya",
      "shallow copy",
      "Adresin kopyalanıp gösterilen verinin ortak kalmasıdır; iki sahip aynı belleği silmeye kalkabilir.",
    ],
    [
      "Beş kuralı",
      "Rule of Five",
      "Yıkıcı, iki kopya ve iki taşıma işleminden biri elle yazılıyorsa beşini birlikte düşünme ilkesidir.",
    ],
  ],
  "cpp.C20.auto": [
    [
      "Statik tür",
      "static type",
      "Derleme sırasında belli olan ve sonradan değişmeyen türdür; auto da böyle bir tür verir.",
    ],
    [
      "Bildirilen tür",
      "decltype",
      "Bir adın ya da ifadenin türünü, değerini hesaplamadan veren işleçtir.",
    ],
  ],
  "cpp.C20.structured-binding": [
    [
      "Çift",
      "pair",
      "first ve second adlı iki üyesi olan hazır türdür; map öğeleri de çifttir.",
    ],
  ],
  "cpp.C20.constexpr-consteval": [
    [
      "Derleme zamanı",
      "compile time",
      "Programın çalışmadığı, derleyicinin kodu çevirdiği andır; sabit ifadeler burada hesaplanabilir.",
    ],
    [
      "Anlık fonksiyon",
      "immediate function",
      "consteval ile yazılan ve her çağrısı derlemede sonuç vermek zorunda olan fonksiyondur.",
    ],
  ],
  "cpp.C20.span-string-view": [
    [
      "Sahip olmayan erişim",
      "non-owning access",
      "Veriyi saklamadan okumak ya da yazmaktır; asıl veri görünümden uzun yaşamalıdır.",
    ],
    [
      "Alt aralık",
      "subspan",
      "Bir görünümün belli bir indisten başlayan parçasıdır; veri kopyalanmaz.",
    ],
  ],
  "cpp.C20.cpp23": [
    [
      "İsteğe bağlı değer",
      "optional",
      "Ya bir değer tutar ya da boştur; değerin neden bulunmadığını söylemez.",
    ],
    [
      "Yedek değer",
      "fallback value",
      "Asıl değer yoksa kullanılan değerdir; value_or ile verilir.",
    ],
  ],
  "cpp.C21.bagli-liste": [
    [
      "Bağlı liste",
      "linked list",
      "Her öğesi bir sonrakini gösteren düğümlerden oluşan dizilimdir; indisle doğrudan erişim yoktur.",
    ],
    ["Baş", "head", "Listenin ilk düğümüdür; bütün zincire buradan ulaşılır."],
  ],
  "cpp.C21.yigin-kuyruk": [
    [
      "Son giren ilk çıkar",
      "LIFO",
      "En son eklenen öğenin ilk çıkarıldığı düzendir; yığın böyle çalışır.",
    ],
    [
      "İlk giren ilk çıkar",
      "FIFO",
      "En önce eklenen öğenin ilk çıkarıldığı düzendir; kuyruk böyle çalışır.",
    ],
  ],
  "cpp.C21.agac-temelleri": [
    ["Kök", "root", "Ağacın en üstündeki, üst düğümü olmayan düğümdür."],
    ["Yaprak", "leaf", "Çocuğu olmayan düğümdür."],
  ],
  "cpp.C21.karma-tablo": [
    [
      "Kova",
      "bucket",
      "Karma değeri aynı yere düşen kayıtların tutulduğu bölümdür.",
    ],
    [
      "Çakışma",
      "collision",
      "Farklı anahtarların aynı kovaya düşmesidir; kayıtlar anahtar eşitliğiyle ayrılır.",
    ],
  ],
  "cpp.C22.arama": [
    [
      "Doğrusal arama",
      "linear search",
      "Öğelere baştan sona tek tek bakmaktır; sıralı veri istemez.",
    ],
    [
      "İkili arama",
      "binary search",
      "Sıralı aralığı her adımda yarıya indirerek aramaktır.",
    ],
  ],
  "cpp.C22.siralama": [
    [
      "Kararlı sıralama",
      "stable sort",
      "Eşit sayılan öğelerin ilk sırasını koruyan sıralamadır; std::sort bunu garanti etmez.",
    ],
    [
      "Yer değiştirme",
      "swap",
      "İki öğenin değerlerini karşılıklı değiştirmektir.",
    ],
  ],
  "cpp.C22.karmasiklik": [
    [
      "En kötü durum",
      "worst case",
      "Aynı boyuttaki girdiler arasında en çok işlem gerektirendir.",
    ],
    [
      "Amorti edilmiş maliyet",
      "amortized cost",
      "Uzun bir işlem dizisinin toplam maliyetinin işlem başına düşen payıdır.",
    ],
  ],
  "cpp.C23.coklu-dosya": [
    [
      "Başlık dosyası",
      "header file",
      "Bildirimlerin tutulduğu ve #include ile eklenen dosyadır.",
    ],
    [
      "Tek tanım kuralı",
      "One Definition Rule",
      "Sıradan bir fonksiyonun bütün programda tek tanımı olmasını ister.",
    ],
  ],
  "cpp.C23.tanimsiz-davranis": [
    [
      "Belirtilmemiş davranış",
      "unspecified behavior",
      "Standardın izin verdiği birkaç sonuçtan hangisinin seçildiği söylenmeyen durumdur.",
    ],
    [
      "Uygulamaya bağlı davranış",
      "implementation-defined behavior",
      "Seçimi derleyicinin yaptığı ve belgelediği davranıştır; char türünün işaretli olması gibi.",
    ],
  ],
  "cpp.C23.kod-duzeni": [
    [
      "Açıklayıcı ad",
      "meaningful name",
      "Değerin ne olduğunu ve birimini söyleyen addır; tutarKurus gibi.",
    ],
    [
      "Sınır değeri",
      "boundary value",
      "Koşulun sonucunun değiştiği değerdir; eşiğin iki yanı ayrıca denenir.",
    ],
  ],
};
