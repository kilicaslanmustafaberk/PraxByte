/**
 * Temel terimlerin teknik açıklaması (0.9.9). Sözlükteki kısa anlam ilk kez okuyan içindir; bu metin aynı terimin
 * makinede ya da araçta nasıl çalıştığını anlatır. Yalnız kısa anlamı yetmeyen terimlere yazılır.
 */
export const TEKNIK: Record<string, string> = {
  "cpp|compiler":
    "Kaynağı sözcüklere ayırır, yazım ve tür kurallarını denetler, ara gösterimi iyileştirir ve seçilen işlemci için nesne dosyası (.o, .obj) üretir. Her .cpp dosyasını tek başına çevirir; başka dosyadaki fonksiyonun gövdesini görmez.",
  "asm8086|compiler":
    "Derleyici tek satırdan birçok makine komutu üretebilir. NASM gibi bir assembler ise her komutu neredeyse bire bir makine koduna çevirir.",
  "python|interpreter":
    "CPython dosyayı önce bayt koduna (bytecode) çevirir, sonra bu komutları kendi sanal makinesinde yürütür. Yazım hatası çeviri sırasında, NameError gibi hatalar ise satır yürütülürken çıkar.",
  "c|linker":
    "Her nesne dosyasında sağlanan ve aranan adların listesi vardır. Bağlayıcı bunları eşler ve adreslerini yerleştirir. Aranan ad bulunamazsa undefined symbol, iki yerde sağlanırsa duplicate symbol hatası verir.",
  "cpp|linker":
    "Nesne dosyalarındaki adları eşleyip adreslerini doldurur. C++’ta adlara parametre türleri de işlenir; bu yüzden topla(int) bildirip topla(double) yazarsan derleme geçer, bağlama durur.",
  "asm8086|linker":
    "Ayrı derlenen parçalardaki etiketleri tek adres düzenine yerleştirir. Tek dosyadan üretilen .COM programında NASM bu işi kendisi yapar; bağlayıcı gerekmez.",
  "cpp|runtime":
    "Aynı sözcük iki anlamda geçer: programın çalıştığı süre ve o sırada programa destek veren hazır kod (main’den önceki hazırlık, istisnaların taşınması gibi).",
  "cpp|variable":
    "Derleyici değişkene türünün boyutu kadar yer ayırır; yerel değişken çoğunlukla yığında ya da yalnız bir yazmaçta durur. Ad yalnız kaynakta vardır, makine kodunda adres ya da yazmaç kalır.",
  "c|variable":
    "Türü, kaplayacağı bayt sayısını ve bitlerin nasıl okunacağını belirler. Yerel değişkene ilk değer verilmezse değeri belirsizdir; static ve genel değişkenler sıfırla başlar.",
  "python|variable":
    "Ad, nesnenin kendisi değil ona giden bir bağdır. Atama nesneyi kopyalamaz; adı başka nesneye bağlar. Bu yüzden iki ad aynı listeyi gösterebilir.",
  "javascript|variable":
    "let ve const en yakın { } bloğunda, var ise fonksiyonun tamamında geçerlidir. const adın başka değere bağlanmasını engeller; gösterdiği nesnenin içi yine değişebilir.",
  "c|pointer":
    "Bir adres tutan değişkendir. Türü, * ile okununca kaç bayt alınacağını ve + 1 ile kaç bayt ilerleneceğini belirler: int * bir artınca adres sizeof(int) kadar büyür.",
  "asm8086|pointer":
    "8086’da işaretçi çoğunlukla 16 bitlik ofsettir ve BX, BP, SI ya da DI içinde durur. Başka segmenti gösterecekse segment ile ofset birlikte, 32 bit olarak saklanır.",
  "cpp|reference":
    "Var olan nesnenin ikinci adıdır. Başlatılmadan bildirilemez ve sonradan başka nesneye bağlanamaz. Fonksiyon parametresinde derleyici bunu çoğunlukla adres geçirerek uygular.",
  "javascript|reference":
    "Nesne ve dizi değişkeni içeriğin kendisini değil ona giden başvuruyu tutar. Fonksiyona verilen de bu başvurunun kopyasıdır; içeriği değiştirmek dışarıdan görünür, değişkene yeni nesne atamak görünmez.",
  "c|array":
    "Elemanlar bellekte aralıksız durur. d[i] ifadesi *(d + i) demektir ve sınır denetlenmez. Dizi adı çoğu ifadede ilk elemanın adresine dönüşür; sizeof ve & bunun dışındadır.",
  "cpp|array":
    "Yerleşik dizinin boyu derlemede bellidir ve [] sınırı denetlemez. std::array aynı yerleşimi boyunu taşıyan bir türle verir; at() sınırı aşınca istisna atar.",
  "javascript|array":
    "Anahtarları sayı olan özel bir nesnedir; boyu kendiliğinden büyür. Olmayan indis hata vermez, undefined döndürür.",
  "asm8086|array":
    "Derleyici desteği yoktur; adresi sen hesaplarsın: başlangıç + indis × eleman boyutu. Sözcük dizisinde indis ikiyle çarpılır.",
  "c|heap":
    "malloc bu bölgeden istenen baytta blok ayırır ve boyunu kendi kaydında tutar; free bu kaydı kullanır. Blok fonksiyon bitince silinmez, free ile sen geri verirsin.",
  "asm8086|interrupt":
    "İşlemci bayrakları, CS’yi ve IP’yi yığına koyar, IF ile TF’yi sıfırlar ve tür × 4 adresindeki ikiliden yordamın yerini okur. IRET üçünü geri yükler.",
  "tsql|query":
    "SELECT yazdığın sırayla işlenmez. Mantıksal sıra FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY biçimindedir. SQL Server aynı sonucu verecek en ucuz yolu kendisi seçer.",
  "tsql|transaction":
    "Değişiklikler önce işlem günlüğüne yazılır. COMMIT günlük kaydı kalıcı olunca tamamlanır; ROLLBACK aynı kayıtla değişikliği geri alır. Bu sırada tutulan kilitler başka işlemleri bekletebilir.",
  "tsql|commit":
    "İç içe BEGIN TRANSACTION kullanılınca içteki COMMIT yalnız @@TRANCOUNT sayacını azaltır. Veri, en dıştaki COMMIT ile kalıcı olur.",
  "git|commit":
    "Dosyaların o andaki görüntüsünü (tree), önceki commit’in kimliğini, yazarı ve iletiyi tutan bir nesnedir. Kimliği bu içerikten hesaplanır; içerik değişirse yeni bir commit oluşur.",
  "git|branch":
    "Tek bir commit kimliği tutan küçük bir kayıttır. Commit yapınca bulunduğun dal yeni commit’e ilerler. Dal açmak dosyaları kopyalamaz.",
  "git|merge":
    "Git iki dalın ortak atasını bulur ve üç sürümü karşılaştırır. Dallardan biri hiç ilerlemediyse yalnız dal işaretini taşır (fast-forward); yoksa iki ebeveynli bir commit oluşturur.",
  "git|conflict":
    "Ortak ataya göre iki tarafın aynı satırları farklı değiştirmesidir. Git hazırlık alanında üç sürümü birden tutar; git add ile çözdüğünü bildirince tek sürüm kalır.",
  "git|repository":
    "Geçmiş, dallar ve ayarlar .git klasöründedir; çalışma klasöründeki dosyalar yalnız seçili commit’in açılmış hâlidir. .git silinirse geçmiş de gider.",
  "elektronik|voltage":
    "İki nokta arasındaki elektriksel enerji farkının yüke bölümüdür (V = J / C). Bu yüzden hep iki nokta arasında ölçülür; “5 V’luk bacak” denince ikinci nokta GND’dir.",
  "elektronik|current":
    "Bir kesitten saniyede geçen yüktür (A = C / s). Seri kolda her yerde aynıdır; düğümde ise giren toplam çıkan toplama eşittir. Ölçmek için ölçü aleti kola seri bağlanır.",
  "elektronik|resistance":
    "Uçlardaki gerilimin geçen akıma oranıdır (R = V / I). Isıya dönüşen güç I² × R olur; bu nedenle direncin ohm değerinin yanında watt değeri de seçilir.",
  "elektronik|pulse-width modulation":
    "Uno’nun analogWrite değeri 0–255 arasındadır ve açık kalma oranını verir. Sinyal 3, 9, 10 ve 11 numaralı bacaklarda yaklaşık 490, 5 ve 6’da yaklaşık 980 Hz’dir. Gerilim her an 0 ya da 5 V’tur; değişen ortalamadır.",
  "python|debugging":
    "Düzeni şudur: hatayı en küçük girdiyle yinele, tahminini yaz, tek bir değeri gözle, tahmini ele ya da doğrula. Aynı anda iki şeyi değiştirirsen hangisinin düzelttiğini bilemezsin.",
  "javascript|debugging":
    "Durma noktası programı satır yürütülmeden önce durdurur; o anki değişkenler ve çağrı yığını görünür. console.log ise nesneyi açtığın andaki hâliyle gösterebilir.",
  "cpp|exception":
    "throw, uygun catch bulunana kadar çağrı yığınını yukarı doğru çözer. Bu sırada aradaki yerel nesnelerin yıkıcıları çalışır. Uygun catch yoksa std::terminate çağrılır.",
  "python|exception":
    "Her hata bir sınıftır ve sınıflar ağaç oluşturur. except LookupError hem KeyError’ı hem IndexError’ı yakalar. Yakalanmayan hata, çağrıları gösteren Traceback ile programı bitirir.",
  "javascript|exception":
    "throw çağrı yığınını en yakın try/catch’e kadar çözer. Promise içindeki hata bu yolla yakalanmaz; await ya da .catch gerekir.",
};
