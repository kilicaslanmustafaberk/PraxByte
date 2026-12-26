/** Python terimlerinin sözlük ekleri (0.9.6): örnek, neden, sık hata ve karıştırılan kavram. Örnekler python-dogrula.mjs ile çalıştırılır. */
import { terimEki as t } from "./terimEkleri.ts";
import type { TerimEki } from "./terimler.ts";

export const PYTHON_TERIMLERI: Record<string, TerimEki> = {
  "python|interpreter": t(
    "print('Merhaba')  # python selam.py ile çalışır",
    "Program ayrıca derlenmeden, satır satır yürür; denemek kolaylaşır.",
    "Yorumlayıcının bütün hataları baştan göstereceğini sanmak. Çalışmayan satırın hatası görünmez.",
    ["cpp|compiler", "Derleyici bütün programı önceden makine koduna çevirir."],
  ),
  "python|source file": t(
    "# selam.py\nprint('Merhaba')",
    "Programı saklar, paylaşır ve yeniden çalıştırırsın.",
    "Dosyaya random.py gibi hazır bir modülün adını vermek. Python kendi dosyanı yükler.",
  ),
  "python|function call": t(
    "print(len('kalem'))",
    "Hazır bir işi, nasıl yapıldığını yazmadan kullandırır.",
    "Ayracı unutmak. Fonksiyon çalışmaz, yalnız adı anılır.",
  ),
  "python|comment": t(
    "kdv = 0.20  # 2026 oranı",
    "Kodun nedenini sonraki okuyana anlatır.",
    "Kodun zaten söylediğini yinelemek. Neyi değil, nedenini yaz.",
  ),
  "python|escape sequence": t(
    "print('Ad\\tPuan\\nAda\\t90')",
    "Satır sonu ve sekme gibi görünmeyen karakterleri metne koyar.",
    "Windows yolunu 'C:\\new' diye yazmak. \\n satır sonu sayılır; r'C:\\new' yaz.",
  ),
  "python|traceback": t(
    "try:\n    int('x')\nexcept ValueError as hata:\n    print(hata)",
    "Hatanın türünü, satırını ve oraya nasıl gelindiğini gösterir.",
    "En üstten okumaya başlamak. Tür ve açıklama son satırdadır.",
  ),
  "python|syntax error": t(
    "if 3 > 2:  # iki nokta unutulursa SyntaxError çıkar\n    print('evet')",
    "Program başlamadan yazım yanlışını haber verir.",
    "Yalnız gösterilen satıra bakmak. Eksik ayraç çoğu kez bir üst satırdadır.",
    [
      "python|exception",
      "Çalışma hatası program yürürken çıkar ve yakalanabilir.",
    ],
  ),
  "python|exception": t(
    "try:\n    print(1 / 0)\nexcept ZeroDivisionError:\n    print('Bölünemez')",
    "Beklenmeyen durumda yanlış sonuçla devam edilmesini önler.",
    "Hatayı türsüz except ile gizlemek. Asıl neden kaybolur.",
    ["python|syntax error", "Yazım hatasında program hiç başlamaz."],
  ),
  "python|variable": t(
    "fiyat = 40\nprint(fiyat * 2)",
    "Değeri bir kez yazıp her yerde adıyla kullandırır.",
    "Değişkeni kutu gibi düşünmek. İki ad aynı listeyi gösterebilir.",
  ),
  "python|assignment": t(
    "sayac = 0\nsayac += 1",
    "Ada yeni değer bağlar; program böyle ilerler.",
    "= işaretini eşitlik sorusu sanmak. Karşılaştırma == ile yapılır.",
  ),
  "python|type": t(
    "print(type(3.5))",
    "Hangi işlemlerin yapılabileceğini belirler.",
    "input'tan gelen değeri sayı sanmak. Türü her zaman metindir.",
  ),
  "python|int": t(
    "print(2 ** 100)",
    "Sayma ve sıralama işlerinde kesin sonuç verir.",
    "Bölmenin tam sayı vereceğini sanmak. / her zaman ondalıklı sonuç verir.",
    ["python|float", "Ondalıklı sayı yaklaşık saklanır."],
  ),
  "python|float": t(
    "print(round(0.1 + 0.2, 2))",
    "Ölçüm ve oran gibi kesirli değerleri taşır.",
    "Eşitliği == ile sınamak. 0.1 + 0.2 tam olarak 0.3 etmez.",
    ["python|int", "Tam sayı kesin saklanır."],
  ),
  "python|modulo": t(
    "print(17 % 5)",
    "Çift ya da tek ayrımında ve sırayla dönen işlerde kullanılır.",
    "Yüzde hesabı sanmak. % kalanı verir.",
  ),
  "python|operator precedence": t(
    "print(2 + 3 * 4, (2 + 3) * 4)",
    "Ayraçsız yazılan hesabın sırasını belirler.",
    "Sırayı ezbere bırakmak. Kuşku varsa ayraç koy.",
  ),
  "python|string": t(
    "ad = 'Ada'\nprint(ad.upper())",
    "Ad, ileti ve dosya içeriği gibi yazıları taşır.",
    "'5' + '3' işleminden 8 beklemek. Metinler uç uca eklenir: 53.",
  ),
  "python|index": t(
    "print('kalem'[0])",
    "Topluluktan tek öğe seçtirir.",
    "Saymaya birden başlamak. İlk sıra sıfırdır.",
    ["python|slice", "Dilim bir parça, sıra numarası tek öğe verir."],
  ),
  "python|method": t(
    "print(' Ada '.strip())",
    "Değerin türüne özgü işleri noktayla çağırtır.",
    "Metnin yerinde değişeceğini sanmak. Metin metotları yeni metin döndürür.",
  ),
  "python|immutable": t(
    "ad = 'ali'\nad = ad.capitalize()",
    "Değeri paylaşan başka bir yerin etkilenmeyeceğini güvenceye alır.",
    "ad[0] = 'A' yazmak. Yeni metin oluşturmak gerekir.",
  ),
  "python|input": t(
    "ad = input('Adın: ')\nprint(ad)",
    "Programı kullanıcının değeriyle çalıştırır.",
    "Sayıya çevirmeyi unutmak. input metin verir.",
  ),
  "python|type conversion": t(
    "print(int('12') + 1)",
    "Metin olarak gelen sayıyla hesap yapmayı sağlar.",
    "int('3.5') yazmak. Önce float ile çevrilir.",
  ),
  "python|condition": t(
    "yas = 20\nprint(yas >= 18)",
    "Programın hangi yolu seçeceğini belirler.",
    "Koşulda = yazmak. Karşılaştırma == ile yapılır.",
  ),
  "python|block": t(
    "if True:\n    print('blokta')\nprint('dışarıda')",
    "Hangi satırların birlikte çalışacağını gösterir.",
    "Satırları farklı hizada başlatmak. IndentationError çıkar.",
    ["python|indentation", "Girinti bloğu belirleyen boşluktur."],
  ),
  "python|indentation": t(
    "for i in range(2):\n    print(i)",
    "Python'da bloğun nerede başlayıp bittiğini söyler.",
    "Sekme ile boşluğu karıştırmak. Editörünü dört boşluğa ayarla.",
  ),
  "python|loop": t(
    "for i in range(3):\n    print(i)",
    "Aynı işi satırları çoğaltmadan yineler.",
    "Hangi değişkenin turu bitirdiğini düşünmemek. Döngü sonsuza gidebilir.",
  ),
  "python|iteration": t(
    "for harf in 'ay':\n    print(harf)",
    "Döngünün kaç kez döndüğünü konuşmayı kolaylaştırır.",
    "Turu birden saymak. range(3) içinde son tur 2'dir.",
  ),
  "python|infinite loop": t(
    "while True:\n    print('bir kez')\n    break",
    "Kullanıcı çıkana kadar süren programlarda break ile birlikte kullanılır.",
    "Koşuldaki değişkeni güncellemeyi unutmak. Ctrl+C ile durdurulur.",
  ),
  "python|range": t(
    "print(list(range(2, 8, 2)))",
    "Belli sayıda tekrarı sayaç tutmadan kurar.",
    "Son değerin dahil olduğunu sanmak. range(5) 4'te biter.",
  ),
  "python|nested loop": t(
    "for i in range(2):\n    for j in range(3):\n        print(i, j)",
    "Satır ve sütunu olan işleri dolaşır.",
    "İki döngüde aynı adı kullanmak. İçteki, dıştakinin değerini ezer.",
  ),
  "python|list": t(
    "sepet = ['elma']\nsepet.append('süt')",
    "Sayısı önceden bilinmeyen değerleri sırayla tutar.",
    "b = a yazıp kopya aldığını sanmak. İkisi aynı listedir.",
    ["python|tuple", "Demet oluştuktan sonra değişmez."],
  ),
  "python|element": t(
    "l = [5, 8]\nprint(l[1])",
    "Topluluğun içindeki tek değerden söz etmeyi sağlar.",
    "Öğe ile sırasını karıştırmak. l[1] = 8 ise sıra 1, öğe 8'dir.",
  ),
  "python|copy": t(
    "a = [1]\nb = a.copy()\nb.append(2)\nprint(a)",
    "Asıl listeyi bozmadan değiştirmeyi sağlar.",
    "İç içe listenin de kopyalandığını sanmak. copy yalnız dış listeyi kopyalar.",
  ),
  "python|slice": t(
    "print([1, 2, 3, 4][1:3])",
    "Listeden ya da metinden parça alır.",
    "Son sınırı dahil saymak. [1:3] iki öğe verir.",
    [
      "python|index",
      "Sıra numarası tek öğe verir ve sınır aşılırsa hata çıkar.",
    ],
  ),
  "python|list comprehension": t(
    "print([n * n for n in range(4)])",
    "Süzme ve dönüştürmeyi kısa ve okunaklı yazar.",
    "İçine üç koşul doldurmak. Uzun döngü daha okunaklı olur.",
  ),
  "python|tuple": t(
    "konum = (39.9, 32.8)\nenlem, boylam = konum",
    "Birlikte duran ve değişmeyecek değerleri taşır.",
    "Tek öğeyi (5) yazmak. Virgül gerekir: (5,).",
    ["python|list", "Liste sonradan değiştirilebilir."],
  ),
  "python|set": t(
    "print(len({1, 1, 2}))",
    "Tekrarları atar, üyelik sorusunu hızlı yanıtlar.",
    "Boş küme için {} yazmak. O boş sözlüktür; set() yaz.",
  ),
  "python|unpacking": t(
    "ad, yas = ('Ece', 21)",
    "Birlikte gelen değerlere tek satırda ad verir.",
    "Ad sayısını eksik yazmak. ValueError çıkar.",
  ),
  "python|dictionary": t(
    "fiyat = {'çay': 15}\nprint(fiyat['çay'])",
    "Aranan değere listeyi gezmeden ulaştırır.",
    "Olmayan anahtarı köşeli ayraçla okumak. get kullan.",
    ["python|list", "Listede değere sıra numarasıyla ulaşılır."],
  ),
  "python|key": t(
    "d = {'ad': 'Ada'}\nprint('ad' in d)",
    "Kaydı bulmaya yarar; her anahtar bir kez bulunur.",
    "Listeyi anahtar yapmak. Değişebilen değer anahtar olamaz.",
    ["python|value", "Anahtar arar, değer bulunandır."],
  ),
  "python|value": t(
    "d = {'a': 1, 'b': 2}\nprint(sum(d.values()))",
    "Anahtarın karşılığıdır; her türden olabilir.",
    "Değerin de tekil olduğunu sanmak. Aynı değer birçok anahtarda bulunabilir.",
  ),
  "python|function": t(
    "def kare(x):\n    return x * x\nprint(kare(4))",
    "İşi bir kez yazıp birçok yerden kullandırır.",
    "Bir fonksiyona birçok ayrı iş yüklemek. Denemesi zorlaşır.",
  ),
  "python|parameter": t(
    "def selam(ad):\n    print('Merhaba', ad)\nselam('Can')",
    "Aynı fonksiyonun farklı değerlerle çalışmasını sağlar.",
    "Gövdede dışarıdaki değişkene güvenmek. Gereken değeri parametreyle al.",
    ["python|argument", "Parametre tanımdaki ad, argüman çağrıdaki değerdir."],
  ),
  "python|return value": t(
    "def topla(a, b):\n    return a + b\nx = topla(2, 3)",
    "Sonucu başka hesapta kullanılabilir hâle getirir.",
    "return yerine print yazmak. Sonuç None olur.",
  ),
  "python|local variable": t(
    "def f():\n    x = 5\n    return x\nprint(f())",
    "Fonksiyonların birbirinin değerini bozmasını önler.",
    "Yerel değişkeni dışarıda kullanmak. NameError çıkar.",
  ),
  "python|default value": t(
    "def selam(ad='dünya'):\n    return 'Merhaba ' + ad\nprint(selam())",
    "Sık kullanılan değeri her çağrıda yazmaktan kurtarır.",
    "Varsayılan olarak [] vermek. Bütün çağrılar aynı listeyi paylaşır.",
  ),
  "python|keyword argument": t(
    "print('a', 'b', sep='-')",
    "Çağrıda hangi değerin ne olduğunu gösterir.",
    "Adlı değerden sonra sıralı değer yazmak. Yazım hatasıdır.",
  ),
  "python|argument": t(
    "print(max(3, 8))",
    "Fonksiyona üzerinde çalışacağı değeri verir.",
    "Sırayı karıştırmak. Kuşku varsa adıyla ver.",
    ["python|parameter", "Argüman çağrıdaki değer, parametre tanımdaki addır."],
  ),
  "python|exception handling": t(
    "try:\n    yas = int('on')\nexcept ValueError:\n    yas = 0",
    "Beklenen hatada programın durmasını önler.",
    "Yakaladığın hatayı sessizce geçmek. Yanlış sonuç fark edilmez.",
  ),
  "python|raise": t(
    "def yas_al(y):\n    if y < 0:\n        raise ValueError('Yaş eksi olamaz')\n    return y",
    "Yanlışı oluştuğu yerde, açık bir iletiyle bildirir.",
    "Hata yerine -1 döndürmek. Çağıran bunu geçerli değer sanabilir.",
    ["python|exception handling", "raise hatayı oluşturur, except karşılar."],
  ),
  "python|string method": t(
    "print(' çay '.strip().upper())",
    "Temizleme ve arama işlerini döngü yazmadan yaparsın.",
    "Sonucu bir ada bağlamamak. Özgün metin değişmez.",
  ),
  "python|separator": t(
    "print('ad;yaş'.split(';'))",
    "Metnin nereden bölüneceğini belirler.",
    "Dosya noktalı virgül kullanırken virgülden bölmek.",
  ),
  "python|format specification": t(
    "print(f'{1249.9:,.2f}')",
    "Sayıyı istenen basamak ve genişlikte gösterir.",
    "Biçimin değeri de yuvarladığını sanmak. Yalnız yazılan metin değişir.",
  ),
  "python|alignment": t(
    "print(f'{\"çay\":<6}|{5:>3}')",
    "Sütunları alt alta getirir.",
    "< ile > işaretini karıştırmak. Sivri uç metnin yaslandığı yanı gösterir.",
  ),
  "python|dictionary comprehension": t(
    "print({a: len(a) for a in ['su', 'çay']})",
    "Hızlı arama için sözlüğü tek satırda kurar.",
    "İki nokta yazmamak. Sözlük yerine küme oluşur.",
  ),
  "python|filtering": t(
    "print([n for n in [40, 80] if n >= 50])",
    "Yalnız işine yarayan kayıtlarla çalışırsın.",
    "Gezerken listeden silmek. Elemanlar atlanır.",
  ),
  "python|sort key": t(
    "print(sorted(['elma', 'nar'], key=len))",
    "Neye göre sıralanacağını söyler.",
    "key=len(x) yazmak. Fonksiyonun kendisi verilir, sonucu değil.",
  ),
  "python|lambda function": t(
    "kare = lambda x: x * x\nprint(kare(4))",
    "Bir kez kullanılacak kısa ölçütü yerinde yazdırır.",
    "Uzun işi lambda'ya sığdırmak. Adı olan fonksiyon daha okunurdur.",
  ),
  "python|stable sort": t(
    "l = [('B', 1), ('A', 1)]\nl.sort(key=lambda x: x[1])\nprint(l)",
    "Önce ikinci, sonra birinci ölçüte göre sıralamayı mümkün kılar.",
    "Eşit elemanların alfabeye göre dizileceğini sanmak. Eski sıra korunur.",
  ),
  "python|nested data": t(
    "s = {'urunler': [{'ad': 'çay'}]}\nprint(s['urunler'][0]['ad'])",
    "Gerçek kayıtları ilişkileriyle birlikte tutar.",
    "Listeye anahtarla ulaşmak. Önce sıra numarası gerekir.",
  ),
  "python|shallow copy": t(
    "a = [[1]]\nb = a.copy()\nb[0].append(2)\nprint(a)",
    "Düz listelerde hızlı ve yeterlidir.",
    "İçteki listenin de ayrıldığını sanmak.",
    ["python|deep copy", "Derin kopya iç yapıları da ayırır."],
  ),
  "python|deep copy": t(
    "import copy\na = [[1]]\nb = copy.deepcopy(a)\nb[0].append(2)\nprint(a)",
    "İç içe veriyi özgününden tamamen ayırır.",
    "Her yerde kullanmak. Büyük veride gereksiz yavaşlatır.",
  ),
  "python|scope": t(
    "x = 1\ndef f():\n    x = 2\n    return x\nprint(f(), x)",
    "Aynı adın iki yerde çakışmadan kullanılmasını sağlar.",
    "Fonksiyondaki atamanın dışarıyı değiştireceğini sanmak.",
  ),
  "python|global variable": t(
    "ORAN = 0.2\ndef kdv(t):\n    return t * ORAN\nprint(kdv(100))",
    "Değişmeyen ayarları tek yerde tutar.",
    "Durumu global değişkenlerle taşımak. Kimin değiştirdiği izlenemez.",
    [
      "python|local variable",
      "Yerel değişken yalnız kendi fonksiyonunda yaşar.",
    ],
  ),
  "python|closure": t(
    "def carpan(k):\n    return lambda x: x * k\nprint(carpan(3)(5))",
    "Değerini hatırlayan küçük fonksiyonlar üretir.",
    "Dıştaki değişkene nonlocal yazmadan atama yapmak.",
  ),
  "python|module": t(
    "import math\nprint(math.pi > 3)",
    "Kodu konularına ayırır ve yeniden kullandırır.",
    "Dosyana random.py gibi hazır modül adı vermek.",
  ),
  "python|import": t(
    "from math import sqrt\nprint(sqrt(16))",
    "Hazır ya da kendi kodunu programa getirir.",
    "from modul import * yazmak. Adların kaynağı görünmez.",
  ),
  "python|package": t(
    "import collections.abc\nprint(collections.abc.__name__)",
    "Çok sayıda modülü düzenli klasörlerde tutar.",
    "Paketi kurmadan içe almaya çalışmak. ModuleNotFoundError çıkar.",
    ["python|module", "Modül tek dosya, paket modülleri toplayan klasördür."],
  ),
  "python|standard library": t(
    "from datetime import date\nprint(date(2026, 1, 2).year)",
    "Denenmiş çözümleri kurulum yapmadan verir.",
    "Hazır olanı aramadan yeniden yazmak.",
  ),
  "python|seed": t(
    "import random\nz = random.Random(5)\nprint(1 <= z.randint(1, 6) <= 6)",
    "Rastgele testi aynı sayılarla yineletir.",
    "Parola üretirken sabit tohum kullanmak. Sonuç tahmin edilir.",
  ),
  "python|timedelta": t(
    "from datetime import date, timedelta\nprint(date(2026, 1, 30) + timedelta(days=3))",
    "Ay ve yıl geçişini doğru hesaplar.",
    "Gün sayısını elle 30'a bölmek. Aylar eşit değildir.",
  ),
  "python|finally clause": t(
    "try:\n    print('iş')\nfinally:\n    print('temizlik')",
    "Kaynağın her durumda bırakılmasını sağlar.",
    "finally içine return yazmak. Çıkan hata silinir.",
  ),
  "python|swallowing an exception": t(
    "try:\n    int('x')\nexcept ValueError as e:\n    print('atlandı:', e)  # iz bırakıldı",
    "Bu adı bilmek, sessiz geçilen hataları kod incelemesinde fark ettirir.",
    "except: pass yazmak. Yazım yanlışı bile görünmez olur.",
  ),
  "python|custom exception": t(
    "class StokYok(Exception):\n    pass\ntry:\n    raise StokYok('kalem')\nexcept StokYok as e:\n    print(e)",
    "Çağıranın yalnız bu duruma yanıt vermesini sağlar.",
    "Exception'dan türetmemek. raise kabul etmez.",
  ),
  "python|exception chaining": t(
    "try:\n    try:\n        int('x')\n    except ValueError as e:\n        raise RuntimeError('satır') from e\nexcept RuntimeError as r:\n    print(type(r.__cause__).__name__)",
    "Asıl nedeni dökümde korur.",
    "Yeni hatayı çıkarırken özgün iletiyi atmak.",
  ),
  "python|file mode": t(
    "with open('a.txt', 'w') as d:\n    d.write('1')\nwith open('a.txt', 'a') as d:\n    d.write('2')\nprint(open('a.txt').read())",
    "Dosyanın korunup korunmayacağını belirler.",
    "Okuyacağın dosyayı w ile açmak. İçeriği silinir.",
  ),
  "python|encoding": t(
    "print(len('ğ'), len('ğ'.encode('utf-8')))",
    "Türkçe harflerin her bilgisayarda aynı okunmasını sağlar.",
    "open'da encoding yazmamak.",
  ),
  "python|context manager": t(
    "with open('a.txt', 'w') as d:\n    d.write('x')\nprint(d.closed)",
    "Hata çıksa da kaynağı kapatır.",
    "Dosyayı with dışında açıp close'u unutmak.",
  ),
  "python|path": t(
    "from pathlib import Path\nprint((Path('veri') / 'a.csv').name)",
    "Sistemin ayracından bağımsız yol kurar.",
    "Yolları metin toplayarak birleştirmek.",
  ),
  "python|relative path": t(
    "from pathlib import Path\nprint(Path('veri/a.txt').is_absolute())",
    "Projeyi başka klasöre taşıyınca çalışmayı sürdürür.",
    "Yolun betiğe göre olduğunu sanmak. Çalışılan klasöre göredir.",
  ),
  "python|file extension": t(
    "from pathlib import Path\nprint(Path('a.tar.gz').suffix)",
    "Dosyanın türünü tahmin ettirir.",
    "Uzantının içeriği kanıtladığını sanmak.",
  ),
  "python|csv": t(
    "import csv\nprint(next(csv.reader(['1,\"a,b\"'])))",
    "Tablo programlarıyla veri alışverişini sağlar.",
    "Satırı split(',') ile bölmek. Tırnak içindeki virgül de böler.",
  ),
  "python|header row": t(
    "import csv\nprint([s['ad'] for s in csv.DictReader(['ad,yas', 'Ece,16'])])",
    "Sütunlara sıra yerine adla ulaşırsın.",
    "Başlığı kayıt sayıp toplama katmak.",
  ),
  "python|data cleaning": t(
    "ham = ['5', '', 'x', '7']\nprint([int(h) for h in ham if h.isdigit()])",
    "Yanlış veriden doğru görünen sonuç çıkmasını önler.",
    "Atılan satırları bildirmemek.",
  ),
  "python|javascript object notation": t(
    "import json\nprint(json.dumps({'a': [1, None]}))",
    "Programlar arasında iç içe veri taşır.",
    "Tek tırnakla yazmak. JSON yalnız çift tırnak kabul eder.",
  ),
  "python|serialization": t(
    "import json\nprint(json.dumps([1, 2]))",
    "Bellekteki veriyi dosyaya ya da ağa uygun biçime çevirir.",
    "Tarih gibi türleri olduğu gibi vermek. Önce metne çevrilir.",
    ["python|parsing", "Ayrıştırma ters yöndedir: metinden veriye."],
  ),
  "python|parsing": t(
    "import json\nprint(json.loads('{\"n\": 3}')['n'])",
    "Metni kurallı veriye dönüştürür.",
    "Bozuk metin olasılığını yok saymak.",
  ),
  "python|class": t(
    "class Kedi:\n    def ses(self):\n        return 'miyav'\nprint(Kedi().ses())",
    "Veriyi ve onunla ilgili işi aynı yerde toplar.",
    "Tek fonksiyonluk iş için sınıf yazmak.",
    ["python|object", "Sınıf kalıp, nesne o kalıptan çıkan örnektir."],
  ),
  "python|object": t(
    "class K:\n    pass\na, b = K(), K()\nprint(a is b)",
    "Her örnek kendi değerlerini taşır.",
    "b = a yazınca kopya oluştuğunu sanmak.",
  ),
  "python|initializer": t(
    "class N:\n    def __init__(self, x):\n        self.x = x\nprint(N(4).x)",
    "Nesnenin geçerli değerlerle başlamasını sağlar.",
    "_init_ diye tek alt çizgi yazmak. Python çağırmaz.",
  ),
  "python|class attribute": t(
    "class U:\n    kdv = 20\nprint(U().kdv, U.kdv)",
    "Ortak bilgiyi tek yerde tutar.",
    "Boş listeyi sınıf düzeyinde tutmak. Bütün nesneler paylaşır.",
    [
      "python|instance attribute",
      "Nesne alanı self ile yazılır ve yalnız o nesnededir.",
    ],
  ),
  "python|instance attribute": t(
    "class U:\n    def __init__(self, f):\n        self.f = f\nprint(U(5).f, U(9).f)",
    "Nesneye özel değeri saklar.",
    "self yazmadan atama yapmak. Değer yöntem bitince kaybolur.",
  ),
  "python|decorator": t(
    "from functools import lru_cache\n@lru_cache\ndef f(x):\n    return x * x\nprint(f(3))",
    "Fonksiyona, gövdesine dokunmadan davranış ekler.",
    "Bezeyicinin fonksiyon döndürmemesi. Ad None olur.",
  ),
  "python|special method": t(
    "class S:\n    def __len__(self):\n        return 3\nprint(len(S()))",
    "Kendi türünü len, print ve == ile kullandırır.",
    "Yöntemi doğrudan çağırmak. len(s) yaz, s.__len__() değil.",
  ),
  "python|operator overloading": t(
    "class P:\n    def __init__(self, n):\n        self.n = n\n    def __add__(self, o):\n        return P(self.n + o.n)\nprint((P(2) + P(3)).n)",
    "Hesabı doğal yazımla okutur.",
    "İşarete beklenmeyen anlam vermek.",
  ),
  "python|hash": t(
    "print(hash('a') == hash('a'))",
    "Küme ve sözlüğün değeri hemen bulmasını sağlar.",
    "Listeyi sözlük anahtarı yapmak. Değişebilen türün özeti yoktur.",
  ),
  "python|encapsulation": t(
    "class S:\n    def __init__(self):\n        self._n = 0\n    def art(self):\n        self._n += 1\n        return self._n\nprint(S().art())",
    "Kuralın her yerde uygulanmasını sağlar.",
    "Alt çizgili alanı dışarıdan değiştirmek.",
  ),
  "python|property": t(
    "class K:\n    a = 3\n    @property\n    def alan(self):\n        return self.a ** 2\nprint(K().alan)",
    "Hesaplanan değeri alan gibi okutur; eskimez.",
    "Ayraçla çağırmak: k.alan().",
  ),
  "python|invariant": t(
    "class Yas:\n    def __init__(self, n):\n        if n < 0:\n            raise ValueError\n        self.n = n\nprint(Yas(5).n)",
    "Nesnenin hiçbir an geçersiz olmamasını sağlar.",
    "Denetimi yalnız ekranda yapmak. Başka yol açık kalır.",
  ),
  "python|inheritance": t(
    "class A:\n    def f(self):\n        return 1\nclass B(A):\n    pass\nprint(B().f())",
    "Ortak davranışı bir kez yazdırır.",
    "Yalnız kod paylaşmak için kullanmak.",
    [
      "python|composition",
      "Kalıtım “bir … dır”, bileşim “…sı var” ilişkisidir.",
    ],
  ),
  "python|overriding": t(
    "class A:\n    def f(self):\n        return 1\nclass B(A):\n    def f(self):\n        return 2\nprint(B().f())",
    "Alt türün farkını yazdırır.",
    "Üsttekinin işi de gerekiyorken super çağırmamak.",
  ),
  "python|polymorphism": t(
    "class K:\n    def ses(self):\n        return 'miyav'\nclass P:\n    def ses(self):\n        return 'hav'\nprint([h.ses() for h in (K(), P())])",
    "Yeni tür eklerken çağıran kod değişmez.",
    "Uzun if type(x) zinciri yazmak.",
  ),
  "python|composition": t(
    "class Motor:\n    guc = 90\nclass Araba:\n    def __init__(self):\n        self.motor = Motor()\nprint(Araba().motor.guc)",
    "Parçaları değiştirilebilir bırakır.",
    "Parçayı üst sınıf yapmak. Araba bir motor değildir.",
  ),
  "python|data class": t(
    "from dataclasses import dataclass\n@dataclass\nclass N:\n    x: int\nprint(N(3))",
    "Başlatıcı ve karşılaştırmayı elle yazmaktan kurtarır.",
    "Liste alanına = [] yazmak. field(default_factory=list) gerekir.",
  ),
  "python|type hint": t(
    "def kare(n: int) -> int:\n    return n * n\nprint(kare(4))",
    "Okuyana ve editöre beklenen türü söyler.",
    "Python'un denetlediğini sanmak.",
  ),
  "python|frozen object": t(
    "from dataclasses import dataclass\n@dataclass(frozen=True)\nclass K:\n    x: int\nprint(len({K(1), K(1)}))",
    "Sözlük anahtarı olabilir, habersiz değişmez.",
    "Alanına atama yapmak. replace ile yeni kopya üretilir.",
  ),
  "python|iterable": t(
    "for h in 'ab':\n    print(h)",
    "Farklı kaynakları aynı for ile gezdirir.",
    "Her yinelenebilirin uzunluğu olduğunu sanmak.",
    [
      "python|iterator",
      "Yineleyici nerede kaldığını bilir ve bir kez tükenir.",
    ],
  ),
  "python|iterator": t(
    "y = iter([5, 6])\nprint(next(y), next(y))",
    "Değerleri istendikçe verir.",
    "İkinci kez gezmek. Sonuç boştur.",
  ),
  "python|exhaustion": t(
    "z = zip([1], [2])\nlist(z)\nprint(list(z))",
    "Bu kavram, sessizce boş gelen ikinci gezişi açıklar.",
    "Boş sonucu veri yok sanmak.",
  ),
  "python|generator": t(
    "def say():\n    yield 1\n    yield 2\nprint(list(say()))",
    "Büyük veriyi belleğe almadan işler.",
    "Çağrının gövdeyi hemen çalıştırdığını sanmak.",
    ["python|list comprehension", "Liste bütün değerleri aynı anda tutar."],
  ),
  "python|generator expression": t(
    "print(sum(x * x for x in range(4)))",
    "Ara liste kurmadan toplam aldırır.",
    "Sonucu iki kez gezmek.",
  ),
  "python|lazy evaluation": t(
    "g = (print('hesap') or x for x in [1, 2])\nnext(g)",
    "Gerekmeyen hesabı hiç yaptırmaz.",
    "Hatanın hemen görüneceğini beklemek. Ancak gezerken çıkar.",
  ),
  "python|grouping": t(
    "from itertools import groupby\nprint([(k, len(list(g))) for k, g in groupby('aab')])",
    "Kayıtları ölçüte göre toplar.",
    "Sıralamadan groupby kullanmak. Aynı grup bölünür.",
  ),
  "python|cumulative sum": t(
    "from itertools import accumulate\nprint(list(accumulate([5, -2, 4])))",
    "Bakiyenin adım adım değişimini gösterir.",
    "Son toplamı yeterli sanmak. Aradaki eksi bakiye görünmez.",
  ),
  "python|wrapper": t(
    "def yildizli(f):\n    def ic():\n        return '*' + f() + '*'\n    return ic\nprint(yildizli(lambda: 'a')())",
    "Öncesine ve sonrasına ortak iş ekler.",
    "İç fonksiyonun sonucunu döndürmemek.",
  ),
  "python|unit test": t(
    "def ikile(x):\n    return x * 2\nassert ikile(4) == 8\nprint('geçti')",
    "Değişiklikten sonra eski davranışı hızla denetler.",
    "Bir testte beş ayrı davranışı sınamak.",
  ),
  "python|assertion": t(
    "n = 5\nassert n > 0, 'n artı olmalı'\nprint('sürüyor')",
    "Yanlış varsayımı oluştuğu yerde yakalar.",
    "Kullanıcı girdisini assert ile denetlemek. -O ile kapanır.",
  ),
  "python|boundary value": t(
    "for n in (49, 50, 51):\n    print(n, n >= 50)",
    "> ile >= karışmasını ortaya çıkarır.",
    "Yalnız ortadaki değerleri denemek.",
  ),
  "python|regression test": t(
    "def temiz(s):\n    return s.strip().lower()\nassert temiz(' A ') == 'a'  # eski hata\nprint('geri dönmedi')",
    "Düzeltilen hatanın geri gelmesini önler.",
    "Hatayı düzeltip testini eklememek.",
  ),
  "python|test case": t(
    "import unittest\nclass T(unittest.TestCase):\n    def test_a(self):\n        self.assertEqual(1 + 1, 2)\nprint(T('test_a').run().wasSuccessful())",
    "İlgili testleri ve hazırlığı bir arada tutar.",
    "Yöntem adını test ile başlatmamak. Hiç çalışmaz.",
  ),
  "python|setup / fixture": t(
    "import unittest\nclass T(unittest.TestCase):\n    def setUp(self):\n        self.l = [1]\n    def test_a(self):\n        self.assertEqual(self.l, [1])\nprint(T('test_a').run().wasSuccessful())",
    "Her testi temiz veriyle başlatır.",
    "Testlerin aynı listeyi değiştirmesi.",
  ),
  "python|test double": t(
    "def selam(saat_al):\n    return 'Günaydın' if saat_al() < 12 else 'Merhaba'\nprint(selam(lambda: 9))",
    "Saat ve ağ gibi değişen kaynağı sabitler.",
    "Gerçek servisi testte çağırmak.",
  ),
  "python|debugging": t(
    "x = 3 * 7\nprint(f'{x=}')",
    "Nedeni bulup kalıcı düzeltme yaptırır.",
    "Birkaç yeri birden değiştirip denemek.",
  ),
  "python|breakpoint": t(
    "# breakpoint() yazılan satırda program durur.\nn = 5\nprint(n)",
    "Çalışan programın değerlerine bakmanı sağlar.",
    "Yayımlanan kodda bırakmak. Program orada bekler.",
  ),
  "python|logging": t(
    "import logging, sys\nlogging.basicConfig(stream=sys.stdout, format='%(message)s', force=True)\nlogging.warning('disk doluyor')",
    "Önem düzeyine göre açılıp kapanan iz bırakır.",
    "Parolayı kayda yazmak.",
  ),
  "python|style guide": t(
    "toplam_tutar = 5  # PEP 8: küçük harf ve alt çizgi\nprint(toplam_tutar)",
    "Kodu kimin yazdığından bağımsız okunur kılar.",
    "Biçimi elle düzeltmek. Araç yapabilir.",
  ),
  "python|docstring": t(
    'def kare(x):\n    """x\'in karesi."""\n    return x * x\nprint(kare.__doc__)',
    "help ve editör bu metni gösterir.",
    "Kodu satır satır anlatmak. Ne işe yaradığını yaz.",
  ),
  "python|refactoring": t(
    "def kdvli(t):\n    return t * 1.2\nassert kdvli(100) == 120.0\nprint('davranış aynı')",
    "Kodu sonraki değişikliğe hazırlar.",
    "Aynı adımda yeni özellik eklemek.",
  ),
  "python|magic number": t(
    "GUN_SANIYE = 86400\nprint(GUN_SANIYE * 2)",
    "Bu adı bilmek, anlamı yazılmamış sayıyı fark ettirir.",
    "Sayıyı her yerde yeniden yazmak.",
  ),
  "python|algorithm": t(
    "l = [3, 9, 4]\nen = l[0]\nfor x in l:\n    if x > en:\n        en = x\nprint(en)",
    "Çözümü dilden bağımsız düşündürür.",
    "Algoritma ile programı aynı sanmak. Program onun bir yazımıdır.",
  ),
  "python|binary search": t(
    "from bisect import bisect_left\nl = [2, 5, 9]\nprint(bisect_left(l, 5))",
    "Milyon kayıtta yaklaşık 20 adımda bulur.",
    "Sırasız veride kullanmak.",
  ),
  "python|time complexity": t(
    "n = 4\nprint(sum(1 for i in range(n) for j in range(n)))",
    "Veri büyüyünce neyin yavaşlayacağını önceden gösterir.",
    "O yazımını saniye sanmak.",
  ),
  "python|swap": t(
    "a, b = 1, 2\na, b = b, a\nprint(a, b)",
    "Sıralama yöntemlerinin temel adımıdır.",
    "İki ayrı atama yazmak. İlk değer kaybolur.",
  ),
  "python|divide and conquer": t(
    "def en(l):\n    if len(l) == 1:\n        return l[0]\n    o = len(l) // 2\n    return max(en(l[:o]), en(l[o:]))\nprint(en([3, 8, 5]))",
    "Büyük sorunu bağımsız küçük parçalara ayırır.",
    "Parçaları birleştirme adımını unutmak.",
  ),
  "python|randomized testing": t(
    "import random\nz = random.Random(1)\nl = [z.randint(0, 9) for _ in range(5)]\nassert sorted(l)[0] == min(l)\nprint('uyuştu')",
    "Aklına gelmeyen durumları dener.",
    "Tohumu kaydetmemek. Kalan örnek yeniden üretilemez.",
  ),
  "python|recursion": t(
    "def f(n):\n    return 0 if n == 0 else n + f(n - 1)\nprint(f(4))",
    "Derinliği bilinmeyen yapıları kısa kodla gezdirir.",
    "Durma koşulunu unutmak.",
    [
      "python|iteration",
      "Döngü aynı yığında tekrarlar, özyineleme her adımda yeni çağrı açar.",
    ],
  ),
  "python|base case": t(
    "def f(n):\n    if n <= 1:  # durma koşulu\n        return 1\n    return n * f(n - 1)\nprint(f(3))",
    "Çağrıların bitmesini sağlar.",
    "Hiç ulaşılmayan koşul yazmak.",
  ),
  "python|call stack": t(
    "def b():\n    return 'b bitti'\ndef a():\n    return b()\nprint(a())",
    "Hangi çağrının kimi beklediğini gösterir.",
    "Derinliğin sınırsız olduğunu sanmak.",
  ),
  "python|memoization": t(
    "from functools import lru_cache\n@lru_cache\ndef f(n):\n    return n if n < 2 else f(n - 1) + f(n - 2)\nprint(f(40))",
    "Yinelenen hesabı bir kez yaptırır.",
    "Sonucu zamana bağlı fonksiyonda kullanmak. Eski değer döner.",
  ),
  "python|regular expression": t(
    "import re\nprint(re.findall(r'\\d+', 'a1b22'))",
    "Yeri ve uzunluğu değişen metni buldurur.",
    "Sabit metin aramak için yazmak. in yeterlidir.",
  ),
  "python|capturing group": t(
    "import re\nprint(re.match(r'(\\d+):(\\d+)', '09:45')[2])",
    "Eşleşmenin yalnız gereken parçasını verir.",
    "Numaralamayı 0'dan başlatmak. 0 bütün eşleşmedir.",
  ),
  "python|greedy matching": t(
    "import re\nprint(re.findall(r'<.*?>', '<a><b>'))",
    "Bu davranışı bilmek, fazla uzun eşleşmeyi düzelttirir.",
    ".* yazıp en kısasını beklemek. .*? gerekir.",
  ),
  "python|script": t(
    "import sys\nprint(len(sys.argv) >= 1)",
    "Yinelenen işi tek komuta indirir.",
    "Yolu ve ayarı kodun içine gömmek.",
  ),
  "python|command-line argument": t(
    "import argparse\np = argparse.ArgumentParser()\np.add_argument('--n', type=int, default=3)\nprint(p.parse_args([]).n)",
    "Aynı betiği farklı değerlerle çalıştırır.",
    "Gelen değeri sayı sanmak. type verilmezse metindir.",
  ),
  "python|idempotent operation": t(
    "from pathlib import Path\nPath('k').mkdir(exist_ok=True)\nPath('k').mkdir(exist_ok=True)\nprint('sorun yok')",
    "Yarıda kalan işi güvenle yeniden başlatır.",
    "Her çalıştırmada kaydı yeniden eklemek.",
  ),
  "python|virtual environment": t(
    "# Terminalde: python -m venv .venv\nimport sys\nprint(sys.prefix == sys.base_prefix or 'sanal ortam')",
    "Projelerin paket sürümleri birbirini etkilemez.",
    ".venv klasörünü Git'e eklemek. Paket listesi yeterlidir.",
  ),
};
