/**
 * Günlük söyleyişten derse (0.9.5). Öğrenci çoğu zaman terimi bilmeden sorar: “iki kutuyu yan yana koyma” der, “flexbox”
 * demez. Sözcük araması bu soruda ya bir şey bulamaz ya da yanlış derse gider. Buradaki kalıplar yalnız hangi dersin
 * açılacağını söyler; yanıtın metni yine dersten gelir. Kalıplar sadeleştirilmiş metne bakar: küçük harf, Türkçe işaretsiz.
 * İlk uyan kalıp geçerlidir; dar anlamlı olan üstte durur.
 */
import { sade } from "../lessons/arama.ts";
import type { YardimDili } from "./baglam.ts";

type Kalip = [RegExp, string];

const KALIPLAR: Record<YardimDili, Kalip[]> = {
  c: [
    [/scanf\w* .*(neden|niye|isaret|adres|ister)/, "k02-scanf"],
    [/web sitesi|internet sitesi|mobil uygulama|oyun yap/, ""],
    [/ekran\w* .*(yaz|goster)/, "k01-ilk-program"],
    [/bicim belirte\w*|printf\w* .*ic/, "k01-bicim-belirtecleri"],
    [/derlenm(iyor|edi)|(hata|uyari)\w* .*(oku|anla)/, "k01-hata-okuma"],
    [
      /(strcpy|strcat|gets)\w* .*(cok|tas|bozul)|(metin|metn|dizi)\w* .*sigm|tasma\w* .*(onle|engelle)/,
      "k10-guvenli-metin",
    ],
    [
      /(metin|metn|string|sozcuk|kelime)\w* .*(ayni|esit|karsilastir|uzunlu|kopyala|birlestir)|kac (harf|karakter)/,
      "k05-string-h",
    ],
    [/(bosluk\w*|ad soyad).*oku|satir\w* oku/, "k05-satir-okuma"],
    [
      /(sinir|boyut)\w* .*(as|disin)|disina (cik|yaz)|tanimsiz davranis/,
      "k10-tanimsiz-davranis",
    ],
    [/sizinti|(kadar|calisirken) .*yer|yer\w* .*ayir/, "k08-malloc-ve-free"],
    [/dizi\w* .*(buyu|genislet|uzat)/, "k08-buyuyen-dizi"],
    [
      /(fonksiyon\w* .*degisken\w* .*degis|iki (sayi|degisken)\w* .*yer degis)/,
      "k06-isaretci-parametre",
    ],
    [
      /(^| )\d+ \d+ (neden|niye|nicin|kac)|kalan\w* bul|tek mi|cift mi|yuvarla/,
      "k02-aritmetik",
    ],
    [
      /(tas\w*|buyuk sayi\w*) .*(eksi|negatif)|sigan en buyuk/,
      "k02-tamsayi-turleri",
    ],
    [
      /(birlikte|bir arada) .*(tut|sakla)|farkli tur\w* .*(tut|sakla)/,
      "k07-struct",
    ],
    [
      /dizi\w* .*(bastan sona|gez|dolas|topla|ortalama|en buyuk|en kucuk)/,
      "k05-diziler",
    ],
    [
      /dongu\w* .*(cik|bitm|durm|dur\w*yor)|sonsuz dongu|program\w* .*durmuyor/,
      "k03-while",
    ],
    [/kendini cagir/, "k04-ozyineleme"],
  ],
  donanim: [
    [/(^| )priz\w* .*(tamir|ac|degis)|guc kaynagi\w* .*(icini|sok)/, ""],
    [
      /(acilmiyor|calismiyor|goruntu (yok|gelmiyor)|ekran\w* .*(bos|siyah|gelmiyor)|bootable|uefi|bios)/,
      "d05-acilis",
    ],
    [/(uyar mi|uyumlu|soket|anakart|kac watt|guc kaynagi)/, "d04-uyum"],
    [/(ssd|nvme|m\.?2|sata|hdd|sabit disk|yedek|depolama)/, "d03-depolama"],
    [/(ram|bellek|ddr[345]|sekme\w* .*(yavas|kasiyor))/, "d02-bellek"],
    [/(cekirdek|ghz|saat hizi|onbellek|islemci|cpu)/, "d01-islemci"],
    [/(ekran karti|gpu|parca|donanim|surucu)/, "d00-parcalar"],
  ],
  elektronik: [
    [/(^| )a[0-5] .*(volt|oku|deger)|analog giris/, "e05-analog-giris"],
    [/kalp pili|nabiz cihaz|tibbi|sebeke gerilimi|priz|2[23]0 v(olt)?\b/, ""],
    [
      /led\w* .*(yanm\w*|bozul|yan(di|ar)\b|ters)|led\w* .*direnc/,
      "e03-led-ve-direnc",
    ],
    [/buton\w* .*(birkac|iki|cok) kez|sicrama|debounce/, "e06-buton-sayaci"],
    [
      /buton\w* .*(basilma|basmad|bosta|rast)|pull ?(up|down)|input_pullup/,
      "e05-dijital-giris",
    ],
    [
      /(iki|birden cok|birkac) is\w* .*(ayni anda|birlikte)|delay\w* .*(kullanma|yerine|olmadan)/,
      "e06-millis",
    ],
    [
      /(deger\w*|sonuc\w*) .*(ekran\w*|bilgisayar\w*) .*(gor|yaz|goster)/,
      "e05-seri-monitor",
    ],
    [/servo\w* .*(aci|dondur|calis|nasil)/, "e06-servo"],
    [
      /motor\w* .*(bacag|bacak|pin|dogrudan|surucu)|buyuk akim/,
      "e03-transistor",
    ],
    [/parlaklik|kisik|yavas yavas (yan|son)/, "e05-pwm"],
  ],
  python: [
    [/(^| )is ile|is (operator|not)/, "p10-okunur-kod"],
    [/liste \d*:\d*|dilim/, "p03-dilim-ve-gezme"],
    [/negatif indis|sondan (say|kac)|eksi bir\w* indis/, "p03-listeler"],
    [/ekran\w* .*(yaz|goster)/, "p00-ilk-program"],
    [
      /(kirmizi|hata)\w* .*(yazi|ileti|mesaj|oku|anla)|traceback/,
      "p00-hata-okuma",
    ],
    [/(harf|kelime|sozcuk)\w* .*say/, "p03-sozlukler"],
    [
      /(tekrar|yinelenen|ayni)\w* .*(sil|at|temizle|kaldir)/,
      "p03-demet-ve-kume",
    ],
    [/(liste|dizi)\w* .*(kopya|ters|son)/, "p03-dilim-ve-gezme"],
    [
      /(liste|dizi|eleman|oge)\w* .*(ekle|sil|cikar|sirala|olustur)/,
      "p03-listeler",
    ],
    [
      /(kullanici|klavye|disari)\w* .*(al|oku|iste)|sayiya cevir/,
      "p01-girdi-ve-donusum",
    ],
    [/(cift|tek) (sayi|mi|oldu)|kalan|sifira bol|yuvarla|us al/, "p01-sayilar"],
    [
      /(bosluk|girinti)\w* .*(hata|onem|neden|kac)|indentation/,
      "p02-if-elif-else",
    ],
    [/(sonsuz|bitmeyen|durmuyor)/, "p02-while"],
    [/(kere|kez|defa)\w* .*(yaz|tekrar|calis)/, "p02-for-ve-range"],
    [
      /(none|deger) .*(donuyor|donduruyor)|print ile return|return ile print/,
      "p04-def-ve-return",
    ],
    [/(cokmesin|durmasin|kapanmasin)|hata\w* .*yakala/, "p04-hata-yakalama"],
    [
      /(kurulum|kurarim|nasil calisir|yorumlayici|nerede kullanilir)/,
      "p00-python-nedir",
    ],
  ],
  cpp: [
    [/(sozcuk|kelime|harf)\w* .*(say|kac kez)/, "c16-map"],
    [/sayi\w* .*(buyug|kucug)u/, "c04-if-else"],
    [/dizi\w* .*ters/, "c06-diziler"],
    [/faktoriyel/, "c07-ozyineleme"],
    [/fonksiyon\w* .*dizi|dizi\w* .*fonksiyon/, "c09-pointer-dizi"],
    [/dizi\w* .*(ortalama|topla)/, "c06-diziler"],
    [/dizi\w* .*(asinca|asma|tasma|disina|sinir)/, "c10-bellek-hatalari"],
    [/\binclude\b|kutuphane ekle|\bendl\b/, "c01-ilk-program"],
    [
      /kod\w* .*(derlenmiyor|calismiyor|hata veriyor)|derlenmiyor/,
      "c08-derleyici-iletileri",
    ],
    [/(sayi|girilen)\w* .*(negatif|pozitif|sifir)/, "c04-if-else"],
    [/(iki degisken|deger)\w* .*(yer|takas|degis tokus)/, "c02-degiskenler"],
    [
      /segmentation|segfault|bellek hatasi|program cok(tu|uyor)|sizinti/,
      "c10-bellek-hatalari",
    ],
    [
      /ondalik.*(yanlis|hata|tam cik|esit)|0 ?1 ?(\+|arti)? ?0 ?2|kusur.*(kaybol|gitti|silin)/,
      "c02-veri-turleri",
    ],
    [
      /(bolme|bolunce|bolum).*(sifir|tam|yanlis|kusur)|5 2|(^| )\d+ \d+ (neden|niye|nicin|kac|nasil)|kalan(i)? bul|mod alma/,
      "c03-aritmetik",
    ],
    [
      /(program|dongu).*(durmuyor|bitmiyor|sonsuz)|sonsuz dongu/,
      "c05-while-dowhile",
    ],
    [/dongu(den|yu) (cik|kes|atla|birak)/, "c05-break-continue"],
    [
      /(satir|cumle|bosluklu|tam ad).*(oku|alma|girdi)|cin.*bosluk|getline/,
      "c06-getline",
    ],
    [/(kullanici|klavye).*(al|oku|gir)|girdi al|veri girisi/, "c02-cin"],
    [/ekrana? .*(yaz|bas)|yazdirma/, "c01-cout"],
    [
      /(sayi|sayilar)\w* .*(topla|cikar|carp)|hesap makinesi|toplama islemi/,
      "c03-aritmetik",
    ],
    [
      /tek mi cift|cift mi|kosul(a|lu) gore|eger .*ise|buyuk olani/,
      "c04-if-else",
    ],
    [
      /vektor\w* .*(ekle|sil|cikar)|boyutu degisen dizi|dizi(yi|ye) .*(buyut|ekle)/,
      "c16-vector",
    ],
    [/dizi\w* .*(gez|dolas|topla|eleman|yazdir|en buyuk)/, "c06-diziler"],
    [/(dizi|vektor|sayi)\w* .*sirala|kucukten buyuge/, "c22-siralama"],
    [/(dizi|vektor|liste)\w* .*(ara|bul)(ma|mak|rim|nir)?$/, "c22-arama"],
    [/matris|iki boyutlu|tablo gibi/, "c06-cok-boyutlu-diziler"],
    [
      /(metin|string|yazi)\w* .*(uzunluk|uzunlug|birlestir|parca|karsilastir|harf)/,
      "c06-string-temel",
    ],
    [
      /(string|metin|yazi)\w* .*(sayi|int)|sayi\w* .*(metin|string)|tur donustur/,
      "c03-tur-donusumleri",
    ],
    [/dosya\w* .*(yaz|oku|kaydet|ac)|kaydetme/, "c15-dosya-islemleri"],
    [/(birden cok|birkac|ayri) dosya|baslik dosyasi|header/, "c23-coklu-dosya"],
    [
      /fonksiyon\w* .*(deger|dizi|parametre) (dondur|gonder|ver)|return/,
      "c07-parametre-donus",
    ],
    [
      /undefined reference|derle(me|nmiyor|yici).*(hata|olmuyor)|kirmizi hata|noktali virgul/,
      "c08-derleyici-iletileri",
    ],
    [/adim adim (izle|calistir)|hata ayikla|debug/, "c08-hata-ayiklayici"],
    [/new .*delete|bellek ayir/, "c10-dinamik-bellek"],
    [/sinif\w* .*struct|struct\w* .*(sinif|class)/, "c12-sinif-nesne"],
    [/kendini cagiran|ozyinele|recursi/, "c07-ozyineleme"],
    [/anahtar.*deger|sozluk gibi|telefon rehberi/, "c16-map"],
    [/^const\b (nedir|ne )/, "c02-sabitler"],
    [/rastgele|zar at/, ""],
  ],
  asm8086: [
    [/sayi\w* .*topla/, "a04-add"],
    [/bayrak\w* .*(degis|etkile)/, "a04-bayraklar"],
    [/(program|kod)\w* .*(biter|bitir|sonlan|cikis)/, "a16-hizmet"],
    [
      /(iki|2|dort|4)(ye|yle|ile|ye|de)? (bol|carp)\w* .*(hizli|kaydir)|hizli .*(bol|carp)/,
      "a12-kaydirma",
    ],
    [/(string|metin|dizi)\w* .*kopyala/, "a15-movs-lods-stos"],
    [/overflow|tasma bayragi/, "a04-bayraklar"],
    [/\bport/, "a16-port"],
    [/^mov\b.*(ne|nasil)|veri (tasi|kopyala)|deger ata/, "01-mov"],
    [
      /ekran\w* .*(yaz|bas|karakter|harf|yazi)|yazi yazdir|merhaba dunya/,
      "a16-hizmet",
    ],
    [/(klavye|tus|kullanici)\w* .*(oku|al|gir)/, "a16-hizmet"],
    [
      /(sayi|deger)\w* .*(karsilastir|esit mi|buyuk mu)|hangisi buyuk/,
      "a08-cmp-test",
    ],
    [/carp(ma|im|mak|ar)/, "a13-carpma"],
    [/bol(me|um|mek|er)\b|kalan/, "a13-bolme"],
    [/\b(eger|if|kosul)\b.*(nasil|yaz|kur|yok)|if else/, "a08-karar-kaliplari"],
    [/dongu.*(durmuyor|bitmiyor|sonsuz)|cx.*(sifir|bit)/, "a09-loop"],
    [/dizi\w* .*(gez|topla|eleman|dolas|oku)/, "a11-dizi-erisimi"],
    [/degisken|veri tanimla|\bdb\b|\bdw\b/, "a10-veri-tanimi"],
    [/fonksiyon|alt program|yordam|call/, "a14-call-ret"],
    [/negatif|eksi sayi/, "a01-isaretli-isaretsiz"],
    [/onalti(lik|li)|hex|ikili(k)? sayi/, "a01-ikilik-onaltilik"],
    [
      /(cift|tek) (mi|sayi)|bit(i|ler)? (kontrol|sifirla|ac|kapa)/,
      "a12-mantik",
    ],
    [/sifirlama|xor/, "a12-mantik"],
    [
      /gercek adres|fiziksel adres|segment.*(ofset|offset)/,
      "a10-segment-ofset",
    ],
    [/koseli (parantez|ayrac)|bellek(ten|e) (oku|yaz)/, "a11-bellek-mov"],
    [/fark\w* .*(mov|lea)|\blea\b/, "a11-lea"],
  ],
  tsql: [
    [/null = null|null\w* .*(esit|karsilastir)/, "t02-is-null"],
    [
      /ortak olmayan|(join|birlestir)\w* .*(kaybol|eksik|gelmiyor|cikmiyor|gorunmuyor)/,
      "t06-left-join",
    ],
    [
      /ortalama\w* .*(ustunde|altinda|uzerinde|yuksek|dusuk)/,
      "t07-alt-sorgular",
    ],
    [/(bos|null)\w* .*(yaz|yerine|goster|sifir)/, "t04-coalesce-ve-case"],
    [/tablo\w* (sil|kaldir)/, "t10-alter-table-ve-drop"],
    [/farkli .*var|kac farkli/, "t01-distinct"],
    [
      /ilk \d+ (harf|karakter)|(harf|karakter)\w* .*al(ma)?$/,
      "t04-metin-fonksiyonlari",
    ],
    [
      /(her|herbir) .*(son|ilk|en yeni) |sira numarasi|numara ver/,
      "t08-row-number-ve-rank",
    ],
    [
      /(sutun|kolon|baslik)\w* (ad|isim)\w* .*(goster|takma|gorun)|takma ad/,
      "t01-hesap-ve-takma-ad",
    ],
    [/(gore|basina) (say|adet)/, "t05-group-by"],
    [/en cok sat/, "t03-top"],
    [
      /(stok|stogu|fiyat|sayi)\w* (biten|sifir|kucuk|buyuk|ustunde|altinda)/,
      "t02-where",
    ],
    [
      /(tablo|tabloyu)\w* .*(birlestir|bagla|bir araya)|iki tablo/,
      "t06-inner-join",
    ],
    [
      /eslesmeyen|karsiligi (olmayan|yok)|siparis\w* (olmayan|vermeyen)/,
      "t06-left-join",
    ],
    [
      /satir\w* .*(cogal|tekrar ed|fazla gel)|cift(er)? cift(er)? gel/,
      "t06-cogalan-satir-hatasi",
    ],
    [/ilk \d+|ilk (bes|on|uc|kac) |en (cok|az) .*\d+ |son \d+/, "t03-top"],
    [
      /en (yuksek|dusuk|buyuk|kucuk|pahali|ucuz)|toplam(ini|i)? (bul|al)|ortalama|kac (kayit|satir|tane)|saydir|sayisini bul/,
      "t05-count-sum-ve-avg",
    ],
    [
      /(ayni|tekrar|yinele|cift|mukerrer)\w* .*(tek|goster|kaldir|ele)|benzersiz (liste|deger)/,
      "t01-distinct",
    ],
    [
      /null.*(esit|gelmiyor|bul|karsilastir|kontrol)|bos (olan|deger|kayit|alan)/,
      "t02-is-null",
    ],
    [/(kayit|satir|veri)\w* .*(sil|kaldir)|silme/, "t09-delete"],
    [/(kayit|satir|veri)\w* .*ekle|ekleme/, "t09-insert"],
    [
      /(kayit|satir|veri|deger|fiyat)\w* .*(guncelle|degistir)|guncelleme/,
      "t09-update",
    ],
    [/yanlislikla|geri al(ma|inir|abilir)?/, "t11-begin-commit-ve-rollback"],
    [
      /(sirala|siralama|alfabetik|buyukten kucuge|kucukten buyuge)/,
      "t03-order-by",
    ],
    [/(iceren|gecen|baslayan|biten)|harfiyle/, "t02-like"],
    [
      /arasinda(ki)?\b.*(fiyat|tarih|deger|kayit)|(fiyat|tarih|deger)\w* .*arasinda/,
      "t02-in-between",
    ],
    [
      /(gune|aya|yila|tarih\w*) .*(gore|fark|ekle|bul|al)|bugunun tarihi/,
      "t04-tarih-fonksiyonlari",
    ],
    [
      /(ad|metin|yazi)\w* .*(birlestir|buyuk harf|uzunluk|parca)/,
      "t04-metin-fonksiyonlari",
    ],
    [/tablo (nasil )?(olustur|yap|kur|ac)/, "t10-create-table"],
    [/sutun\w* .*(ekle|sil|degistir)/, "t10-alter-table-ve-drop"],
    [/sorgu\w* .*(yavas|hizlandir)|yavas/, "t13-sorgu-plani-okuma"],
    [
      /(her|kategori|bolum)\w* .*(icin|gore) (toplam|sayi|ortalama)|grupla/,
      "t05-group-by",
    ],
    [/kosula gore .*(yaz|deger)|sql.*if|case/, "t04-coalesce-ve-case"],
  ],
  javascript: [
    [/dizi\w* uzunlu/, "j05-diziler"],
    [/liste\w* .*(madde|oge) .*sayfa|sayfa\w* .*(madde|liste) ekle/, "j08-dom"],
    [/(metin|metni|yazi)\w* .*(parcala|bol|ayir)/, "j07-metin-islemleri"],
    [/kosul\w* gore/, "j03-if-else"],
    [/setinterval|zamanlayici/, "j09-asenkron"],
    [/dizi\w* .*(ara|bul)(ma|mak|rim|nir)?$/, "j05-dizi-metotlari"],
    [/dongu\w* .*dizi|dizi\w* .*(yazdir|dongu)/, "j03-for"],
    [/(input|kutu|alan|form)\w* .*(bos|dolu|kontrol)/, "j08-formlar"],
    [/nesne\w* .*(gez|dolas)/, "j06-nesneler"],
    [
      /(yuvarla|tam kism|ondalik)|(^| )\d+ \d+ (neden|niye|nicin|kac)/,
      "j02-operatorler",
    ],
    [/(iki|uc|cift) esittir|esittir.*fark/, "j02-esitlik"],
    [/^this\b|\bthis (neden|nedir|ne)/, "j06-this"],
    [/undefined|tanimsiz/, "j01-veri-turleri"],
    [
      /\bnan\b|(string|metin|yazi)\w* .*sayi(ya)? (cevir|donustur)|toplama .*(yan yana|birlestir)|1 1 11/,
      "j01-tur-donusumleri",
    ],
    [/(buton|dugme|tikla)\w*/, "j08-olaylar"],
    [/(form|kutu|input|alan)\w* .*(deger|oku|al|gonder)/, "j08-formlar"],
    [
      /(yazi|sayfa|html|baslik|oge|element)\w* .*(degistir|ekle|sil|sec|guncelle)/,
      "j08-dom",
    ],
    [
      /(yenile|kapat)\w* .*(kaybol|gid|sil|kal)|kalici kaydet|tarayicida sakla/,
      "j08-yerel-kayit",
    ],
    [
      /(sirala|siralama).*(yanlis|sayi)|sayi\w* .*sirala|dizi\w* .*sirala/,
      "j05-siralama",
    ],
    [/dizi\w* .*(ekle|sil|cikar)/, "j05-dizi-metotlari"],
    [/dizi\w* .*(gez|dolas)|tekrar tekrar/, "j03-for"],
    [
      /dizi\w* .*(filtrele|sec|topla|donustur)|toplamini bul/,
      "j05-map-filter-reduce",
    ],
    [/dongu.*(durmuyor|bitmiyor|sonsuz)/, "j03-while"],
    [
      /(nesne|dizi)\w* .*kopya|kopya\w* .*(degis|bozul)/,
      "j06-basvuru-ve-kopya",
    ],
    [/(sunucu|internet|api)\w* .*(veri|al|cek)|veri cek/, "j09-fetch"],
    [/bekle(t|me|sin)|saniye sonra|gecikme/, "j09-asenkron"],
    [
      /(sira|once|sonra)\w* .*(yanlis|farkli) (calis|yaz)|settimeout/,
      "j09-olay-dongusu",
    ],
    [/ekrana? yaz|konsol|console/, "j00-konsol"],
    [/hata(yi|lari)? yakala|try/, "j07-hata-yonetimi"],
    [
      /kodum (calismiyor|hata)|hata(yi)? (bul|ayikla)|debug/,
      "j11-hata-ayiklama",
    ],
    [
      /degisken\w* .*(disarida|goremiyor|erisemiyor|gorunmuyor)|not defined/,
      "j04-kapsam",
    ],
    [/tarih|saat(i)? (al|goster)/, "j07-tarih-ve-saat"],
    [/rastgele/, ""],
  ],
  git: [
    [/stash|zula|yarim (is|kalan)\w*|kenara/, "g02-stash"],
    [/rebase|yeniden taban/, "g03-rebase"],
    [
      /(commit|kayit|kayd)\w* .*(vazgec|geri al|iptal).*(kal|koru|silinme|dur)/,
      "g02-reset-kipleri",
    ],
    [/\b(soft|mixed|hard)\b|reset\w* .*(kip|tur|cesit)/, "g02-reset-kipleri"],
    [/surum numara|semver|anlamsal surum/, "g06-surum-numarasi"],
    [/\brelease\b|(surum|program)\w* .*(yayinla|paylas)/, "g06-release"],
    [/\btag\b|etiket/, "g06-etiket"],
    [/readme|beni oku/, "g06-readme"],
    [/lisans|license|acik kaynak/, "g06-lisans"],
    [/(proje|github)\w* .*(sun|goster|tanit)|portf/, "g06-proje-sunumu"],
    [/\bissue|hata bildir/, "g05-issue"],
    [/(kod|pull request|\bpr\b)\w* .*incele|code review/, "g05-kod-inceleme"],
    [/origin|uzak depo|remote/, "g04-uzak-depo"],
    [/iyi (bir )?commit|commit (mesaj|ileti)/, "g01-iyi-commit"],
    [/neyi degistir|git show|fark\w* .*oku/, "g01-farki-oku"],
    [
      /(git ile github|github ile git|github nedir|github ne ise)/,
      "g00-github-nedir",
    ],
    [
      /(parola|sifre|anahtar|gizli)\w* .*(gonder|yukle|push|koy|sizdi|kaldi)/,
      "g05-sizan-bilgi",
    ],
    [/(ortak yazar|co authored|birlikte yaz)/, "g05-ortak-calisma"],
    [/(pull request|\bpr\b|fork)/, "g05-fork-ve-pull-request"],
    [/(cakis|conflict|<<<<)/, "g03-cakisma"],
    [
      /(push|gonder)\w* .*(red|kabul|olmuyor|rejected|hata)|rejected|fetch first/,
      "g04-reddedilen-push",
    ],
    [
      /(arkadas|ekip)\w* .*(al|cek|indir|gor)|guncel hali|son hali al/,
      "g04-fetch-ve-pull",
    ],
    [
      /(github|site)\w* .*(gonder|yukle|at|koy)|nasil gonder|clone|kopyala|indir/,
      "g04-clone-ve-push",
    ],
    [
      /(commit)\w* .*(geri|iptal|sil|duzelt|degistir)|revert|amend|reset/,
      "g02-commiti-geri-al",
    ],
    [
      /(degisiklik|dosya)\w* .*(geri al|vazgec|eski hal|bozdum|bozul)|eski haline|geri getir|restore/,
      "g02-degisikligi-geri-al",
    ],
    [/(gormesin|yok say|gitignore|alma(sin|z)|girmesin)/, "g01-yok-sayma"],
    [/(dal|branch)\w* .*(birles|kat|al)|merge/, "g03-birlestirme"],
    [/(dal|branch)\w* .*(ac|olustur|gec|degis)|yeni dal/, "g03-dal-acma"],
    [/(ne degis|fark|gecmis|kim yazdi|log)/, "g01-gecmisi-oku"],
    [
      /(kaydet|commit)\w* .*(nasil|yap)|nasil kaydet|staging|hazirlik/,
      "g01-hazirla-ve-kaydet",
    ],
    [
      /(ad|isim|e posta|eposta|email)\w* .*(ayarla|tanit)|kim oldugun|komut satiri|terminal/,
      "g00-git-bash",
    ],
  ],
  web: [
    [/z index|(ustune|onune|arkasina) (gec|cik|dus)/, "w05-konumlandirma"],
    [
      /semantik|anlamli etiket|(header|main|section|article|nav) .*(ne|fark)/,
      "w01-anlamli-yapi",
    ],
    [/arka plan\w* .*(resim|foto|gorsel)|video/, ""],
    [
      /(yazi|metin|icerik|kutu)\w* .*(tasiyor|disina|sigmiyor)/,
      "w04-kutu-modeli",
    ],
    [/(yazi|metin|baslik|paragraf)\w* .*ortala/, "w04-blok-ve-satirici"],
    [/satir araligi|satirlar arasi|line height/, "w03-renk-ve-yazi"],
    [/(ilk|son|tek|cift) (eleman|oge|madde|satir)/, "w05-sozde-ogeler"],
    [/hamburger|menu\w* .*(ac|kapa)/, "w07-uc-dil-birlikte"],
    [/menu (yap|olustur|ekle)|ust menu/, "w01-anlamli-yapi"],
    [/sayfa\w* .*(iki|uc|bolum)\w* (bol|ayir)/, "w05-grid"],
    [/kose\w* yuvarla|yuvarlak kose|golge/, "w04-kutu-modeli"],
    [/(dikey|ortaya|ortala|ortada)/, "w05-flexbox"],
    [/yan yana|ayni satira? (koy|al|diz)/, "w05-flexbox"],
    [
      /(telefon|mobil|dar ekran|kucuk ekran)|ekrana gore|responsive|yana kay/,
      "w06-duyarli-tasarim",
    ],
    [
      /(sabit(le|lenir|lemek|leme)|yukarida (kal|dur|tut)|kosede|ust uste)/,
      "w05-konumlandirma",
    ],
    [
      /(css|kural|stil|renk)\w* .*(calismiyor|uygulanmiyor|gelmiyor|degismiyor|islemiyor)/,
      "w03-oncelik-ve-kalitim",
    ],
    [
      /(yazi|metin|arka plan|zemin)\w* .*(renk|rengi|font|boyut|buyut)|yazi tipi/,
      "w03-renk-ve-yazi",
    ],
    [
      /kenar(lik)?\w* .*(bosluk|ekle|cizgi)|(ic|dis) bosluk|bosluk birak|cerceve/,
      "w04-kutu-modeli",
    ],
    [
      /(dugme|buton)\w* .*(yap|ekle|olustur)|(kutu|alan)\w* .*(yazi gir|metin gir)|kayit formu|input/,
      "w02-formlar",
    ],
    [/zorunlu|bos birak|gecerli mi/, "w02-form-denetimi"],
    [
      /resim\w* .*(bozul|bas(ik|il)|yassi|oran|buyu|kirp|tasiyor)/,
      "w06-resim-orani",
    ],
    [
      /(resim|foto|gorsel)\w*|link|baglanti|baska sayfa/,
      "w00-baglantilar-ve-resimler",
    ],
    [
      /tablo|madde|liste\w* .*(yap|ekle)|noktalari kaldir/,
      "w01-listeler-ve-tablolar",
    ],
    [
      /uzerine gelince|fare gel|animasyon|hareket|yumusak/,
      "w06-gecis-ve-hareket",
    ],
    [/kalin|italik|alt satir|satir atla|baslik yap/, "w00-basliklar-ve-metin"],
    [/(sutun|izgara|galeri)/, "w05-grid"],
    [/sayfa(yi)? (yap|olustur|basla)|nereden basla/, "w00-ilk-sayfa"],
    [/(tikla|javascript)\w*/, "w07-uc-dil-birlikte"],
    [
      /genislik\w* .*(yazi|ver).*(olmuyor|calismiyor)|gizle/,
      "w04-blok-ve-satirici",
    ],
  ],
};

export const YARDIM_DILLERI = Object.keys(KALIPLAR) as YardimDili[];

/**
 * Sorunun gösterdiği ders. Bulunamazsa `undefined`; konu derslerde yoksa boş metin döner ve sözcük aramasına da
 * gidilmez: yakın görünen ama ilgisiz bir ders göstermek yanıltır.
 */
export function konusmaDersi(
  dil: YardimDili,
  soru: string,
): string | undefined {
  const s = sade(soru);
  const ders = KALIPLAR[dil].find(([r]) => r.test(s))?.[1];
  return ders ? `${dil}.${ders}` : ders;
}

/** Kalıpların gösterdiği bütün dersler; sınama her birinin gerçekten bulunduğunu denetler. */
export const konusmaDersleri = () =>
  Object.entries(KALIPLAR).flatMap(([dil, l]) =>
    l.filter(([, d]) => d).map(([, d]) => `${dil}.${d}`),
  );
