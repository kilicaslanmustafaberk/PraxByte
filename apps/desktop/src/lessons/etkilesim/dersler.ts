import type { Degerler } from "./tip.ts";

export type KonuId =
  | "degisken"
  | "kosul"
  | "for"
  | "dizi"
  | "mov"
  | "add"
  | "yigin"
  | "select"
  | "where"
  | "join"
  | CppEk
  | AsmEk
  | SqlEk
  | JsKonusu;

type JsKonusu =
  | "jstoplam"
  | "jstur"
  | "jsesit"
  | "jscagri"
  | "jsclosure"
  | "jszincir"
  | "jsbasvuru"
  | "jsolay"
  | "jspromise"
  | "jskabarma"
  | "jssirala"
  | "jshata"
  | "jssatir"
  | "jskonsol"
  | "jsata"
  | "jstip"
  | "jskalan"
  | "jskisa"
  | "jskosul"
  | "jssec"
  | "jssurec"
  | "jsok"
  | "jskapsam"
  | "jsone"
  | "jsgeri"
  | "jsdizi"
  | "jsdilim"
  | "jsortam"
  | "jsdogruluk"
  | "jsizgara"
  | "jskume"
  | "jsbukim"
  | "jsozyine"
  | "jsuretec"
  | "jskopya"
  | "jskalip"
  | "jstarih"
  | "jsoturum"
  | "jssinir"
  | "jsgecikme"
  | "jssinama"
  | "jsyavas"
  | "jsmodul"
  | "jsasama"
  | "jserisim"
  | "jsparcala"
  | "jsyayma"
  | "jsmetin"
  | "jsjson"
  | "jsdom"
  | "jsform"
  | "jskayit"
  | "jsbekle"
  | "jsasync"
  | "jsistek"
  | "jssinif"
  | "jszincirara"
  | "jsavci"
  | "jsguvenli"
  | "jsdurum";

type CppEk =
  | "cin"
  | "bolme"
  | "mantik"
  | "switch"
  | "while"
  | "icice"
  | "kesme"
  | "fonksiyon"
  | "parametre"
  | "referans"
  | "isaretci"
  | "metin"
  | "vektor"
  | "siralama"
  | "sinif"
  | "yapi"
  | "dinamik"
  | "yiginkuyruk"
  | "ozyineleme"
  | "matris"
  | "pointerdizi"
  | "yasam"
  | "cokbicim"
  | "ikiliarama"
  | "dosya"
  | "dongukalip"
  | "karakter"
  | "oncelik"
  | "kapsam"
  | "uclu"
  | "harita"
  | "bagliliste"
  | "istisna"
  | "enbuyuk"
  | "parabozma"
  | "derlemeasama"
  | "ilkprogram"
  | "coutakis"
  | "calismasira"
  | "turaralik"
  | "sabit"
  | "getline"
  | "asiri"
  | "ileti"
  | "ayikla"
  | "sinama"
  | "constp"
  | "statikyerel"
  | "sizinti"
  | "durummak"
  | "varyant"
  | "kapsul"
  | "statikuye"
  | "soyut"
  | "islecas"
  | "uzaygemisi"
  | "secenekli"
  | "kaplar"
  | "setkume"
  | "iterator"
  | "algoritmalar"
  | "lambda"
  | "ranges"
  | "sablon"
  | "sinifsablon"
  | "concept"
  | "raii"
  | "akilli"
  | "tasima"
  | "besozel"
  | "autoref"
  | "yapisal"
  | "derlemesabiti"
  | "pencere"
  | "beklenen"
  | "agac"
  | "karma"
  | "karmasiklik"
  | "cokludosya"
  | "guvenli"
  | "kuraladi";

type AsmEk =
  | "axahal"
  | "taban"
  | "sub"
  | "incdec"
  | "cmp"
  | "atlama"
  | "loop"
  | "bitmantik"
  | "kaydirma"
  | "adres"
  | "segment"
  | "cagri"
  | "gezinme"
  | "carpma"
  | "bolen"
  | "port"
  | "blok"
  | "tara"
  | "isaretli"
  | "tumleyen"
  | "adc"
  | "sbb"
  | "jcxz"
  | "iciceasm"
  | "karar"
  | "lea"
  | "xchg"
  | "xlat"
  | "dondurme"
  | "parametreasm"
  | "baytsira"
  | "kopya"
  | "daa"
  | "islemci"
  | "yurutme"
  | "satirparca"
  | "iskelet"
  | "birim"
  | "maske"
  | "bpsp"
  | "segsec"
  | "boyaktar"
  | "gecersizmov"
  | "zincir"
  | "obeb"
  | "veriyer"
  | "bellekmov"
  | "uzak"
  | "ozyasm"
  | "harfsay"
  | "ivt"
  | "into"
  | "hizmet"
  | "makinekod"
  | "sonrax86"
  | "equ"
  | "sure"
  | "duzelt"
  | "lahf"
  | "semafor"
  | "kasa";

type SqlEk =
  | "distinct"
  | "sqlmantik"
  | "aralik"
  | "like"
  | "orderby"
  | "ozet"
  | "groupby"
  | "having"
  | "disbirlesim"
  | "altsorgu"
  | "insert"
  | "update"
  | "delete"
  | "anahtar"
  | "islem"
  | "durum"
  | "sirano"
  | "aratoplam"
  | "top"
  | "kendi"
  | "cogalan"
  | "exists"
  | "kume"
  | "cte"
  | "sayfalama"
  | "metinfonk"
  | "tarih"
  | "donusum"
  | "kisit"
  | "dizin"
  | "normal"
  | "kilit"
  | "trycatch"
  | "veritabani"
  | "hucre"
  | "turler"
  | "nulltest"
  | "lehce"
  | "hesap"
  | "sayifonk"
  | "cokbirles"
  | "cikan"
  | "tablokur"
  | "tablodegis"
  | "iliski"
  | "yalitim"
  | "sqldegisken"
  | "whilek"
  | "gecici"
  | "gorunum"
  | "yordam"
  | "sqlfonksiyon"
  | "tetik"
  | "plan"
  | "throwk"
  | "xact"
  | "turdonus"
  | "kurulus"
  | "bayraksor"
  | "decyarim"
  | "ortusen"
  | "ankaradegil"
  | "kosulyeri"
  | "ortalamatur"
  | "onaydanonce"
  | "anahtarsec"
  | "aranabilir";

/** Etkileşimli anlatımı olan dersler (0.9.1); aynı konu iki derste farklı başlangıç değeriyle açılabilir. */
export const ETKILESIMLI: Record<
  string,
  { konu: KonuId; baslangic?: Degerler }
> = {
  "cpp.c02-degiskenler": { konu: "degisken" },
  "cpp.c04-if-else": { konu: "kosul" },
  "cpp.c05-for-dongusu": { konu: "for" },
  "cpp.c06-diziler": { konu: "dizi" },
  "cpp.c02-cin": { konu: "cin" },
  "cpp.c03-aritmetik": { konu: "bolme", baslangic: { a: 17, b: 5 } },
  "cpp.c03-tur-donusumleri": { konu: "turdonus" },
  "cpp.c04-karsilastirma-mantiksal": { konu: "mantik" },
  "cpp.c04-switch-case": { konu: "switch" },
  "cpp.c05-while-dowhile": { konu: "while" },
  "cpp.c05-ic-ice-donguler": { konu: "icice" },
  "cpp.c05-break-continue": { konu: "kesme" },
  "cpp.c06-string-temel": { konu: "metin" },
  "cpp.c07-fonksiyon-temel": { konu: "fonksiyon" },
  "cpp.c07-parametre-donus": { konu: "parametre" },
  "cpp.c09-referanslar": { konu: "referans" },
  "cpp.c09-pointer-mantigi": { konu: "isaretci" },
  "cpp.c12-sinif-nesne": { konu: "sinif" },
  "cpp.c16-vector": { konu: "vektor" },
  "cpp.c22-siralama": { konu: "siralama" },
  "asm8086.01-mov": { konu: "mov" },
  "asm8086.a04-add": { konu: "add" },
  "asm8086.a04-bayraklar": { konu: "bayraksor" },
  "asm8086.a14-yigin": { konu: "yigin" },
  "asm8086.a02-genel-yazmaclar": { konu: "axahal" },
  "asm8086.a01-ikilik-onaltilik": { konu: "taban" },
  "asm8086.a05-sub": { konu: "sub" },
  "asm8086.a06-inc": { konu: "incdec" },
  "asm8086.a08-cmp-test": { konu: "cmp" },
  "asm8086.a08-atlamalar": { konu: "atlama" },
  "asm8086.a09-loop": { konu: "loop" },
  "asm8086.a12-mantik": { konu: "bitmantik" },
  "asm8086.a12-kaydirma": { konu: "kaydirma" },
  "asm8086.a11-adresleme-modlari": { konu: "adres" },
  "asm8086.a10-segment-ofset": { konu: "segment" },
  "asm8086.a14-call-ret": { konu: "cagri" },
  "asm8086.a11-dizi-erisimi": { konu: "gezinme" },
  "asm8086.a13-carpma": { konu: "carpma" },
  "asm8086.a13-bolme": { konu: "bolen" },
  "asm8086.a16-port": { konu: "port" },
  "asm8086.a07-dec": { konu: "decyarim" },
  "tsql.t01-select-from": { konu: "select" },
  "tsql.t02-where": { konu: "where" },
  "tsql.t02-is-null": { konu: "ankaradegil" },
  "tsql.t06-inner-join": { konu: "join" },
  "tsql.t06-left-join": { konu: "kosulyeri" },
  "tsql.t01-distinct": { konu: "distinct" },
  "tsql.t02-and-or-not": { konu: "sqlmantik" },
  "tsql.t02-in-between": { konu: "aralik" },
  "tsql.t02-like": { konu: "like" },
  "tsql.t03-order-by": { konu: "orderby" },
  "tsql.t05-count-sum-ve-avg": { konu: "ortalamatur" },
  "tsql.t05-ozet-fonksiyonlarinda-null": { konu: "ozet" },
  "tsql.t05-group-by": { konu: "groupby" },
  "tsql.t05-having": { konu: "having" },
  "tsql.t06-diger-birlestirmeler": { konu: "disbirlesim" },
  "tsql.t07-alt-sorgular": { konu: "altsorgu" },
  "tsql.t09-insert": { konu: "insert" },
  "tsql.t09-update": { konu: "update" },
  "tsql.t09-delete": { konu: "delete" },
  "tsql.t09-where-unutmanin-sonucu": { konu: "onaydanonce" },
  "tsql.t00-birincil-anahtar": { konu: "anahtarsec" },
  "tsql.t00-yabanci-anahtar": { konu: "anahtar" },
  "tsql.t11-begin-commit-ve-rollback": { konu: "islem" },
  "cpp.c10-dinamik-bellek": { konu: "dinamik" },
  "cpp.c11-struct": { konu: "yapi" },
  "cpp.c21-yigin-kuyruk": { konu: "yiginkuyruk" },
  "asm8086.a15-movs-lods-stos": { konu: "blok" },
  "asm8086.a15-yon-ve-rep": { konu: "ortusen" },
  "asm8086.a15-cmps-scas": { konu: "tara" },
  "tsql.t04-coalesce-ve-case": { konu: "durum" },
  "tsql.t08-row-number-ve-rank": { konu: "sirano" },
  "tsql.t08-over-ile-ara-toplam": { konu: "aratoplam" },
  "cpp.c07-ozyineleme": { konu: "ozyineleme" },
  "cpp.c06-cok-boyutlu-diziler": { konu: "matris" },
  "cpp.c09-pointer-dizi": { konu: "pointerdizi" },
  "cpp.c12-constructor-destructor": { konu: "yasam" },
  "cpp.c13-kalitim": { konu: "kurulus" },
  "cpp.c13-cok-bicimlilik": { konu: "cokbicim" },
  "cpp.c22-arama": { konu: "ikiliarama" },
  "cpp.c15-dosya-islemleri": { konu: "dosya" },
  "cpp.c05-dongu-kaliplari": { konu: "dongukalip" },
  "cpp.c06-karakterler": { konu: "karakter" },
  "cpp.c03-oncelik": { konu: "oncelik" },
  "cpp.c07-kapsam-yasam-suresi": { konu: "kapsam" },
  "cpp.c04-kosul-ifadesi": { konu: "uclu" },
  "cpp.c16-map": { konu: "harita" },
  "cpp.c21-bagli-liste": { konu: "bagliliste" },
  "cpp.c15-istisnalar": { konu: "istisna" },
  "asm8086.a01-isaretli-isaretsiz": { konu: "isaretli" },
  "asm8086.a05-neg": { konu: "tumleyen" },
  "asm8086.a13-adc-sbb": { konu: "adc" },
  "asm8086.birlesik-bit-genis": { konu: "sbb" },
  "asm8086.a09-jcxz-loopx": { konu: "jcxz" },
  "asm8086.a09-dongu-kaliplari": { konu: "iciceasm" },
  "asm8086.a08-karar-kaliplari": { konu: "karar" },
  "asm8086.a11-lea": { konu: "lea" },
  "asm8086.a11-xchg": { konu: "xchg" },
  "asm8086.a11-xlat": { konu: "xlat" },
  "asm8086.a12-dondurme": { konu: "dondurme" },
  "asm8086.a14-parametre": { konu: "parametreasm" },
  "asm8086.a10-bellek-duzeni": { konu: "baytsira" },
  "asm8086.birlesik-bellek-adresleme": { konu: "kopya" },
  "asm8086.a18-bcd": { konu: "daa" },
  "tsql.t03-top": { konu: "top" },
  "tsql.t06-self-join": { konu: "kendi" },
  "tsql.t06-cogalan-satir-hatasi": { konu: "cogalan" },
  "tsql.t07-exists-ve-not-exists": { konu: "exists" },
  "tsql.t07-kume-islemleri": { konu: "kume" },
  "tsql.t07-with-ile-cte": { konu: "cte" },
  "tsql.t08-sayfalama-offset-ve-fetch": { konu: "sayfalama" },
  "tsql.t04-metin-fonksiyonlari": { konu: "metinfonk" },
  "tsql.t04-tarih-fonksiyonlari": { konu: "tarih" },
  "tsql.t04-cast-ve-convert": { konu: "donusum" },
  "tsql.t10-check-unique-ve-default": { konu: "kisit" },
  "tsql.t13-dizin-index": { konu: "dizin" },
  "tsql.t13-aranabilir-sargable-kosul": { konu: "aranabilir" },
  "tsql.t10-normallestirme": { konu: "normal" },
  "tsql.t11-kilitlenme-deadlock": { konu: "kilit" },
  "tsql.t14-try-ve-catch": { konu: "trycatch" },
  // 0.9.4: kalan dersler.
  "cpp.c00-program-ve-algoritma": { konu: "enbuyuk" },
  "cpp.c00-problem-cozme": { konu: "parabozma" },
  "cpp.c00-derleme": { konu: "derlemeasama" },
  "cpp.c01-ilk-program": { konu: "ilkprogram" },
  "cpp.c01-cout": { konu: "coutakis" },
  "cpp.c01-calisma-sirasi": { konu: "calismasira" },
  "cpp.c02-veri-turleri": { konu: "turaralik" },
  "cpp.c02-sabitler": { konu: "sabit" },
  "cpp.c06-getline": { konu: "getline" },
  "cpp.c07-asiri-yukleme": { konu: "asiri" },
  "cpp.c08-derleyici-iletileri": { konu: "ileti" },
  "cpp.c08-hata-ayiklayici": { konu: "ayikla" },
  "cpp.c08-assert-ve-test": { konu: "sinama" },
  "cpp.c09-const-dogrulugu": { konu: "constp" },
  "cpp.c10-bellek-bolgeleri": { konu: "statikyerel" },
  "cpp.c10-bellek-hatalari": { konu: "sizinti" },
  "cpp.c11-enum": { konu: "durummak" },
  "cpp.c11-union-variant": { konu: "varyant" },
  "cpp.c12-kapsulleme": { konu: "kapsul" },
  "cpp.c12-statik-uyeler": { konu: "statikuye" },
  "cpp.c13-soyut-sinif": { konu: "soyut" },
  "cpp.c14-operator-asiri-yukleme": { konu: "islecas" },
  "cpp.c14-karsilastirma-uzay-gemisi": { konu: "uzaygemisi" },
  "cpp.c15-hata-stratejileri": { konu: "secenekli" },
  "cpp.c16-array-deque-list": { konu: "kaplar" },
  "cpp.c16-set": { konu: "setkume" },
  "cpp.c17-iterator": { konu: "iterator" },
  "cpp.c17-algoritmalar": { konu: "algoritmalar" },
  "cpp.c17-lambda": { konu: "lambda" },
  "cpp.c17-ranges": { konu: "ranges" },
  "cpp.c18-fonksiyon-sablonu": { konu: "sablon" },
  "cpp.c18-sinif-sablonu": { konu: "sinifsablon" },
  "cpp.c18-concepts": { konu: "concept" },
  "cpp.c19-raii": { konu: "raii" },
  "cpp.c19-akilli-pointerlar": { konu: "akilli" },
  "cpp.c19-tasima": { konu: "tasima" },
  "cpp.c19-sifir-uc-bes": { konu: "besozel" },
  "cpp.c20-auto": { konu: "autoref" },
  "cpp.c20-structured-binding": { konu: "yapisal" },
  "cpp.c20-constexpr-consteval": { konu: "derlemesabiti" },
  "cpp.c20-span-string-view": { konu: "pencere" },
  "cpp.c20-cpp23": { konu: "beklenen" },
  "cpp.c21-agac-temelleri": { konu: "agac" },
  "cpp.c21-karma-tablo": { konu: "karma" },
  "cpp.c22-karmasiklik": { konu: "karmasiklik" },
  "cpp.c23-coklu-dosya": { konu: "cokludosya" },
  "cpp.c23-tanimsiz-davranis": { konu: "guvenli" },
  "cpp.c23-kod-duzeni": { konu: "kuraladi" },
  "asm8086.a00-program-ve-islemci": { konu: "islemci" },
  "asm8086.a00-yurutme-sirasi": { konu: "yurutme" },
  "asm8086.a00-satir-yapisi": { konu: "satirparca" },
  "asm8086.a00-egitim-ortami": { konu: "iskelet" },
  "asm8086.a01-bit-bayt-sozcuk": { konu: "birim" },
  "asm8086.a01-mantik-temeli": { konu: "maske" },
  "asm8086.a02-isaretci-indis": { konu: "bpsp" },
  "asm8086.a02-segment-ip-flags": { konu: "segsec" },
  "asm8086.a03-boyut": { konu: "boyaktar" },
  "asm8086.a03-gecersiz-bicimler": { konu: "gecersizmov" },
  "asm8086.birlesik-aktarim-aritmetik": { konu: "zincir" },
  "asm8086.birlesik-karar-dongu": { konu: "obeb" },
  "asm8086.a10-veri-tanimi": { konu: "veriyer" },
  "asm8086.a11-bellek-mov": { konu: "bellekmov" },
  "asm8086.a11-lds-les": { konu: "uzak" },
  "asm8086.a14-ozyineleme": { konu: "ozyasm" },
  "asm8086.birlesik-yordam-dizi": { konu: "harfsay" },
  "asm8086.a16-kesme": { konu: "ivt" },
  "asm8086.a16-int": { konu: "into" },
  "asm8086.a16-hizmet": { konu: "hizmet" },
  "asm8086.a17-makine": { konu: "makinekod" },
  "asm8086.a17-sinir": { konu: "sonrax86" },
  "asm8086.a17-yonerge": { konu: "equ" },
  "asm8086.a17-sure": { konu: "sure" },
  "asm8086.a18-duzeltme": { konu: "duzelt" },
  "asm8086.a19-bayrak": { konu: "lahf" },
  "asm8086.a19-eszaman": { konu: "semafor" },
  "asm8086.birlesik-ileri": { konu: "kasa" },
  "tsql.t00-veri-ve-veritabani": { konu: "veritabani" },
  "tsql.t00-tablo-satir-sutun": { konu: "hucre" },
  "tsql.t00-veri-turleri": { konu: "turler" },
  "tsql.t00-null": { konu: "nulltest" },
  "tsql.t00-sql-ve-araclar": { konu: "lehce" },
  "tsql.t01-hesap-ve-takma-ad": { konu: "hesap" },
  "tsql.t04-sayi-fonksiyonlari": { konu: "sayifonk" },
  "tsql.t06-coklu-birlestirme": { konu: "cokbirles" },
  "tsql.t09-output-ve-truncate": { konu: "cikan" },
  "tsql.t10-create-table": { konu: "tablokur" },
  "tsql.t10-alter-table-ve-drop": { konu: "tablodegis" },
  "tsql.t10-iliski-turleri-ve-er": { konu: "iliski" },
  "tsql.t11-yalitim-duzeyleri": { konu: "yalitim" },
  "tsql.t12-degisken-ve-if": { konu: "sqldegisken" },
  "tsql.t12-while-dongusu": { konu: "whilek" },
  "tsql.t12-gecici-tablo-ve-tablo-degiskeni": { konu: "gecici" },
  "tsql.t12-gorunum-view": { konu: "gorunum" },
  "tsql.t12-sakli-yordam-stored-procedure": { konu: "yordam" },
  "tsql.t12-kullanici-tanimli-fonksiyon": { konu: "sqlfonksiyon" },
  "tsql.t12-tetikleyici": { konu: "tetik" },
  "tsql.t13-sorgu-plani-okuma": { konu: "plan" },
  "tsql.t14-throw": { konu: "throwk" },
  "tsql.t14-xact-abort-ve-xact-state": { konu: "xact" },
  "javascript.j01-tur-donusumleri": { konu: "jstur" },
  "javascript.j02-esitlik": { konu: "jsesit" },
  "javascript.j03-for": { konu: "jstoplam" },
  "javascript.j04-fonksiyonlar": { konu: "jscagri" },
  "javascript.j04-closure": { konu: "jsclosure" },
  "javascript.j05-map-filter-reduce": { konu: "jszincir" },
  "javascript.j05-siralama": { konu: "jssirala" },
  "javascript.j06-basvuru-ve-kopya": { konu: "jsbasvuru" },
  "javascript.j07-hata-yonetimi": { konu: "jshata" },
  "javascript.j08-olaylar": { konu: "jskabarma" },
  "javascript.j09-promise": { konu: "jspromise" },
  "javascript.j09-olay-dongusu": { konu: "jsolay" },
  "javascript.j00-ilk-program": { konu: "jssatir" },
  "javascript.j00-konsol": { konu: "jskonsol" },
  "javascript.j01-let-const-var": { konu: "jsata" },
  "javascript.j01-veri-turleri": { konu: "jstip" },
  "javascript.j02-operatorler": { konu: "jskalan" },
  "javascript.j02-mantiksal": { konu: "jskisa" },
  "javascript.j03-if-else": { konu: "jskosul" },
  "javascript.j03-switch": { konu: "jssec" },
  "javascript.j03-while": { konu: "jssurec" },
  "javascript.j04-ok-fonksiyonlari": { konu: "jsok" },
  "javascript.j04-kapsam": { konu: "jskapsam" },
  "javascript.j04-hoisting": { konu: "jsone" },
  "javascript.j04-callback": { konu: "jsgeri" },
  "javascript.j05-diziler": { konu: "jsdizi" },
  "javascript.j05-dizi-metotlari": { konu: "jsdilim" },
  "javascript.j00-javascript-nedir": { konu: "jsortam" },
  "javascript.j10-moduller": { konu: "jsmodul" },
  "javascript.j11-bitirme-projesi": { konu: "jsasama" },
  "javascript.j06-nesneler": { konu: "jserisim" },
  "javascript.j06-parcalama": { konu: "jsparcala" },
  "javascript.j06-yayma-ve-toplama": { konu: "jsyayma" },
  "javascript.j07-metin-islemleri": { konu: "jsmetin" },
  "javascript.j07-json": { konu: "jsjson" },
  "javascript.j08-dom": { konu: "jsdom" },
  "javascript.j08-formlar": { konu: "jsform" },
  "javascript.j08-yerel-kayit": { konu: "jskayit" },
  "javascript.j09-asenkron": { konu: "jsbekle" },
  "javascript.j09-async-await": { konu: "jsasync" },
  "javascript.j09-fetch": { konu: "jsistek" },
  "javascript.j10-siniflar": { konu: "jssinif" },
  "javascript.j10-kalitim": { konu: "jszincirara" },
  "javascript.j11-hata-ayiklama": { konu: "jsavci" },
  "javascript.j11-guvenli-kod": { konu: "jsguvenli" },
  "javascript.j11-uygulama-kurmak": { konu: "jsdurum" },
  "javascript.j02-dogru-ve-yanlis-sayilanlar": { konu: "jsdogruluk" },
  "javascript.j05-ic-ice-diziler": { konu: "jsizgara" },
  "javascript.j06-map-ve-set": { konu: "jskume" },
  "javascript.j06-this": { konu: "jsbukim" },
  "javascript.j06-ozyineleme": { konu: "jsozyine" },
  "javascript.j10-uretecler": { konu: "jsuretec" },
  "javascript.j11-degismez-durum": { konu: "jskopya" },
  "javascript.j07-duzenli-ifadeler": { konu: "jskalip" },
  "javascript.j07-tarih-ve-saat": { konu: "jstarih" },
  "javascript.j08-oturum-kaydi": { konu: "jsoturum" },
  "javascript.j09-zaman-asimi-ve-yeniden-deneme": { konu: "jssinir" },
  "javascript.j09-geciktirme-ve-seyreltme": { konu: "jsgecikme" },
  "javascript.j11-birim-sinama": { konu: "jssinama" },
  "javascript.j11-yavas-kodu-bulmak": { konu: "jsyavas" },
};
