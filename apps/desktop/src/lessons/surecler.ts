import { cev } from "../dil/index.ts";
/**
 * Süreç görselleri (0.9.9): bellek ya da devre görseline uymayan derslerde, işin hangi aşamalardan geçtiğini adım
 * adım gösterir. Kutular sabittir; her adım yalnız değişen kutuların içeriğini yazar ve o kutular vurgulanır.
 * Yalnız konu bir süreçse eklenir; süs olarak çizim yapılmaz. Metinler hazır anlatımdır, kod burada çalıştırılmaz.
 */
export interface Surec {
  ders: string;
  baslik: string;
  /** Kutunun kimliği ve adı; soldan sağa sıralanır. */
  kutular: [id: string, ad: string][];
  /** Anlatım ve bu adımda değişen kutular. Boş metin kutuyu boşaltır. */
  adimlar: [metin: string, degisen: Record<string, string>][];
}

export const SURECLER: Surec[] = [
  {
    ders: "python.p00-python-nedir",
    baslik: cev("Dosyadan ekrana: yorumlayıcının yolu"),
    kutular: [
      ["dosya", cev("kahve.py dosyası")],
      ["yorumlayici", cev("Yorumlayıcı")],
      ["ekran", cev("Ekran")],
    ],
    adimlar: [
      [
        cev(
          "Program önce yalnız bir metindir. Kendi başına hiçbir şey yapmaz.",
        ),
        { dosya: 'print("Su kaynadı")\nprint("Afiyet olsun")' },
      ],
      [
        cev(
          "Yorumlayıcı dosyanın tamamını okur ve yazımını denetler. Yazım hatası varsa hiçbir satır çalışmaz.",
        ),
        { yorumlayici: cev("yazım: doğru") },
      ],
      [
        cev("Birinci satır çalışır ve sonucu ekrana gelir."),
        { yorumlayici: 'print("Su kaynadı")', ekran: "Su kaynadı" },
      ],
      [
        cev("Sonra ikinci satıra geçilir. Sıra hep yukarıdan aşağıyadır."),
        {
          yorumlayici: 'print("Afiyet olsun")',
          ekran: "Su kaynadı\nAfiyet olsun",
        },
      ],
      [
        cev("Çalışacak satır kalmadı; program biter."),
        { yorumlayici: cev("bitti") },
      ],
    ],
  },
  {
    ders: "python.p00-hata-okuma",
    baslik: cev("Hata iletisi hangi sırayla okunur?"),
    kutular: [
      ["ileti", cev("Ekrandaki ileti")],
      ["bul", cev("Buradan öğrendiğin")],
      ["yap", cev("Yapacağın")],
    ],
    adimlar: [
      [
        cev(
          "Program üçüncü satırda durdu. İleti kalabalık görünür ama okunacak üç yer vardır.",
        ),
        {
          ileti:
            "Traceback (most recent call last):\n  File \"main.py\", line 3, in <module>\n    print(toplm)\nNameError: name 'toplm' is not defined",
        },
      ],
      [
        cev("Önce en alttaki satırın başına bak: hatanın türü orada yazar."),
        { bul: cev("NameError: bu adda bir şey yok") },
      ],
      [
        cev("Aynı satırın devamı ayrıntıyı verir: bulunamayan ad toplm."),
        { bul: cev("aranan ad: toplm") },
      ],
      [
        cev("Şimdi üstteki satıra bak: dosya ve satır numarası orada."),
        { bul: cev("main.py, 3. satır"), yap: cev("3. satıra git") },
      ],
      [
        cev(
          "O satırdaki adı, değişkeni oluşturduğun satırla karşılaştır. Harf eksik.",
        ),
        { yap: "toplm → toplam" },
      ],
    ],
  },
  {
    ders: "python.p06-modul-ve-import",
    baslik: cev("import hesap yazınca ne olur?"),
    kutular: [
      ["program", cev("Çalışan satır")],
      ["dosya", "hesap.py"],
      ["modul", cev("Bellekteki modül")],
      ["ad", cev("Programdaki adlar")],
    ],
    adimlar: [
      [
        cev("Program import satırına geldi. Henüz hesap diye bir ad yok."),
        { program: "import hesap", dosya: "KDV = 0.2\ndef kdvli(t): …" },
      ],
      [
        cev(
          "Python hesap.py dosyasını arar ve baştan sona bir kez çalıştırır.",
        ),
        { modul: "KDV = 0.2\nkdvli = <function>" },
      ],
      [
        cev(
          "Sonra programda modülü gösteren tek bir ad oluşur. KDV doğrudan görünmez.",
        ),
        { ad: "hesap" },
      ],
      [
        cev("Modülün içindekine nokta ile ulaşılır."),
        { program: "hesap.kdvli(50)", modul: "KDV = 0.2\nkdvli(50) → 60.0" },
      ],
      [
        cev(
          "Aynı modül ikinci kez import edilirse dosya yeniden çalışmaz; bellekteki kullanılır.",
        ),
        { program: "import hesap", modul: "KDV = 0.2\nkdvli = <function>" },
      ],
    ],
  },
  {
    ders: "python.p07-klasor-ve-yol",
    baslik: cev("Yol nesnesi ile dosyanın kendisi"),
    kutular: [
      ["kod", cev("Çalışan satır")],
      ["yol", cev("Path nesnesi")],
      ["disk", cev("Diskteki klasör")],
    ],
    adimlar: [
      [
        cev("Path yalnız bir adres tutar. Diskte henüz bir şey oluşmadı."),
        {
          kod: 'k = Path("veri")',
          yol: "veri",
          disk: cev("(veri klasörü yok)"),
        },
      ],
      [
        cev("mkdir klasörü gerçekten oluşturur."),
        { kod: "k.mkdir(exist_ok=True)", disk: "veri/" },
      ],
      [
        cev("/ işareti adresi uzatır; dosya yine oluşmaz."),
        { kod: 'd = k / "a.txt"', yol: "veri/a.txt" },
      ],
      [
        cev("write_text dosyayı oluşturur ve içine yazar."),
        { kod: 'd.write_text("a.txt")', disk: "veri/\n  a.txt" },
      ],
      [
        cev("Adresin parçaları diske bakmadan okunur."),
        { kod: "d.stem, d.suffix, d.parent.name", yol: "a   .txt   veri" },
      ],
    ],
  },
  {
    ders: "python.p09-itertools-ve-with",
    baslik: cev("groupby neden önce sıralama ister?"),
    kutular: [
      ["gelen", cev("Gelen öğe")],
      ["acik", cev("Açık grup")],
      ["biten", cev("Biten gruplar")],
    ],
    adimlar: [
      [
        cev("Liste sıralı değil: 9A, 9B, 9A. İlk öğe yeni bir grup açar."),
        { gelen: "9A 80", acik: "9A: 80" },
      ],
      [
        cev("9B geldi; ölçüt değişti. 9A grubu kapanır, 9B grubu açılır."),
        { gelen: "9B 60", acik: "9B: 60", biten: "9A" },
      ],
      [
        cev(
          "Yeniden 9A geldi. groupby eski gruba dönmez, ikinci bir 9A grubu açar.",
        ),
        { gelen: "9A 90", acik: "9A: 90", biten: "9A\n9B" },
      ],
      [
        cev("Sonuçta üç grup çıkar; 9A ikiye bölünür."),
        { gelen: "", acik: "", biten: "9A\n9B\n9A" },
      ],
      [
        cev(
          "Aynı listeyi önce sıralarsan 9A’lar yan yana gelir ve tek grupta kalır.",
        ),
        { gelen: "9A 80, 9A 90, 9B 60", biten: "9A: 80 90\n9B: 60" },
      ],
    ],
  },
  {
    ders: "python.p10-unittest",
    baslik: cev("Test çalıştırıcı sırayla ne yapar?"),
    kutular: [
      ["bul", cev("Bulunan testler")],
      ["calisan", cev("Çalışan test")],
      ["sonuc", cev("Sonuç")],
    ],
    adimlar: [
      [
        cev(
          "Çalıştırıcı sınıfta adı test ile başlayan yöntemleri bulur ve ada göre sıralar.",
        ),
        { bul: "test_tam\ntest_yirmi", sonuc: cev("0 çalıştı") },
      ],
      [
        cev(
          "Her test için önce setUp çalışır, sonra testin kendisi. Testler birbirinin değişkenlerini görmez.",
        ),
        { calisan: "setUp()\ntest_tam()" },
      ],
      [cev("Denetim tuttu; test geçti sayılır."), { sonuc: "test_tam ✓" }],
      [
        cev(
          "İkinci testte beklenen 160, gelen 150 olsun. Denetim tutmaz ve bu test orada durur.",
        ),
        {
          calisan: "setUp()\ntest_yirmi()",
          sonuc: "test_tam ✓\ntest_yirmi ✗ 150 != 160",
        },
      ],
      [
        cev(
          "Bir testin kalması ötekileri durdurmaz. Sonunda kaç testin çalıştığı ve kaçının kaldığı yazılır.",
        ),
        { calisan: "", sonuc: "Ran 2 tests\nFAILED (failures=1)" },
      ],
    ],
  },
  {
    ders: "python.p11-otomasyon-betigi",
    baslik: cev("Betiğin üç bölümü: oku, işle, yaz"),
    kutular: [
      ["oku", "oku()"],
      ["isle", "ozetle()"],
      ["yaz", "rapor()"],
    ],
    adimlar: [
      [
        cev(
          "oku dosyaya dokunan tek bölümdür. Her satırı bir sözlüğe çevirir.",
        ),
        { oku: "market 120.5\nulaşım 40\nmarket 30" },
      ],
      [
        cev(
          "ozetle yalnız listeyi alır; dosyayı bilmez. İlk satırda market toplamı oluşur.",
        ),
        { isle: "market: 120.5" },
      ],
      [
        cev(
          "Sonraki satırlar eklenir. Aynı tür yeniden gelince toplamı büyür.",
        ),
        { isle: "market: 150.5\nulaşım: 40.0" },
      ],
      [
        cev(
          "rapor sözlüğü metne çevirir. Çıktının biçimi değişirse yalnız bu bölüm değişir.",
        ),
        { yaz: "market    150.50\nulaşım     40.00" },
      ],
      [
        cev(
          "Test yazarken ozetle’ye elle yazılmış bir liste verirsin; dosya gerekmez.",
        ),
        {
          oku: cev("(testte kullanılmaz)"),
          isle: '[{"tur": "a", "tutar": "5"}]\n→ {"a": 5.0}',
          yaz: "",
        },
      ],
    ],
  },
  {
    ders: "c.k00-c-nedir",
    baslik: cev("Aynı kaynak, farklı işlemciler"),
    kutular: [
      ["kaynak", cev("merhaba.c (senin yazdığın)")],
      ["derleyici", cev("Derleyici")],
      ["program", cev("Makine kodu")],
    ],
    adimlar: [
      [
        cev("C kaynağı işlemcinin anlamadığı düz bir metindir."),
        { kaynak: "int main(void) {\n    return 0;\n}" },
      ],
      [
        cev(
          "Derleyici, Intel ve AMD işlemciler için bu metni onların komutlarına çevirir.",
        ),
        { derleyici: cev("hedef: x86-64"), program: "xor eax, eax\nret" },
      ],
      [
        cev(
          "Telefon işlemcisi başka komutlar kullanır. Kaynak değişmez; yalnız yeniden derlenir.",
        ),
        { derleyici: cev("hedef: ARM64"), program: "mov w0, #0\nret" },
      ],
      [
        cev(
          "PraxByte laboratuvarı programı WebAssembly adlı kapalı bir makine için derler. Bu yüzden dosyalarına ulaşamaz.",
        ),
        { derleyici: cev("hedef: WebAssembly"), program: "i32.const 0" },
      ],
    ],
  },
  {
    ders: "c.k00-derleme",
    baslik: cev("Kaynak dosyadan çalışan programa"),
    kutular: [
      ["on", cev("1. Önişlemci")],
      ["derle", cev("2. Derleyici")],
      ["bagla", cev("3. Bağlayıcı")],
      ["calis", cev("4. Çalıştırma")],
    ],
    adimlar: [
      [
        cev(
          "Önişlemci # ile başlayan satırları uygular: #include yerine başlık dosyasının metni gelir.",
        ),
        { on: "#include <stdio.h>\n→ int printf(const char *, …);" },
      ],
      [
        cev(
          "Derleyici genişlemiş metni makine koduna çevirir. printf’in yalnız bildirimini görür, gövdesini değil.",
        ),
        { derle: cev("program.o\nmain: var\nprintf: eksik") },
      ],
      [
        cev(
          "Bağlayıcı eksik kalan printf’i kitaplıkta bulur ve parçaları tek programda birleştirir.",
        ),
        { bagla: cev("program.o + libc\nprintf: bulundu") },
      ],
      [cev("Ancak şimdi program çalışır."), { calis: "Merhaba C!" }],
      [
        cev(
          "Noktalı virgül unutulsaydı ikinci adımda durulurdu. Bağlama ve çalıştırma hiç başlamazdı.",
        ),
        { derle: "error: expected ';'", bagla: "–", calis: "–" },
      ],
      [
        cev(
          "Fonksiyon adı bildirilmiş ama gövdesi hiçbir yerde yoksa derleme geçer, bağlama durur.",
        ),
        {
          derle: cev("program.o\nhesapla: eksik"),
          bagla: "undefined symbol: hesapla",
          calis: "–",
        },
      ],
    ],
  },
  {
    ders: "c.k01-hata-okuma",
    baslik: cev("Derleyici iletisinin parçaları"),
    kutular: [
      ["ileti", cev("İleti")],
      ["parca", cev("Baktığın parça")],
      ["anlam", cev("Anlamı")],
    ],
    adimlar: [
      [
        cev("İleti hep aynı sırayla yazılır; parçalar iki nokta ile ayrılır."),
        { ileti: "program.c:4:19: error:\nexpected ';' at end of declaration" },
      ],
      [
        cev("Önce yer: hangi dosyanın hangi satırı ve sütunu."),
        { parca: "program.c:4:19", anlam: cev("4. satır, 19. sütun") },
      ],
      [
        cev(
          "Sonra tür. error derlemeyi durdurur; warning durdurmaz ama çoğu zaman gerçek bir sorunu gösterir.",
        ),
        { parca: "error", anlam: cev("program oluşmadı") },
      ],
      [
        cev(
          "Son olarak açıklama. Derleyici, eksik işareti satırın bittiği yerde fark eder.",
        ),
        { parca: "expected ';'", anlam: cev("4. satırın sonuna ; koy") },
      ],
    ],
  },
  {
    ders: "c.k09-dosya",
    baslik: cev("Yazdığın veri diske ne zaman ulaşır?"),
    kutular: [
      ["program", cev("Çalışan satır")],
      ["tampon", cev("Bellekteki tampon")],
      ["disk", "not.txt"],
    ],
    adimlar: [
      [
        cev("fopen dosyayı açar. w kipi eski içeriği hemen siler."),
        {
          program: 'fopen("not.txt", "w")',
          tampon: cev("(boş)"),
          disk: cev("(boş)"),
        },
      ],
      [
        cev(
          "fprintf metni önce bellekteki tampona koyar. Dosya hâlâ boş olabilir.",
        ),
        { program: 'fprintf(f, "Ada %d\\n", 90)', tampon: "Ada 90" },
      ],
      [
        cev(
          "İkinci yazma da tamponda birikir. Her satır için diske gitmek yavaş olurdu.",
        ),
        { program: 'fprintf(f, "Can %d\\n", 75)', tampon: "Ada 90\nCan 75" },
      ],
      [
        cev("fclose tamponu dosyaya boşaltır ve dosyayı kapatır."),
        { program: "fclose(f)", tampon: "", disk: "Ada 90\nCan 75" },
      ],
      [
        cev("Program fclose’a gelmeden çökerse tampondakiler kaybolabilir."),
        {
          program: "abort()",
          tampon: cev("kaybolabilir"),
          disk: cev("(eksik kalabilir)"),
        },
      ],
    ],
  },
  {
    ders: "c.k09-cok-dosya",
    baslik: cev("İki kaynak dosya nasıl tek program olur?"),
    kutular: [
      ["h", "stok.h"],
      ["m", "main.c → main.o"],
      ["s", "stok.c → stok.o"],
      ["p", cev("Bağlayıcı → program")],
    ],
    adimlar: [
      [
        cev(
          "Başlık dosyası yalnız söz verir: böyle bir fonksiyon var. Gövdesi burada değildir.",
        ),
        { h: "int stok_dus(Urun *, int);" },
      ],
      [
        cev(
          "main.c derlenirken başlık metne eklenir. Derleyici çağrının türlerini denetler, gövdeyi görmez.",
        ),
        { m: cev("main: var\nstok_dus: eksik") },
      ],
      [
        cev("stok.c ayrı derlenir ve gövdeyi sağlar."),
        { s: cev("stok_dus: var") },
      ],
      [
        cev("Bağlayıcı iki nesne dosyasını eşler; eksik kalan ad bulunur."),
        { p: cev("main + stok_dus\nprogram hazır") },
      ],
      [
        cev("stok.c komuta yazılmazsa derleme geçer ama bağlama durur."),
        { s: cev("(verilmedi)"), p: "undefined symbol: stok_dus" },
      ],
      [
        cev(
          "Gövdeyi başlığa yazarsan iki nesne dosyasında da oluşur ve bağlama yine durur.",
        ),
        {
          h: "int stok_dus(…) { … }",
          m: cev("main: var\nstok_dus: var"),
          s: cev("stok_dus: var"),
          p: "duplicate symbol: stok_dus",
        },
      ],
    ],
  },
  {
    ders: "c.k10-tanimsiz-davranis",
    baslik: cev("Aynı taşma, üç farklı sonuç"),
    kutular: [
      ["kod", cev("Kod")],
      ["ortam", cev("Nasıl derlendi?")],
      ["sonuc", cev("Olabilecek sonuç")],
    ],
    adimlar: [
      [
        cev(
          "İki değer de int’e sığar ama toplamları sığmaz. C standardı bu durumda hiçbir sonuç söz vermez.",
        ),
        {
          kod: "int a = 2000000000;\nint b = 200000000;\nint t = a + b;",
          ortam: "",
          sonuc: cev("söz verilmez"),
        },
      ],
      [
        cev(
          "Denetimsiz derlemede çoğu bilgisayar başa sarar ve eksi bir sayı yazar. Hata görünmez.",
        ),
        { ortam: cev("denetim yok"), sonuc: "-2094967296" },
      ],
      [
        cev(
          "Hızlandırılmış derlemede derleyici “taşma olmaz” varsayar. a + 1 < a denetimini hep yanlış sayıp silebilir.",
        ),
        {
          kod: 'if (a + 1 < a)\n    puts("taştı");',
          ortam: "-O2",
          sonuc: cev("denetim satırı yok olur"),
        },
      ],
      [
        cev(
          "Laboratuvar denetimli derler; taşma anında programı durdurur ve satırı söyler.",
        ),
        {
          kod: "int t = a + b;",
          ortam: "-fsanitize=undefined",
          sonuc: cev("program bu satırda durur"),
        },
      ],
      [
        cev(
          "Doğrusu toplamadan önce sınırı denetlemektir. Bu denetim taşmaz ve her derlemede aynı çalışır.",
        ),
        {
          kod: "if (b > INT_MAX - a)\n    …",
          ortam: cev("hepsi"),
          sonuc: cev("aynı ve tanımlı"),
        },
      ],
    ],
  },
  {
    ders: "elektronik.e04-mikrodenetleyici",
    baslik: cev("Tek çipin içinde: düğmeden LED’e"),
    kutular: [
      ["flash", cev("Program belleği (32 KB)")],
      ["cpu", cev("İşlemci")],
      ["ram", cev("Veri belleği (2 KB)")],
      ["bacak", cev("Bacaklar")],
    ],
    adimlar: [
      [
        cev(
          "Karta yüklediğin program program belleğinde durur. Enerji kesilince silinmez.",
        ),
        {
          flash: "d = digitalRead(2);\ndigitalWrite(13, d);",
          ram: "",
          bacak: cev("2: düğme\n13: LED sönük"),
        },
      ],
      [
        cev(
          "Enerji gelince işlemci ilk komutu program belleğinden alır. İşletim sistemi beklenmez.",
        ),
        { cpu: "digitalRead(2)" },
      ],
      [
        cev("Düğmeye basıldı. İşlemci bacağın gerilimini okur."),
        { bacak: cev("2: 5 V (HIGH)\n13: LED sönük") },
      ],
      [
        cev(
          "Okunan değer veri belleğindeki değişkene yazılır. Enerji kesilirse bu değer kaybolur.",
        ),
        { ram: "d = 1" },
      ],
      [
        cev(
          "İşlemci değeri 13. bacağa verir ve LED yanar. Hepsi aynı çipin içinde oldu.",
        ),
        {
          cpu: "digitalWrite(13, d)",
          bacak: cev("2: 5 V (HIGH)\n13: 5 V, LED yanık"),
        },
      ],
    ],
  },
];
export const surecBul = (ders: string) => SURECLER.find((s) => s.ders === ders);
