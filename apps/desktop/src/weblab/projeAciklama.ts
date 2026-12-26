/** Web projelerinin çözüm açıklaması ve başka bir doğru yol (0.9.6). Anahtar, proje kimliğidir. */
export const PROJE_ACIKLAMA: Record<
  string,
  { neden: string[]; baskaYol: string }
> = {
  tanitim: {
    neden: [
      "header ve main, sayfanın bölümlerini adlandırır. Ekran okuyucu kullanan biri main bölümüne tek tuşla geçer.",
      "Çalışma saatleri birbirine denk maddelerden oluşur; bu yüzden paragraf değil listedir.",
      "max-width geniş ekranda satırı kısa tutar, dar ekranda ise sayfayı zorlamaz. width kullanılsaydı telefonda yana kayma olurdu.",
    ],
    baskaYol:
      "Ortalamayı margin: 0 auto yerine main { width: min(90%, 40rem); margin-inline: auto; } ile de yapabilirsin. min, iki değerin küçüğünü seçer.",
  },
  urunler: {
    neden: [
      "Temel kurallar telefon içindir; sütunlar yalnız yer varken, @media içinde açılır. Tersini yapsaydın telefonda kuralları geri almak gerekirdi.",
      "Kartın iç boşluğu padding, kartlar arasındaki boşluk gap ile verilir. Böylece kenardaki kartta fazladan boşluk kalmaz.",
      "Karta width verilmez; grid sütunu kadar yer kaplar. İç boşluk ve kenarlık bu yerin içinde kalır, kart taşmaz.",
    ],
    baskaYol:
      "Medya sorgusu yazmadan grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)) da kullanılabilir. Sütun sayısını o zaman ekran değil, kalan yer belirler.",
  },
  form: {
    neden: [
      "label for ile alana bağlanınca yazıya dokunmak da alanı açar; ekran okuyucu alanın adını söyler.",
      'type="email" telefonda @ işaretli klavyeyi açar. Yine de sunucuya giden veri sunucuda ayrıca denetlenmelidir.',
      "preventDefault, sayfanın yenilenmesini durdurur; yoksa yazdığın sonuç metni hemen silinirdi.",
      'Sonuç role="status" taşıdığı için değiştiğinde kendiliğinden okunur.',
    ],
    baskaYol:
      "Denetimi tarayıcıya bırakabilirsin: alanlara required yaz ve formda novalidate kullanma. Uyarının metnini o zaman tarayıcı seçer.",
  },
  pano: {
    neden: [
      "İş oluşturma tek fonksiyondadır; hem baştaki işler hem yeni eklenenler aynı yoldan geçer.",
      "Kullanıcının yazdığı metin textContent ile yazılır. innerHTML kullanılsaydı metindeki etiketler sayfaya eklenirdi.",
      "Metin trim ile kırpılıp boş mu diye bakılır; yalnız boşluk yazılan iş eklenmez.",
    ],
    baskaYol:
      "Her düğmeye ayrı dinleyici vermek yerine listeye tek bir click dinleyicisi koyup event.target.closest('button') ile basılanı bulabilirsin. Sonradan eklenen işler için yeni dinleyici gerekmez.",
  },
  menu: {
    neden: [
      "th ve scope, fiyatın hangi içeceğe ait olduğunu ekran okuyucuya bildirir.",
      "Fiyatlar sağa hizalanınca basamaklar alt alta gelir ve karşılaştırmak kolaylaşır.",
      "border-collapse: collapse, yan yana iki hücrenin kenarlığını tek çizgide birleştirir.",
    ],
    baskaYol:
      "Satırları ayırmak için kenarlık yerine tbody tr:nth-child(even) ile bir satır atlayarak zemin rengi verebilirsin.",
  },
  onarim: {
    neden: [
      "Yana kaymanın nedeni sabit genişliktir. width yerine max-width yazınca kutu dar ekranda küçülür.",
      "max-width: 100% ve height: auto, resmi kutusunda tutar ve oranını korur.",
      "Küçük ekranda da yazı 16 piksel kalır; okur sayfayı yakınlaştırmak zorunda olmaz.",
    ],
    baskaYol:
      "Hangi öğenin taştığını ararken önizlemenin öğe ağacında kutu genişliklerine bak: ekran genişliğinden büyük olan ilk öğe sorunun kaynağıdır.",
  },
  sorular: {
    neden: [
      "Başlık bir button öğesidir; klavye, odak ve tıklama kendiliğinden çalışır. div kullanılsaydı bunları elle eklemek gerekirdi.",
      "aria-expanded, yanıtın açık olup olmadığını söyler. Görünen durumla birlikte değişmelidir.",
      "Yanıt hidden ile gizlenir; kapalıyken klavye sırasına ve ekran okuyucuya da girmez.",
    ],
    baskaYol:
      "HTML'nin details ve summary öğeleri aynı işi hiç JavaScript yazmadan yapar. Görünüşü üzerinde daha az denetimin olur.",
  },
  hesap: {
    neden: [
      "Alanın değeri her zaman metindir. Number ile sayıya çevrilmezse + işareti toplamak yerine yan yana yazardı.",
      "Hesap kuruş üzerinden yapılıp Math.ceil ile yukarı yuvarlanır; toplanan para hesaptan eksik kalmaz.",
      "Önce boş alan, sonra geçersiz kişi sayısı denetlenir. Böylece sonuçta NaN ya da Infinity görünmez.",
    ],
    baskaYol:
      "Kalan kuruşu bir kişiye ekleyebilirsin: 100 TL için iki kişi 33,33, bir kişi 33,34 öder. Toplam o zaman tam çıkar.",
  },
  galeri: {
    neden: [
      "aspect-ratio kutunun oranını, object-fit: cover ise resmin kutuyu ezilmeden doldurmasını sağlar. İkisi ayrı işlerdir.",
      "figure ve figcaption, yazıyı resme bağlar. alt metni ise resim görünmediğinde onun yerine geçer; ikisi aynı şeyi yinelemez.",
      "auto-fit ve minmax, ekrana sığdığı kadar sütun açar; ayrıca medya sorgusu gerekmez.",
    ],
    baskaYol:
      "Fotoğrafın kırpılması istenmiyorsa object-fit: contain kullan. Resmin tamamı görünür, kutuda boş yer kalabilir.",
  },
  iskelet: {
    neden: [
      "grid-template-areas düzeni bir çizim gibi gösterir; HTML sırasına dokunmadan yalnız alanların yeri değişir.",
      "HTML sırası okunma sırasıdır. Telefonda ve ekran okuyucuda sayfa bu sırayla ilerler.",
      "Başlık position: sticky ile üstte kalır ama fixed gibi akıştan çıkmaz; altındaki içerik örtülmez.",
    ],
    baskaYol:
      "Alan adı yerine çizgi numarası da verebilirsin: main { grid-column: 2; }. Az alanlı sayfada kısa, çok alanlıda izlemesi zordur.",
  },
  uyelik: {
    neden: [
      "clamp, yazı boyunu ekranla birlikte büyütür ama alt ve üst sınırı aşmaz.",
      "Ana renk tek bir CSS değişkenindedir; değiştirmek için tek satıra dokunmak yeter.",
      "Onay işareti ::before ile eklenir. Yalnız süs olduğu için HTML'de yer almaz.",
      "Etiketin yeri karta göre belirlenir; bunun için kartta position: relative gerekir.",
    ],
    baskaYol:
      'İşareti ::before yerine li::marker { content: "✓ "; } ile de verebilirsin. Hizasını liste kendisi yapar.',
  },
  tarif: {
    neden: [
      "Malzemelerin sırası önemsizdir, ul; adımların sırası önemlidir, ol. Liste türü bu bilgiyi taşır.",
      "Başlıklar h1 ve h2 diye iner; ekran okuyucu kullanan biri başlıklar arasında gezerek yapılışa atlar.",
      "strong önemi bildirir ve okunuşa da yansıyabilir. Yalnız kalın görünüm istenseydi CSS yeterdi.",
    ],
    baskaYol:
      "Malzeme ve ölçüsünü ayrı göstermek istersen dl kullan: dt malzemenin adı, dd ölçüsü olur.",
  },
  ozgecmis: {
    neden: [
      "tel: ve mailto: adresleri işi telefonun ya da e-posta programının kendisine bırakır; JavaScript gerekmez.",
      "padding, kenarlıkla yazı arasını; margin, iki bölümün arasını açar. Kenarlık bu iki boşluğun sınırıdır.",
      "Kenarlık eklenince paragrafların dış boşluğu bölümün içinde kalır. Bu yüzden bölümler arası boşluk ayrıca verilir.",
    ],
    baskaYol:
      "Bölümleri main içine alıp display: grid ve gap: 16px verirsen margin yazmadan aynı aralığı elde edersin.",
  },
  program: {
    neden: [
      "rowspan, hücreyi alttaki satıra uzatır. Alttaki satırda o sütunun hücresi yazılmaz; yazılırsa tablo sağa kayar.",
      "scope, başlığın sütuna mı satıra mı ait olduğunu söyler. Ekran okuyucu hücreyi “Çarşamba, 11.00, Resim” diye okuyabilir.",
      'Kaydırma tablonun kabındadır; sayfanın geri kalanı yerinde durur. tabindex="0" klavyeyle kaydırmayı da sağlar.',
    ],
    baskaYol:
      "Çok dar ekranda tabloyu günlere göre ayrı listelere bölmek de doğru bir seçimdir. Sütunları karşılaştırmak o zaman zorlaşır.",
  },
  yazi: {
    neden: [
      "ch birimi seçili yazı tipindeki 0 rakamının genişliğidir. max-width: 65ch, yazı boyu değişse de satırı benzer uzunlukta tutar.",
      "Birimsiz line-height yazı boyuyla çarpılır; başlıkta da paragrafta da doğru aralık çıkar.",
      "sticky öğe ancak kapsayıcısında gidecek yer varsa yapışır. align-self: start, içindekileri kendi boyunda tutarak bu yeri bırakır.",
    ],
    baskaYol:
      "İki sütun flex ile de kurulur. İçindekiler sağda dursun istersen HTML sırasını değiştirmeden flex-direction: row-reverse yazabilirsin; klavye sırası yine HTML'dekidir.",
  },
  gezinme: {
    neden: [
      "a satır içi bir öğedir; dikey padding satırı büyütmez. display: block, dokunulan alanı gerçekten 44 piksele çıkarır.",
      "Açık sayfa hem çizgi hem kalınlıkla belirtilir; renkleri ayırt edemeyen biri de görür.",
      "outline: none klavyeyle gezeni kör bırakır. :focus-visible ile çizgi yalnız klavye kullanılırken gösterilir.",
      "Kenarlık baştan saydam çizilir; seçilince satır yerinden oynamaz.",
    ],
    baskaYol:
      "Medya sorgusu yerine ul için flex-wrap: wrap yeterli olabilir: sığmayan bağlantı alt satıra iner. Bağlantı sayısı artınca iki satırlı menü çıkar.",
  },
  tema: {
    neden: [
      "Kurallar rengi değil değişkeni kullanır. Koyu tema yalnız değişkenlerin değerini değiştirir; hiçbir kural yeniden yazılmaz.",
      "JavaScript renk bilmez, yalnız sınıfı açıp kapatır. Tasarım değişince koda dokunmak gerekmez.",
      "Düğmenin adı aynı kalır, durumunu aria-pressed söyler: “Koyu tema, basılı”.",
    ],
    baskaYol:
      "Hiç düğme istemezsen değişkenleri @media (prefers-color-scheme: dark) içinde değiştir. Sayfa o zaman bilgisayarın temasına uyar.",
  },
  koltuk: {
    neden: [
      "Her koltuk bir onay kutusudur; klavye, odak ve seçili durumu tarayıcı yönetir.",
      "Tek dinleyici formdadır. change olayı kutudan forma çıktığı için sekiz kutuya ayrı dinleyici gerekmez.",
      "Özet her değişiklikte baştan hesaplanır. Bir sayaç artırılıp azaltılsaydı bir hata sonrasında gerçek seçimden ayrı düşebilirdi.",
      "disabled yalnız görünüşü değiştirmez, seçilmeyi de engeller. Satışı kesinleştirirken sunucu yine denetlemelidir.",
    ],
    baskaYol:
      "Seçilenleri bir Set içinde tutup click olayında ekleyip çıkarabilirsin. Seçim sırasını korur ama kutularla ayrı tutulan ikinci bir kayıt olur.",
  },
  katalog: {
    neden: [
      "toLocaleLowerCase('tr') “İ” harfini “i”, “I” harfini “ı” yapar. Dil verilmezse “İnce”, “ince” ile eşleşmez.",
      "Liste her aramada veriden yeniden çizilir; ekrandaki ile veri birbirinden ayrılmaz.",
      "Metin textContent ile yazıldığı için aranan işaretler etiket sayılmaz.",
      "Sonuç sayısı duyurulur; ekran okuyucu kullanan biri listenin değiştiğini bilir.",
    ],
    baskaYol:
      "Listeyi bir kez çizip uymayan maddelere hidden vermek de olur. Az kayıtta daha kısadır; binlerce kayıtta sayfa ağırlaşır.",
  },
  gosterge: {
    neden: [
      "Çubuk da tablo da aynı diziden çıkar; veri değişince ikisi birlikte değişir.",
      "Yükseklik, en büyük değere oranla yüzde olarak verilir. Yeni ve daha büyük bir ay eklenince ötekiler kendiliğinden kısalır.",
      "--oran değişkenini JavaScript yazar, nasıl çizileceğine CSS karar verir. Yatay çubuğa geçmek için yalnız CSS değişir.",
      "Aynı bilgi tabloda olduğu için grafik aria-hidden ile atlanır; sayılar iki kez okunmaz.",
    ],
    baskaYol:
      "Grafiği SVG rect öğeleriyle de çizebilirsin. Eksen çizgisi ve eğik yazı gerekiyorsa daha uygundur; basit çubuk için div yeterlidir.",
  },
  basvuru: {
    neden: [
      "İki adım aynı formdadır. Gizlenen alanın değeri silinmez, gönderirken de forma katılır.",
      'type yazılmayan button formu gönderir. İleri ve Geri bu yüzden type="button" taşır.',
      "Adım değişince odak yeni alana taşınır; klavye kullanan biri sayfanın başına dönmez.",
      "İkinci adım baştan hidden ile gelir; böylece sayfa açılırken bir an görünüp kaybolmaz.",
    ],
    baskaYol:
      "Adımları ayrı sayfalar yapıp bilgiyi localStorage'da taşıyabilirsin. Sayfa yenilense de yazılanlar durur; ortak bilgisayarda kişisel bilgi bırakmamaya dikkat et.",
  },
};
