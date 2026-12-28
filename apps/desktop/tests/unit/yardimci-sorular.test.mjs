import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { CATALOG } from "../../src/lessons/catalog.ts";
import { sozluk } from "../../src/lessons/terimler.ts";
import { adBolumleri } from "../../src/ogretmen/cekirdek.ts";
import { konusmaDersleri } from "../../src/ogretmen/konusma.ts";
import { dilKaynaklari, soruYaniti } from "../../src/ogretmen/yardimci.ts";

const dizin = JSON.parse(
  readFileSync(
    new URL("../../src/lessons/dizin.json", import.meta.url),
    "utf8",
  ),
);

/** Öğrencinin yazacağı biçimde sorular ve yanıtın dayanması gereken ders. Boş ders: konu derslerde yok. */
const SORULAR = {
  cpp: `
dizinin elemanlarını nasıl gezerim = c06-diziler
iki sayıyı nasıl toplarım = c03-aritmetik
7 / 2 neden 3 çıkıyor? = c03-aritmetik
10 % 3 neden 1 oluyor? = c03-aritmetik
pointer ne işe yarar = c09-pointer-mantigi
segmentation fault neden olur = c10-bellek-hatalari
vektöre eleman ekleme = c16-vector
string uzunluğu nasıl bulunur = c06-string-temel
for ile while farkı nedir = c05-for-dongusu
ondalıklı sayı neden yanlış çıkıyor = c02-veri-turleri
dosyaya nasıl yazarım = c15-dosya-islemleri
kullanıcıdan sayı alma = c02-cin
program neden durmuyor = c05-while-dowhile
döngüden nasıl çıkarım = c05-break-continue
adı soyadı boşluklu okuma = c06-getline
sayı tek mi çift mi = c04-if-else
referans nedir = c09-referanslar
kalıtım nedir = c13-kalitim
iki sayının büyüğünü bulma = c04-if-else
değişken nasıl tanımlanır = c02-degiskenler
sınıftan nesne oluşturma = c12-sinif-nesne
constructor nedir = c12-constructor-destructor
switch nasıl kullanılır = c04-switch-case
unique_ptr nedir = c19-akilli-pointerlar
lambda nedir = c17-lambda
enum nedir = c11-enum
fonksiyon nasıl yazılır = c07-fonksiyon-temel
recursion nedir = c07-ozyineleme
diziyi sıralama = c22-siralama
const nedir = c02-sabitler
auto ne yapar = c20-auto
bağlı liste nedir = c21-bagli-liste
rastgele sayı üretme =
bugün hava nasıl =
bir sayının faktöriyelini hesaplama = c07-ozyineleme
dizinin ortalamasını bulma = c06-diziler
fonksiyona dizi gönderme = c09-pointer-dizi
include ne işe yarar = c01-ilk-program
kodum derlenmiyor = c08-derleyici-iletileri
private ve public farkı = c12-kapsulleme
virtual ne demek = c13-cok-bicimlilik
dizi boyutunu aşınca ne olur = c10-bellek-hatalari
girilen sayı negatifse uyarı verme = c04-if-else`,
  c: `
scanf neden & ister = k02-scanf
malloc NULL döndürür mü = k08-malloc-ve-free
ekrana nasıl yazı yazdırırım = k01-ilk-program
printf içinde %d ne demek = k01-bicim-belirtecleri
program derlenmiyor ne yapmalıyım = k01-hata-okuma
iki metnin aynı olup olmadığını nasıl anlarım = k05-string-h
metinleri == ile neden karşılaştıramıyorum = k05-string-h
klavyeden sayı nasıl okunur = k02-scanf
scanf neden adres istiyor = k02-scanf
7 / 2 neden 3 çıkıyor = k02-aritmetik
sayının tek mi çift mi olduğunu bulma = k02-aritmetik
işaretçi ne işe yarar = k06-adres-ve-isaretci
fonksiyon içinden değişkeni nasıl değiştiririm = k06-isaretci-parametre
dizinin boyutunu aşarsam ne olur = k10-tanimsiz-davranis
bellek sızıntısı nedir = k08-malloc-ve-free
kullanıcının girdiği kadar yer nasıl ayırırım = k08-malloc-ve-free
dizi sonradan büyür mü = k08-buyuyen-dizi
boşluklu ad soyad nasıl okunur = k05-satir-okuma
metin diziye sığmazsa ne olur = k10-guvenli-metin
strcpy yapınca program çöktü = k10-guvenli-metin
dosyaya nasıl kayıt yaparım = k09-dosya
kendi başlık dosyamı nasıl yazarım = k09-cok-dosya
bir öğrencinin adını ve notunu birlikte nasıl tutarım = k07-struct
döngü hiç bitmiyor = k03-while
diziyi baştan sona nasıl gezerim = k05-diziler
döngüden nasıl çıkarım = k03-while
metnin uzunluğu nasıl bulunur = k05-string-h
sayı taşınca neden eksi çıkıyor = k02-tamsayi-turleri
fonksiyon kendini çağırabilir mi = k04-ozyineleme
web sitesi nasıl yapılır =`,
  elektronik: `
A0 pini kaç volta kadar okur = e05-analog-giris
miliamper kaç amper = e00-elektrik-nedir
analogWrite hangi pinlerde çalışır = e05-pwm
led neden yanıyor ama direnç olmadan bozuluyor = e03-led-ve-direnc
ledim yanmıyor neden = e03-led-ve-direnc
direnç değerini nasıl hesaplarım = e01-ohm-kanunu
pil neden ısınır kısa devre mi = e00-kapali-devre
volt ile amper farkı ne = e00-elektrik-nedir
lambaları yan yana bağlayınca ne olur = e02-paralel-baglanti
arka arkaya bağlı dirençler nasıl toplanır = e02-seri-baglanti
butona basılmadığı hâlde değer değişiyor = e05-dijital-giris
butona bir kez bastım birkaç kez saydı = e06-buton-sayaci
delay kullanmadan nasıl beklerim = e06-millis
iki işi aynı anda nasıl yaparım = e06-millis
led parlaklığını nasıl ayarlarım = e05-pwm
sensör değerini ekranda nasıl görürüm = e05-seri-monitor
analogRead neden 1023 veriyor = e05-analog-giris
0-1023 değerini yüzdeye nasıl çeviririm = e05-analog-giris
motoru doğrudan bacağa bağlayabilir miyim = e03-transistor
servo açısı nasıl ayarlanır = e06-servo
setup ile loop farkı nedir = e05-setup-ve-loop
sıcaklık nasıl ölçülür = e06-sicaklik
hava kararınca lamba yansın = e06-gece-lambasi
potansiyometre ne işe yarar = e02-gerilim-bolucu
direnç neden ısınıyor = e01-guc
ve kapısı nedir = e04-mantik-kapilari
kalp pili nasıl yapılır =`,
  asm8086: `
mov ne yapar = 01-mov
carry flag nedir = a04-bayraklar
ekrana yazı nasıl yazdırılır = a16-hizmet
iki sayıyı karşılaştırma = a08-cmp-test
döngü nasıl kurulur = a09-loop
yığın ne işe yarar = a14-yigin
segment nedir = a02-segment-ip-flags
çarpma sonucu nereye gider = a13-carpma
int 21h nedir = a16-int
ax ile al farkı = a02-genel-yazmaclar
if nasıl yazılır = a08-karar-kaliplari
dizinin elemanlarını toplama = a11-dizi-erisimi
lea nedir = a11-lea
bölme nasıl yapılır = a13-bolme
negatif sayı nasıl tutulur = a01-isaretli-isaretsiz
neg nedir = a05-neg
iki sayıyı toplama = a04-add
bayraklar ne zaman değişir = a04-bayraklar
near far farkı = a14-call-ret
xchg nedir = a11-xchg
kesme nedir = a16-kesme
program nasıl biter = a16-hizmet
sayıyı ikiye bölme hızlı yol = a12-kaydirma
string kopyalama = a15-movs-lods-stos
overflow ile carry farkı = a04-bayraklar
portlardan veri okuma = a16-port
push pop nedir = a14-yigin`,
  tsql: `
NULL = NULL neden çalışmaz = t02-is-null
NOT IN ile NULL sorunu = t02-in-between
iki tabloyu nasıl birleştiririm = t06-inner-join
en yüksek maaşı nasıl bulurum = t05-count-sum-ve-avg
null neden eşit değil = t02-is-null
group by ne zaman kullanılır = t05-group-by
where ile having farkı = t05-having
ilk 5 kaydı getirme = t03-top
kayıt silme = t09-delete
aynı kayıtları tek göstermek = t01-distinct
index ne işe yarar = t13-dizin-index
tarihe göre sıralama = t03-order-by
hiç sipariş vermeyen müşteriler = t06-left-join
fiyatı güncelleme = t09-update
yanlışlıkla sildim geri alabilir miyim = t11-begin-commit-ve-rollback
adı a ile başlayanlar = t02-like
iki tarih arasındaki kayıtlar = t02-in-between
tablo nasıl oluşturulur = t10-create-table
sorgu çok yavaş = t13-sorgu-plani-okuma
left join nedir = t06-left-join
foreign key nedir = t00-yabanci-anahtar
view nedir = t12-gorunum-view
trigger nedir = t12-tetikleyici
transaction nedir = t11-begin-commit-ve-rollback
ortalamanın üstündeki maaşlar = t07-alt-sorgular
boş alanlara sıfır yazma = t04-coalesce-ve-case
tablo silme = t10-alter-table-ve-drop
kaç farklı şehir var = t01-distinct
iki tabloda ortak olmayanlar = t06-left-join
cte nedir = t07-with-ile-cte
kaç kayıt var = t05-count-sum-ve-avg
en çok satan ürün = t03-top
müşterileri şehre göre sayma = t05-group-by
her müşterinin son siparişi = t08-row-number-ve-rank
stoğu bitenler = t02-where
sütun adını değiştirerek gösterme = t01-hesap-ve-takma-ad
metnin ilk 3 harfini alma = t04-metin-fonksiyonlari
çalışanın yöneticisini bulma = t06-self-join
sırayla numara verme = t08-row-number-ve-rank`,
  javascript: `
0.1 + 0.2 neden 0.3 etmiyor? = j02-operatorler
let ile const farkı = j01-let-const-var
undefined neden çıkıyor = j01-veri-turleri
diziyi sıralama yanlış çalışıyor = j05-siralama
butona tıklayınca bir şey yapmak = j08-olaylar
fetch nasıl kullanılır = j09-fetch
async await nedir = j09-async-await
this neden undefined = j06-this
iki eşittir ile üç eşittir farkı = j02-esitlik
nesneyi kopyalama = j06-basvuru-ve-kopya
sayfa yenilenince veri kayboluyor = j08-yerel-kayit
closure nedir = j04-closure
hoisting nedir = j04-hoisting
promise nedir = j09-promise
map ile filter farkı = j05-map-filter-reduce
NaN neden çıkıyor = j01-tur-donusumleri
diziye eleman ekleme = j05-dizi-metotlari
sayfadaki yazıyı değiştirme = j08-dom
sunucudan veri alma = j09-fetch
formdan değer okuma = j08-formlar
dizinin uzunluğu = j05-diziler
listeye madde ekleme sayfada = j08-dom
metni parçalama = j07-metin-islemleri
koşula göre yazı gösterme = j03-if-else
json nedir = j07-json
truthy nedir = j02-dogru-ve-yanlis-sayilanlar
hata yakalama = j07-hata-yonetimi
regex nedir = j07-duzenli-ifadeler
döngüyle dizi yazdırma = j03-for
dizide eleman arama = j05-dizi-metotlari
input boş mu kontrolü = j08-formlar
class nedir = j10-siniflar
setInterval nasıl durdurulur = j09-asenkron
null ile undefined farkı = j01-veri-turleri`,
  web: `
z-index neden çalışmıyor = w05-konumlandirma
semantik etiket nedir = w01-anlamli-yapi
div nasıl ortalanır = w05-flexbox
yazı rengini değiştirme = w03-renk-ve-yazi
telefonda sayfa taşıyor = w06-duyarli-tasarim
iki kutuyu yan yana koyma = w05-flexbox
margin ile padding farkı = w04-kutu-modeli
resim ekleme = w00-baglantilar-ve-resimler
link nasıl verilir = w00-baglantilar-ve-resimler
css neden çalışmıyor = w03-oncelik-ve-kalitim
menüyü yukarıda sabitleme = w05-konumlandirma
buton yapma = w02-formlar
iki sütunlu sayfa = w05-grid
checkbox yapma = w02-formlar
sayfaya video ekleme =
grid nedir = w05-grid
flexbox nedir = w05-flexbox
class ile id farkı = w03-css-kurali
label nedir = w02-formlar
üzerine gelince renk değişsin = w06-gecis-ve-hareket
tablo nasıl yapılır = w01-listeler-ve-tablolar
resim basık görünüyor = w06-resim-orani
yazıyı kalın yapma = w00-basliklar-ve-metin
kutular arasına boşluk bırakma = w04-kutu-modeli
position absolute nedir = w05-konumlandirma
media query nedir = w06-duyarli-tasarim
header nedir = w01-anlamli-yapi
box-sizing nedir = w04-kutu-modeli
köşeleri yuvarlama = w04-kutu-modeli
gölge verme = w04-kutu-modeli
yazıyı ortalama = w04-blok-ve-satirici
menü yapma = w01-anlamli-yapi
yazı kutunun dışına taşıyor = w04-kutu-modeli
sayfayı ikiye bölme = w05-grid
ilk elemanı farklı renk yapma = w05-sozde-ogeler
satır aralığını açma = w03-renk-ve-yazi
important ne yapar = w03-oncelik-ve-kalitim`,
  python: `
liste[1:4] kaç eleman verir = p03-dilim-ve-gezme
negatif indis nedir = p03-listeler
is ile == farkı = p10-okunur-kod
range(1, 5) neden 5'i yazmaz = p02-for-ve-range
python nedir = p00-python-nedir
ekrana nasıl yazı yazarım = p00-ilk-program
kırmızı hata yazısını nasıl okurum = p00-hata-okuma
değişken nedir = p01-degiskenler
sayının çift olduğunu nasıl anlarım = p01-sayilar
f-string nedir = p01-metinler
kullanıcıdan sayı nasıl alırım = p01-girdi-ve-donusum
elif nedir = p02-if-elif-else
girinti neden önemli = p02-if-elif-else
döngü durmuyor sonsuza gidiyor = p02-while
range nedir = p02-for-ve-range
bir şeyi 10 kere yazdırmak = p02-for-ve-range
listeye nasıl eleman eklerim = p03-listeler
listenin son üç elemanını alma = p03-dilim-ve-gezme
tekrar eden değerleri silme = p03-demet-ve-kume
tuple nedir = p03-demet-ve-kume
sözlük nedir = p03-sozlukler
metindeki harfleri nasıl sayarım = p03-sozlukler
fonksiyon nasıl tanımlanır = p04-def-ve-return
print ile return farkı = p04-def-ve-return
varsayılan değer nedir = p04-parametreler
program hata verince çökmesin = p04-hata-yakalama
sıfıra bölme = p01-sayilar`,
  git: `
git restore ne yapar = g02-degisikligi-geri-al
reset --soft ile --hard farkı = g02-reset-kipleri
git nedir = g00-git-nedir
git ile github farkı ne = g00-github-nedir
commit nedir = g00-git-nedir
dosyayı nasıl kaydederim = g01-hazirla-ve-kaydet
push nedir = g04-clone-ve-push
pull nedir = g04-fetch-ve-pull
branch nedir = g03-dal-acma
yeni dal nasıl açılır = g03-dal-acma
merge nedir = g03-birlestirme
conflict nasıl çözülür = g03-cakisma
clone nedir = g04-clone-ve-push
fork nedir = g05-fork-ve-pull-request
pull request nasıl açılır = g05-fork-ve-pull-request
gitignore ne işe yarar = g01-yok-sayma
son commiti geri alma = g02-commiti-geri-al
yaptığım değişiklikten vazgeçmek istiyorum = g02-degisikligi-geri-al
push reddedildi ne yapmalıyım = g04-reddedilen-push
projemi githuba nasıl yüklerim = g04-clone-ve-push
şifremi yanlışlıkla githuba yükledim = g05-sizan-bilgi
ortak yazar nasıl eklenir = g05-ortak-calisma
arkadaşımın değişikliklerini nasıl alırım = g04-fetch-ve-pull
git bash nedir = g00-git-bash
staging area nedir = g01-hazirla-ve-kaydet
neyi değiştirdiğimi nasıl görürüm = g01-farki-oku
revert ile reset farkı = g02-commiti-geri-al
repository nedir = g01-depo-ve-durum
yarım işimi nasıl saklarım = g02-stash
rebase nedir = g03-rebase
sürüm numarası nasıl verilir = g06-surum-numarasi
readme nasıl yazılır = g06-readme
mit lisansı nedir = g06-lisans
projemi githubda nasıl sunarım = g06-proje-sunumu
issue nedir = g05-issue
origin ne demek = g04-uzak-depo
release nedir = g06-release
node_modules klasörünü git görmesin = g01-yok-sayma`,
};

test("yardımcı, terimi bilmeden sorulan soruda da doğru dersi bulur", async () => {
  const yanlis = [];
  for (const [dil, metin] of Object.entries(SORULAR)) {
    const k = await dilKaynaklari(dil);
    for (const satir of metin.trim().split("\n")) {
      const [soru, ders] = satir.split(/ ?= ?(?=[a-z0-9-]*$)/);
      const y = soruYaniti(k, soru);
      const tamam = ders
        ? y.dersler.includes(`${dil}.${ders}`)
        : y.dayanak === "yok";
      if (!tamam)
        yanlis.push(`${dil}: ${soru} -> ${y.dersler.join(", ") || "yok"}`);
    }
  }
  assert.deepEqual(yanlis, []);
});

test("günlük söyleyişlerin gösterdiği her ders gerçekten vardır", () => {
  const var_ = new Set(CATALOG.map((l) => l.id));
  assert.deepEqual(
    konusmaDersleri().filter((d) => !var_.has(d)),
    [],
  );
});

test("terim adıyla sorulunca tanımın bulunduğu ders gösterilir", async () => {
  const yanlis = [];
  let say = 0;
  for (const t of sozluk(dizin)) {
    const k = await dilKaynaklari(t.dil);
    for (const ad of new Set([t.tr, t.en])) {
      say++;
      const l = adBolumleri(k, `${ad} nedir`).slice(0, 2);
      if (!l.some((x) => t.dersler.includes(x.dersId)))
        yanlis.push(`${t.dil}: ${ad} -> ${l.map((x) => x.dersId)}`);
    }
  }
  assert.ok(say > 1500);
  // Sözlüğe ders dışından eklenen birkaç ad (collation gibi) derslerin terim listesinde yoktur; onlarda sözcük araması çalışır.
  assert.ok(yanlis.length <= 20, yanlis.join("\n"));
  const k = await dilKaynaklari("cpp");
  assert.equal(soruYaniti(k, "sınıf nedir").dersler[0], "cpp.c12-sinif-nesne");
});
