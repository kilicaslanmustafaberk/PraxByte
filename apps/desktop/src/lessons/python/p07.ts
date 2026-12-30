/** P07 Dosyalar ve veri: metin dosyası, klasör ve yol, CSV, JSON. */
import {
  belge,
  bolum,
  ders,
  dersler,
  egitmen,
  int,
  kitaplik,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("p07-dosya-okuma-yazma", {
    neden:
      "Program kapanınca değişkenler silinir. Verinin yarın da durması için dosyaya yazılması gerekir.",
    nerede: "Not, kayıt, ayar ve rapor saklayan her programda.",
    hedefler: [
      "with ile dosyayı güvenle açar ve kapatır.",
      "Okuma, yazma ve ekleme kiplerini karıştırmaz.",
      "Kodlamayı belirtir ve büyük dosyayı satır satır okur.",
    ],
    on: ["p06-hata-turleri-ve-finally"],
    sure: 40,
    zorluk: 2,
    giris: [
      bolum(
        "Yaz, sonra oku",
        "open dosyayı açar; ikinci değer kiptir: w yazmak, r okumak içindir. with bloğu bitince dosya kendiliğinden kapanır, hata çıksa bile. write satır sonunu eklemez, \\n'yi sen yazarsın. Laboratuvarda dosyalar yalnız o çalıştırma için vardır; bilgisayarındaki dosyalara ulaşılmaz.",
        `
        with open("not.txt", "w", encoding="utf-8") as d:
            d.write("süt al\\n")
            d.write("ödev bitir\\n")

        with open("not.txt", encoding="utf-8") as d:
            print(d.read())
        `,
        `
        süt al
        ödev bitir
        `,
      ),
      bolum(
        "Satır satır gezmek",
        "Dosya nesnesi for ile gezilir ve her turda bir satır verir. Satır sonu işareti satırın içindedir; strip ile atılır. Bu yol dosyanın tamamını belleğe almadığı için büyük dosyada da çalışır.",
        `
        with open("not.txt", "w", encoding="utf-8") as d:
            d.write("süt\\nekmek\\n\\npeynir\\n")

        with open("not.txt", encoding="utf-8") as d:
            for no, satir in enumerate(d, 1):
                satir = satir.strip()
                if satir:
                    print(no, satir)
        `,
        `
        1 süt
        2 ekmek
        4 peynir
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Kipler",
        "w en tehlikeli kiptir: dosya varsa içini hemen boşaltır. Var olanın sonuna eklemek için a, yanlışlıkla ezmemek için x kullan.",
        undefined,
        undefined,
        tablo(
          ["Kip", "Dosya yoksa", "Dosya varsa"],
          ["r", "FileNotFoundError", "Baştan okur"],
          ["w", "Oluşturur", "İçini siler, baştan yazar"],
          ["a", "Oluşturur", "Sonuna ekler"],
          ["x", "Oluşturur", "FileExistsError"],
        ),
      ),
      bolum(
        "Eklemek ile ezmek",
        "Günlük kaydı gibi biriken bilgiler a ile yazılır.",
        `
        for i in range(2):
            with open("a.txt", "a") as d:
                d.write(f"{i} ")
            with open("w.txt", "w") as d:
                d.write(f"{i} ")

        print(open("a.txt").read())
        print(open("w.txt").read())
        `,
        `
        0 1
        1
        `,
      ),
      bolum(
        "Dosya yoksa",
        "Okumadan önce var mı diye sormak yerine açmayı deneyip hatayı ele almak daha sağlamdır; dosya iki satır arasında silinebilir.",
        `
        try:
            with open("ayar.txt", encoding="utf-8") as d:
                ayar = d.read()
        except FileNotFoundError:
            ayar = "varsayılan"
        print(ayar)
        `,
        "varsayılan",
      ),
    ],
    terimler: [
      [
        "dosya kipi",
        "file mode",
        "Dosyanın okunmak, yazılmak ya da eklenmek için açıldığını belirten harf.",
      ],
      [
        "kodlama",
        "encoding",
        "Harflerin dosyada hangi baytlarla saklanacağını belirleyen kural.",
      ],
      [
        "bağlam yöneticisi",
        "context manager",
        "with ile kullanılan, iş bitince kaynağı bırakan nesne.",
      ],
    ],
    hatalar: [
      [
        "Okumak isterken 'w' ile açmak",
        "Dosya anında boşalır.",
        "Okumak için kip yazma ya da 'r' yaz.",
      ],
      [
        "encoding yazmamak",
        "Bilgisayara göre değişen kodlama Türkçe harfleri bozar.",
        "Her open'a encoding='utf-8' ekle.",
      ],
      [
        "with kullanmadan yazmak",
        "close unutulursa son satırlar diske geçmeyebilir.",
        "with open(...) as d: yaz.",
      ],
    ],
    gercek: [
      "Bir sunucu her isteği günlük dosyasının sonuna ekler; sorun çıkınca satırlar tarihe göre incelenir.",
      "Not uygulaması yazmadan önce yeni dosyaya kaydeder, sonra adını değiştirir; elektrik kesilse eski not durur.",
    ],
    kavram: [
      {
        s: "Var olan dosya 'w' ile açılıp hiçbir şey yazılmazsa?",
        d: "Dosya boşalır",
        y: {
          Değişmez: "w daha açılırken içeriği siler.",
          "Hata çıkar": "Varsa hata veren kip x'tir.",
        },
        n: "Silme, yazmaya değil açmaya bağlıdır.",
        i: "Kip tablosunun ikinci satırı.",
      },
      {
        s: "with bloğunun içinde hata çıkarsa dosya ne olur?",
        d: "Yine kapatılır",
        y: {
          "Açık kalır": "with bunu önlemek için vardır.",
          Silinir: "with dosyayı kapatır, silmez.",
        },
        n: "Kapatma, hatadan bağımsız çalışır.",
        i: "finally gibi düşün.",
      },
      {
        s: "for satir in dosya ile gelen satırın sonunda ne vardır?",
        d: "Genellikle satır sonu işareti",
        y: {
          "Hiçbir şey": "\\n satırın parçasıdır; strip bu yüzden yazılır.",
          "Her zaman boşluk": "Boşluk ancak dosyada varsa olur.",
        },
        n: "Son satırda bu işaret bulunmayabilir.",
        i: "strip neyi atıyordu?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          with open("s.txt", "w") as d:
              d.write("${a}\\n${b}\\n")
          with open("s.txt") as d:
              print(sum(int(s) for s in d))
          `,
          c: `${a + b}`,
          n: "Her satır int ile sayıya çevrilir; int satır sonunu yok sayar.",
          i: "Dosyada kaç satır var?",
          t: [
            [
              `${a}${b}`,
              "Satırlar metin olarak birleştirilmez, sayı olarak toplanır.",
            ],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 5);
        return {
          k: `
          for i in range(${n}):
              with open("k.txt", "w") as d:
                  d.write(str(i))
          print(open("k.txt").read())
          `,
          c: `${n - 1}`,
          n: "Her açılışta dosya sıfırlanır; yalnız son yazılan kalır.",
          i: "w kipi eskisini saklar mı?",
          t: [
            [[...Array(n).keys()].join(""), "Birikmesi için a kipi gerekir."],
          ],
        };
      },
      (r) => {
        const s = pick(r, ["elma", "kitap", "masa"]);
        return {
          k: `
          with open("k.txt", "w") as d:
              d.write("${s}\\n")
          with open("k.txt") as d:
              satir = d.readline()
          print(len(satir), len(satir.strip()))
          `,
          c: `${s.length + 1} ${s.length}`,
          n: "Okunan satırda \\n de bulunur ve bir karakter sayılır.",
          i: "Satır sonu işareti sayılıyor mu?",
          t: [
            [`${s.length} ${s.length}`, "\\n, readline sonucunun içindedir."],
          ],
        };
      },
    ],
    bosluk: [
      {
        s: "Dosyanın sonuna ekle.",
        k: `
        with open("g.txt", "w") as d:
            d.write("ilk ")
        with open("g.txt", "___") as d:
            d.write("ikinci")
        print(open("g.txt").read())
        `,
        a: [["a"]],
        c: "ilk ikinci",
        n: "a (append) sona ekler.",
        i: "“Eklemek” anlamına gelen append.",
        t: [[0, ["w"], "w ilk yazılanı siler."]],
      },
      {
        s: "Dosyayı güvenle aç.",
        k: `
        ___ open("x.txt", "w") ___ d:
            d.write("tamam")
        print(open("x.txt").read())
        `,
        a: [["with"], ["as"]],
        c: "tamam",
        n: "with kapatmayı üstlenir, as ad verir.",
        i: "Blok bitince kapatan yazım.",
      },
      {
        s: "Eksik dosyayı ele al.",
        k: `
        try:
            open("yok.txt")
        except ___:
            print("yeni dosya")
        `,
        a: [["FileNotFoundError", "OSError", "Exception"]],
        c: "yeni dosya",
        n: "FileNotFoundError dosyanın bulunamadığını söyler.",
        i: "Dosya + bulunamadı.",
        t: [[0, ["ValueError"], "Sorun değer değil, dosyanın yokluğu."]],
      },
    ],
    kaynaklar: [
      egitmen(
        "inputoutput.html#reading-and-writing-files",
        "Dosya okuma ve yazma",
      ),
      kitaplik("functions.html#open", "open"),
    ],
  }),
  ders("p07-klasor-ve-yol", {
    neden:
      "Dosya yolunu metin birleştirerek kurmak bir bilgisayarda çalışıp ötekinde bozulur. pathlib yolu nesne olarak ele alır ve sistem farkını kendisi çözer.",
    nerede:
      "Toplu dosya düzenlerken, yedek alırken, bir klasördeki raporları işlerken.",
    hedefler: [
      "Path ile yolu birleştirir, parçalarına ayırır.",
      "Klasördeki dosyaları süzerek gezer.",
      "Silme ve taşıma öncesinde güvenli denemeyi yapar.",
    ],
    on: ["p07-dosya-okuma-yazma"],
    sure: 35,
    zorluk: 3,
    giris: [
      bolum(
        "Yol bir nesnedir",
        "Path yolları / işaretiyle birleştirir ve sistemin ayracını kendisi koyar. name dosya adını, stem uzantısız adı, suffix uzantıyı verir.",
        `
        from pathlib import Path

        yol = Path("raporlar") / "2026" / "ocak.csv"
        print(yol.name, yol.stem, yol.suffix)
        print(yol.parent.name)
        print(yol.with_suffix(".txt").name)
        `,
        `
        ocak.csv ocak .csv
        2026
        ocak.txt
        `,
      ),
      bolum(
        "Klasör oluştur, yaz, gez",
        "mkdir klasörü oluşturur; exist_ok zaten varsa hata çıkmasını önler. write_text ve read_text küçük dosyalar için kısa yoldur. glob ada uyan dosyaları verir; sırası belli olmadığı için sorted ile dizilir.",
        `
        from pathlib import Path

        k = Path("veri")
        k.mkdir(exist_ok=True)
        for ad in ["b.txt", "a.txt", "resim.png"]:
            (k / ad).write_text(ad, encoding="utf-8")

        for d in sorted(k.glob("*.txt")):
            print(d.name, d.stat().st_size)
        `,
        `
        a.txt 5
        b.txt 5
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Var mı, dosya mı, klasör mü?",
        "exists yalnız varlığı, is_file ve is_dir türü söyler.",
        `
        from pathlib import Path

        Path("arsiv").mkdir()
        for ad in ["arsiv", "yok"]:
            p = Path(ad)
            print(ad, p.exists(), p.is_dir())
        `,
        `
        arsiv True True
        yok False False
        `,
      ),
      bolum(
        "Önce göster, sonra yap",
        "Toplu ad değiştirme ve silme geri alınamaz. Programı önce yalnız ne yapacağını yazdıracak biçimde çalıştır. Listeyi beğenince gerçek işlemi aç.",
        `
        from pathlib import Path

        for ad in ["IMG 1.jpg", "IMG 2.jpg"]:
            Path(ad).write_text("")

        DENE = True
        for p in sorted(Path(".").glob("*.jpg")):
            yeni = p.with_name(p.name.replace(" ", "_").lower())
            print(p.name, "->", yeni.name)
            if not DENE:
                p.rename(yeni)
        print(len(list(Path(".").glob("img_*"))) if not DENE else "değişiklik yapılmadı")
        `,
        `
        IMG 1.jpg -> img_1.jpg
        IMG 2.jpg -> img_2.jpg
        değişiklik yapılmadı
        `,
      ),
      bolum(
        "Windows yolu ve ters bölü",
        'Metin içinde \\ kaçış işaretidir: "C:\\yeni" yazarsan \\y sorun çıkarır, "\\n" ise satır sonuna dönüşür. Yolu / ile yazabilir ya da başına r koyup düz metin yapabilirsin.',
        `
        print(len("a\\nb"), len(r"a\\nb"))
        `,
        "3 4",
      ),
    ],
    terimler: [
      ["dosya yolu", "path", "Dosyanın klasörlerle birlikte tam yeri."],
      [
        "göreli yol",
        "relative path",
        "Programın çalıştığı klasöre göre yazılan yol.",
      ],
      [
        "uzantı",
        "file extension",
        "Dosya adının son noktadan sonraki, türü belirten bölümü.",
      ],
    ],
    hatalar: [
      [
        "klasor + '/' + ad",
        "Ayraç eksik ya da çift olabilir.",
        "Path(klasor) / ad yaz.",
      ],
      [
        "glob sonucunun sıralı geleceğini sanmak",
        "Sıra dosya sistemine göre değişir.",
        "sorted(...) ile diz.",
      ],
      [
        "Silme döngüsünü denemeden çalıştırmak",
        "Yanlış desen bütün dosyaları siler.",
        "Önce yalnız adları yazdır.",
      ],
    ],
    gercek: [
      "Fotoğrafçı 800 dosyayı tarih ve sıra numarasıyla adlandırır; önce deneme listesine bakar.",
      "Gece çalışan betik yalnız *.log uzantılı eski kayıtları arşiv klasörüne taşır.",
    ],
    kavram: [
      {
        s: "Path('a') / 'b.txt' ne üretir?",
        d: "a klasöründeki b.txt'nin yolunu",
        y: {
          "Bölme hatası": "Path / işaretini yol birleştirme olarak tanımlar.",
          "b.txt dosyasını": "Yalnız yol oluşur; dosya oluşmaz.",
        },
        n: "Dosya ancak yazınca ya da touch ile oluşur.",
        i: "Yolun var olması dosyanın var olması demek mi?",
      },
      {
        s: "Path('rapor.tar.gz').suffix nedir?",
        d: ".gz",
        y: {
          ".tar.gz": "Bütün uzantılar suffixes ile alınır.",
          gz: "Nokta uzantının parçasıdır.",
        },
        n: "suffix yalnız son noktadan sonrasıdır.",
        i: "Son nokta nerede?",
      },
      {
        s: "Toplu silme betiğini neden önce deneme kipinde çalıştırırsın?",
        d: "Etkilenecek dosyaları silmeden görmek için",
        y: {
          "Python zorunlu tuttuğu için":
            "Zorunlu değildir; güvenli alışkanlıktır.",
          "Silme daha hızlı olsun diye": "Hızla ilgisi yoktur.",
        },
        n: "unlink ile silinen dosya geri dönüşüm kutusuna gitmez.",
        i: "Yanlış desen yazarsan ne olur?",
      },
    ],
    cikti: [
      (r) => {
        const [a, u] = [
          pick(r, ["foto", "liste", "rapor"]),
          pick(r, [".png", ".csv", ".md"]),
        ];
        return {
          k: `
          from pathlib import Path
          p = Path("x") / "${a}${u}"
          print(p.stem + "_eski" + p.suffix)
          `,
          c: `${a}_eski${u}`,
          n: "stem uzantısız ad, suffix noktalı uzantıdır.",
          i: "Klasör adı yazılıyor mu?",
          t: [[`${a}${u}_eski`, "Ek, uzantıdan önce konuyor."]],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          k: `
          from pathlib import Path
          for i in range(${n}):
              Path(f"{i}.txt").write_text("a")
          Path("z.csv").write_text("a")
          print(len(list(Path(".").glob("*.txt"))))
          `,
          c: `${n}`,
          n: "glob yalnız .txt ile biten adları verir.",
          i: "z.csv desene uyuyor mu?",
          t: [[`${n + 1}`, "z.csv desene uymaz."]],
        };
      },
      (r) => {
        const s = pick(r, ["veri", "kayit", "yedek"]);
        return {
          k: `
          from pathlib import Path
          p = Path("${s}")
          print(p.exists())
          p.mkdir()
          print(p.exists(), p.is_file())
          `,
          c: "False\nTrue False",
          n: "Yol nesnesi klasörü oluşturmaz; mkdir oluşturur. Klasör dosya sayılmaz.",
          i: "Path(...) satırı diskte bir şey yapar mı?",
          t: [["True\nTrue False", "mkdir çağrılmadan klasör yoktur."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Yolu birleştir ve dosyaya yaz.",
        k: `
        from pathlib import Path
        k = Path("cikti")
        k.___(exist_ok=True)
        (k ___ "a.txt").write_text("ok")
        print((k / "a.txt").read_text())
        `,
        a: [["mkdir"], ["/"]],
        c: "ok",
        n: "mkdir klasör oluşturur, / yolu birleştirir.",
        i: "make directory ve bölme işareti.",
        t: [[1, ["+"], "Path metinle toplanmaz."]],
      },
      {
        s: "Yalnız csv dosyalarını gez.",
        k: `
        from pathlib import Path
        for ad in ["a.csv", "b.txt"]:
            Path(ad).write_text("")
        for p in Path(".").___("*.csv"):
            print(p.name)
        `,
        a: [["glob", "rglob"]],
        c: "a.csv",
        n: "glob desene uyanları verir; rglob alt klasörlere de bakar.",
        i: "Desenle arayan yöntem.",
      },
      {
        s: "Uzantıyı değiştir.",
        k: `
        from pathlib import Path
        print(Path("tablo.xls").with_suffix("___").name)
        `,
        a: [[".csv"]],
        c: "tablo.csv",
        n: "Uzantı noktasıyla yazılır.",
        i: "Sonuçta tablo.csv görünmeli.",
        t: [[0, ["csv"], "Nokta yazılmazsa ValueError çıkar."]],
      },
    ],
    kaynaklar: [
      kitaplik("pathlib.html", "pathlib"),
      kitaplik("shutil.html", "shutil: kopyalama ve taşıma"),
    ],
  }),
  ders("p07-csv", {
    neden:
      "Tablo programları, bankalar ve okul sistemleri veriyi en çok CSV olarak verir. Virgülden bölmek yetmez: değerin içinde de virgül olabilir.",
    nerede:
      "Tablo programından gelen listeleri işlerken, satış ve not raporu çıkarırken.",
    hedefler: [
      "csv modülüyle okur ve yazar.",
      "DictReader ile sütunları adıyla kullanır, sayıya çevirir.",
      "Bozuk satırı ayırıp raporlar.",
    ],
    on: ["p07-klasor-ve-yol"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Sütunları adıyla oku",
        'DictReader ilk satırı başlık sayar ve her satırı sözlük olarak verir. Bütün değerler metindir; hesap için sayıya sen çevirirsin. newline="" satır sonlarını csv modülüne bırakır.',
        `
        import csv

        with open("satis.csv", "w", encoding="utf-8", newline="") as d:
            d.write("urun,adet,fiyat\\nçay,3,15\\nkahve,2,60\\n")

        toplam = 0
        with open("satis.csv", encoding="utf-8", newline="") as d:
            for s in csv.DictReader(d):
                toplam += int(s["adet"]) * float(s["fiyat"])
        print(toplam)
        `,
        "165.0",
      ),
      bolum(
        "Neden split yetmez?",
        "İçinde virgül geçen değer tırnak içine alınır. split bunu bilmez ve değeri ikiye böler; csv modülü kuralı uygular.",
        `
        import csv

        satir = '7,"Masa, ahşap",1200'
        print(len(satir.split(",")))
        print(next(csv.reader([satir])))
        `,
        `
        4
        ['7', 'Masa, ahşap', '1200']
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Yazmak",
        "DictWriter sütun sırasını fieldnames'ten alır. Türkçe Windows'taki tablo programları çoğu zaman noktalı virgül bekler; delimiter ile verilir. Tablo programı Türkçe harfleri bozuk gösterirse dosyayı encoding=\"utf-8-sig\" ile yaz.",
        `
        import csv

        veri = [{"ad": "Ada", "not": 90}, {"ad": "Can", "not": 75}]
        with open("n.csv", "w", encoding="utf-8", newline="") as d:
            y = csv.DictWriter(d, fieldnames=["ad", "not"], delimiter=";")
            y.writeheader()
            y.writerows(veri)

        print(open("n.csv", encoding="utf-8").read())
        `,
        `
        ad;not
        Ada;90
        Can;75
        `,
      ),
      bolum(
        "Bozuk satırı atlamak yetmez, söyle",
        "Dışarıdan gelen veride boş ya da yazıyla girilmiş sayı bulunur. Satırı sessizce atlarsan toplam yanlış ama inandırıcı görünür. Satır numarasını ayır ve raporla.",
        `
        import csv

        ham = ["ad,puan", "Ada,90", "Can,yok", "Efe,70"]
        puanlar, bozuk = [], []
        for no, s in enumerate(csv.DictReader(ham), 2):
            try:
                puanlar.append(int(s["puan"]))
            except ValueError:
                bozuk.append(no)
        print("ortalama", sum(puanlar) / len(puanlar))
        print("okunamayan satırlar", bozuk)
        `,
        `
        ortalama 80.0
        okunamayan satırlar [3]
        `,
      ),
      bolum(
        "Ondalık virgülü",
        "Türkçe tablolarda 12,5 yazılır; float bunu kabul etmez. Önce binlik noktasını at, sonra virgülü noktaya çevir. Bunu yalnız Türkçe yazılmış sayılara uygula: 12.5 yazan bir dosyada aynı fonksiyon hata vermeden 125 döndürür.",
        `
        def sayi(m):
            return float(m.replace(".", "").replace(",", "."))

        print(sayi("1.250,75"))
        `,
        "1250.75",
      ),
    ],
    terimler: [
      [
        "virgülle ayrılmış değerler",
        "CSV",
        "Her satırı bir kayıt, ayraçla ayrılan her bölümü bir sütun olan metin dosyası.",
      ],
      ["başlık satırı", "header row", "Sütun adlarını taşıyan ilk satır."],
      [
        "veri temizleme",
        "data cleaning",
        "Eksik ve hatalı değerleri bulup düzeltme ya da ayırma işi.",
      ],
    ],
    hatalar: [
      [
        "s['adet'] * 2 ile hesap yapmak",
        "Değer metindir; '3' * 2 sonucu '33' olur.",
        "int(s['adet']) * 2 yaz.",
      ],
      [
        "satir.split(',')",
        "Tırnak içindeki virgülü de böler.",
        "csv.reader kullan.",
      ],
      [
        "newline='' yazmamak",
        "Windows'ta her satırdan sonra boş satır oluşur.",
        "Yazarken open'a newline='' ver.",
      ],
    ],
    gercek: [
      "Muhasebeci banka dökümünü CSV indirir; betik harcamaları türüne göre toplar.",
      "Öğretmen not listesini dışa aktarır, program okunamayan üç satırı numarasıyla bildirir.",
    ],
    kavram: [
      {
        s: "DictReader'dan gelen s['fiyat'] hangi türdendir?",
        d: "Metin",
        y: {
          Sayı: "CSV tür bilgisi taşımaz.",
          "İçeriğe göre değişir":
            "csv modülü tahmin yürütmez, hep metin verir.",
        },
        n: "Çevirmek programcının işidir.",
        i: "İlk örnekte float neden yazıldı?",
      },
      {
        s: '"Masa, ahşap" değeri CSV\'de neden tırnaklıdır?',
        d: "İçindeki virgül ayraç sanılmasın diye",
        y: {
          "Metin olduğu için": "Virgülsüz metin tırnaksız yazılabilir.",
          "Türkçe harf içerdiği için": "Harflerle ilgisi yoktur.",
        },
        n: "csv modülü tırnağı yazarken de kendiliğinden ekler.",
        i: "split kaç parça buldu?",
      },
      {
        s: "Okunamayan satır için en doğru davranış hangisi?",
        d: "Ayır, say ve kullanıcıya bildir",
        y: {
          "0 kabul et": "Ortalamayı düşürür, yanlış görünmez.",
          "Sessizce atla": "Eksik veri fark edilmez.",
        },
        n: "Sonuçla birlikte kaç satırın dışarıda kaldığı söylenmelidir.",
        i: "Kullanıcı neyi bilmek ister?",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          import csv
          l = list(csv.DictReader(["ad,n", "x,${a}", "y,${b}"]))
          print(len(l), l[0]["n"] + l[1]["n"])
          `,
          c: `2 ${a}${b}`,
          n: "Başlık kayıt sayılmaz; değerler metin olduğu için yan yana gelir.",
          i: "+ iki metinle ne yapar?",
          t: [
            [`2 ${a + b}`, "Değerler sayıya çevrilmedi."],
            [`3 ${a}${b}`, "İlk satır başlıktır."],
          ],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          import csv
          s = next(csv.reader(['${n},"a,b",c']))
          print(len(s), s[1])
          `,
          c: "3 a,b",
          n: "Tırnak içindeki virgül ayraç değildir.",
          i: "Tırnaklı bölüm tek değer.",
          t: [["4 a", "csv modülü tırnağı dikkate alır."]],
        };
      },
      (r) => {
        const [a, b] = [int(r, 10, 40), int(r, 50, 90)];
        return {
          k: `
          t, k = 0, 0
          for d in ["${a}", "", "${b}"]:
              try:
                  t += int(d)
              except ValueError:
                  k += 1
          print(t, k)
          `,
          c: `${a + b} 1`,
          n: "Boş metin int'e çevrilemez ve ayrı sayılır.",
          i: 'int("") ne yapar?',
          t: [[`${a + b} 0`, "Boş değer 0 sayılmaz, hata verir."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Satırları başlık adlarıyla oku.",
        k: `
        import csv
        for s in csv.___(["ad,sehir", "Ada,Bursa"]):
            print(s["___"])
        `,
        a: [["DictReader"], ["sehir"]],
        c: "Bursa",
        n: "DictReader her satırı başlık adlarıyla sözlük yapar.",
        i: "Sözlük + okuyucu; çıktıda hangi sütun var?",
      },
      {
        s: "Adetleri topla.",
        k: `
        import csv
        r = csv.DictReader(["adet", "4", "6"])
        print(sum(___(s["adet"]) for s in r))
        `,
        a: [["int"]],
        c: "10",
        n: "Metin sayıya çevrilir.",
        i: "Tam sayıya çeviren fonksiyon.",
        t: [
          [0, ["str"], "Metinler sum ile toplanmaz."],
          [0, ["float"], "Sonuç 10.0 yazılır."],
        ],
      },
      {
        s: "Noktalı virgülle ayrılmış satırı oku.",
        k: `
        import csv
        print(next(csv.reader(["a;b,c;d"], ___=";")))
        `,
        a: [["delimiter"]],
        c: "['a', 'b,c', 'd']",
        n: "delimiter ayracı belirler.",
        i: "“Ayraç” sözcüğünün İngilizcesi.",
      },
    ],
    kaynaklar: [
      kitaplik("csv.html", "csv"),
      belge("howto/unicode.html", "Metin kodlamaları"),
    ],
  }),
  ders("p07-json", {
    neden:
      "Düz tablo iç içe veriyi taşıyamaz. JSON sözlük ve listeyi olduğu gibi metne çevirir; web servisleri ve ayar dosyaları bu dili konuşur.",
    nerede:
      "Ayar saklarken, programın durumunu kaydederken, web servisinden veri alırken.",
    hedefler: [
      "dumps/loads ile dump/load farkını bilir.",
      "Hangi Python değerlerinin JSON'a çevrilemediğini ve dönüşte ne değiştiğini açıklar.",
      "Bozuk JSON'u ele alır.",
    ],
    on: ["p07-csv", "p05-ic-ice-veri"],
    sure: 40,
    zorluk: 3,
    giris: [
      bolum(
        "Nesneden metne, metinden nesneye",
        "dumps sözlüğü JSON metnine, loads metni yeniden sözlüğe çevirir. Sonundaki s harfi string, yani metin demektir. ensure_ascii=False Türkçe harfleri olduğu gibi bırakır.",
        `
        import json

        ayar = {"ad": "Çağla", "ses": True, "son": None}
        m = json.dumps(ayar, ensure_ascii=False)
        print(m)
        print(json.loads(m)["ad"])
        `,
        `
        {"ad": "Çağla", "ses": true, "son": null}
        Çağla
        `,
      ),
      bolum(
        "Dosyaya kaydet",
        "s'siz dump ve load doğrudan dosyayla çalışır. indent okunur girinti ekler.",
        `
        import json

        with open("oyun.json", "w", encoding="utf-8") as d:
            json.dump({"bolum": 3, "can": [1, 1, 0]}, d, indent=2)

        with open("oyun.json", encoding="utf-8") as d:
            kayit = json.load(d)
        print(kayit["bolum"], sum(kayit["can"]))
        `,
        "3 2",
      ),
    ],
    ayrinti: [
      bolum(
        "Gidip gelince değişenler",
        "JSON'da demet yoktur, liste olur. Anahtarlar her zaman metindir; sayı anahtar metne dönüşür. Kaydedip geri okuduğunda bu farkları hesaba kat.",
        `
        import json

        once = {1: (10, 20)}
        sonra = json.loads(json.dumps(once))
        print(once, sonra)
        print(sonra.get(1), sonra.get("1"))
        `,
        `
        {1: (10, 20)} {'1': [10, 20]}
        None [10, 20]
        `,
      ),
      bolum(
        "Çevrilemeyen değerler",
        "Tarih, küme ve kendi nesnelerin JSON'da yoktur. Kaydetmeden önce metne ya da listeye çevir; tarih için isoformat uygundur.",
        `
        import json
        from datetime import date

        kayit = {"tarih": date(2026, 3, 1).isoformat(), "etiket": sorted({"b", "a"})}
        print(json.dumps(kayit))
        print(date.fromisoformat("2026-03-01").year)
        `,
        `
        {"tarih": "2026-03-01", "etiket": ["a", "b"]}
        2026
        `,
      ),
      bolum(
        "Bozuk JSON",
        "JSON'da tek tırnak, sondaki fazla virgül ve yorum yoktur. JSONDecodeError, ValueError ailesindendir ve bozuk yerin satırını söyler.",
        `
        import json

        try:
            json.loads("{'ad': 'Ada'}")
        except json.JSONDecodeError as e:
            print(e.lineno, e.colno)
            print("Ayar dosyası okunamadı")
        `,
        `
        1 2
        Ayar dosyası okunamadı
        `,
      ),
    ],
    terimler: [
      [
        "JSON",
        "JavaScript Object Notation",
        "Nesne ve listeleri taşıyan, her dilde okunabilen metin biçimi.",
      ],
      [
        "serileştirme",
        "serialization",
        "Bellekteki veriyi saklanabilir ya da gönderilebilir biçime çevirmek.",
      ],
      ["ayrıştırma", "parsing", "Metni okuyup kurallı veriye çevirmek."],
    ],
    hatalar: [
      [
        "json.dump(veri) ile metin beklemek",
        "dump dosya ister; TypeError çıkar.",
        "Metin için dumps yaz.",
      ],
      [
        "str(sozluk) yazıp JSON sanmak",
        "Tek tırnak ve True JSON değildir.",
        "json.dumps kullan.",
      ],
      [
        "Sayı anahtarın sayı kalacağını sanmak",
        "Geri okunan anahtar metindir.",
        "Okurken int'e çevir ya da listede tut.",
      ],
    ],
    gercek: [
      "Oyun çıkışta durumunu JSON'a yazar; açılışta okur ve kaldığı yerden sürer.",
      "Hava durumu servisi JSON gönderir; program gerekli iki alanı alıp gerisini bırakır.",
    ],
    kavram: [
      {
        s: "json.dumps ile json.dump farkı nedir?",
        d: "dumps metin döndürür, dump dosyaya yazar",
        y: {
          "dumps birden çok nesne yazar": "s çoğul değil, string anlamındadır.",
          "dump daha hızlıdır": "Fark hızda değil, sonucun gittiği yerdedir.",
        },
        n: "loads ve load için de aynı ayrım geçerlidir.",
        i: "s harfi ne demekti?",
      },
      {
        s: "Python'daki None JSON'da nasıl yazılır?",
        d: "null",
        y: {
          None: "None Python'a özgüdür.",
          '""': "Boş metin ayrı bir değerdir.",
        },
        n: "True ve False da küçük harfle yazılır.",
        i: "İlk örnekte son alanına bak.",
      },
      {
        s: "Demet JSON'a yazılıp geri okununca ne olur?",
        d: "Liste olur",
        y: {
          "Demet kalır": "JSON'da demet türü yoktur.",
          "Hata çıkar": "Yazma başarılıdır; yalnız tür değişir.",
        },
        n: "Demet gerekiyorsa okuduktan sonra tuple ile çevir.",
        i: "Gidip gelince değişenler örneği.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          import json
          v = json.loads('{"p": [${a}, ${b}], "acik": false}')
          print(v["p"][1], v["acik"])
          `,
          c: `${b} False`,
          n: "JSON'daki false, Python'da False olur.",
          i: "Python doğru/yanlış değerini nasıl yazar?",
          t: [[`${b} false`, "Artık Python değeridir; büyük harfle yazılır."]],
        };
      },
      (r) => {
        const n = int(r, 2, 9);
        return {
          k: `
          import json
          d = json.loads(json.dumps({${n}: "x"}))
          print(${n} in d, "${n}" in d)
          `,
          c: "False True",
          n: "JSON anahtarları metindir.",
          i: "Geri gelen anahtarın türü ne?",
          t: [["True False", "Sayı anahtar metne dönüşür."]],
        };
      },
      (r) => {
        const s = pick(r, ['{"a": 1,}', "{a: 1}", "{'a': 1}"]);
        return {
          k: `
          import json
          try:
              print(json.loads("""${s}""")["a"])
          except ValueError:
              print("bozuk")
          `,
          c: "bozuk",
          n: "JSON'da anahtar çift tırnaklıdır ve sonda fazla virgül olmaz.",
          i: "Python sözlüğü olarak değil, JSON olarak oku.",
          t: [["1", "Bu yazım geçerli JSON değildir."]],
        };
      },
    ],
    bosluk: [
      {
        s: "Metinden sözlüğe çevir.",
        k: `
        import json
        d = json.___('{"n": 8}')
        print(d["n"] + 1)
        `,
        a: [["loads"]],
        c: "9",
        n: "loads metin okur.",
        i: "load + s.",
        t: [
          [0, ["load"], "load dosya nesnesi bekler."],
          [0, ["dumps"], "dumps ters yöndedir."],
        ],
      },
      {
        s: "Türkçe harfler bozulmadan yazılsın.",
        k: `
        import json
        print(json.dumps({"il": "Muğla"}, ensure_ascii=___))
        `,
        a: [["False"]],
        c: '{"il": "Muğla"}',
        n: "False, ASCII dışı harfleri kaçış koduna çevirmez.",
        i: "ASCII'ye zorlama kapansın.",
        t: [[0, ["True"], "ğ yerine \\u011f yazılır."]],
      },
      {
        s: "Dosyaya yaz ve geri oku.",
        k: `
        import json
        with open("a.json", "w") as d:
            json.___([1, 2], d)
        with open("a.json") as d:
            print(json.___(d))
        `,
        a: [["dump"], ["load"]],
        c: "[1, 2]",
        n: "Dosyayla çalışan ikili s almaz.",
        i: "Dosya var, metin yok.",
        t: [[0, ["dumps"], "dumps dosya nesnesini böyle almaz."]],
      },
    ],
    kaynaklar: [
      kitaplik("json.html", "json"),
      egitmen(
        "inputoutput.html#saving-structured-data-with-json",
        "JSON ile saklama",
      ),
    ],
  }),
);
