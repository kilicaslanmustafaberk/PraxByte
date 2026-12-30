/** G01 İlk depo: durum, hazırlama, commit, geçmiş ve yok sayma. */
import {
  bolum,
  ders,
  dersler,
  git,
  github,
  ILK,
  int,
  kitap,
  kv,
  metin,
  ornek,
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("g01-depo-ve-durum", {
    neden:
      "git status sana her zaman nerede olduğunu ve sırada ne yapabileceğini söyler. Takıldığında ilk yazacağın komut budur.",
    nerede: "Her Git çalışmasının başında, ortasında ve sonunda.",
    hedefler: [
      "Klasörü depoya çevirir.",
      "Durum çıktısındaki izlenmeyen dosyayı tanır.",
    ],
    on: ["g00-git-bash"],
    sure: 20,
    zorluk: 1,
    giris: [
      ornek(
        "Depoyu başlat",
        "git init, bulunduğun klasörde .git adlı gizli bir klasör açar. Bütün geçmiş oraya yazılır. Senin dosyaların yerinde kalır.",
        ["ls -a", "git init", "ls -a"],
        ["echo 'Merhaba' > sayfa.txt"],
      ),
      ornek(
        "Durumu sor",
        "Yeni dosyayı Git görür ama kendiliğinden kaydetmez. “Untracked files” izlenmeyen dosyalar demektir: Git onları henüz takip etmiyor.",
        ["git init", "echo 'Merhaba' > sayfa.txt", "git status"],
      ),
      bolum(
        "Bir dosyanın dört durumu",
        "git status çıktısındaki İngilizce başlıkların karşılığı:",
        tablo(
          ["Çıktıda", "Anlamı"],
          ["Untracked", "Git bu dosyayı hiç kaydetmedi"],
          ["Changes to be committed", "Bir sonraki commit'e girecek"],
          [
            "Changes not staged for commit",
            "Değişti ama sonraki commit'e girmeyecek",
          ],
          ["working tree clean", "Son commit'ten beri değişiklik yok"],
        ),
      ),
    ],
    ayrinti: [
      bolum(
        ".git klasörünü silersen",
        "Dosyaların kalır ama bütün geçmiş gider. Klasör gizlidir; Windows'ta görünürse içini elle değiştirme.",
      ),
      ornek(
        "Depo olmayan klasör",
        "“not a git repository” iletisi yanlış klasörde olduğunu ya da git init çalıştırmadığını söyler.",
        ["git status"],
        ["echo 'x' > a.txt"],
      ),
    ],
    terimler: [
      ["depo", "repository (repo)", "Geçmişi Git ile saklanan klasör."],
      [
        "izlenmeyen dosya",
        "untracked file",
        "Klasörde duran ama Git'in henüz kaydetmediği dosya.",
      ],
      [
        "çalışma klasörü",
        "working tree",
        "Dosyaların düzenlediğin hâllerinin durduğu yer.",
      ],
    ],
    hatalar: [
      [
        "git init'i masaüstünde ya da Belgeler klasöründe çalıştırmak.",
        "İçindeki her şey tek bir depo sayılır.",
        "Önce projeye özel bir klasör aç, içine gir, sonra başlat.",
      ],
      [
        "Hata alınca aynı komutu yeniden denemek.",
        "Deponun durumu değişmediyse sonuç da değişmez.",
        "Önce git status yaz; çoğu zaman ne yapacağını söyler.",
      ],
    ],
    gercek: [
      "Deneyimli geliştiriciler de git status'u günde onlarca kez yazar; neyi kaydettiğini görmeden commit yapmazlar.",
    ],
    kavram: [
      kv(
        "git status'ta dosyan “Untracked files” altında. Ne demek?",
        "Git bu dosyayı henüz kaydetmiyor",
        {
          "Dosya silindi": "Silinen dosya “deleted” diye yazılır.",
          "Dosya bozuk": "Git dosyanın içeriğini yargılamaz.",
          "Dosya GitHub'da": "Durum çıktısı bilgisayarındaki depoyu anlatır.",
        },
        "İzlenmeyen dosya git add ile izlenmeye başlar.",
        "track: izlemek.",
      ),
      kv(
        "git init ne oluşturur?",
        "Geçmişin saklanacağı gizli .git klasörünü",
        {
          "İlk commit'i": "Depo boş başlar; commit'i sen yaparsın.",
          "GitHub hesabını": "Hesap siteden açılır, Git'le ilgisi yoktur.",
          "Dosyalarının kopyasını": "Kopya, git commit ile oluşur.",
        },
        "init yalnız boş depoyu hazırlar.",
        "ls -a ile bakınca ne eklenmişti?",
      ),
      kv(
        "“nothing to commit, working tree clean” ne anlatır?",
        "Son commit'ten beri değişiklik yok",
        {
          "Depo boş": "Boş depoda “No commits yet” yazar.",
          "Bir hata var": "Bu, istenen temiz durumdur.",
          "Dosyalar silindi": "Silinme de bir değişikliktir ve listelenir.",
        },
        "Temiz durum, dosyalarının son commit ile aynı olduğunu söyler.",
        "clean: temiz.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "git status kaç izlenmeyen dosya gösterir?",
          b: [
            "git init",
            ...Array.from(
              { length: n },
              (_, i) => `echo '${i + 1}' > d${i + 1}.txt`,
            ),
            "git add d1.txt",
          ],
          a: "İzlenmeyen dosya",
          o: "izlenmeyen" as const,
          n: `d1.txt hazırlandı; kalan ${n - 1} dosya izlenmiyor.`,
          i: "git add edilen dosya artık izlenir.",
          t: [[n, "d1.txt git add ile izlenmeye başladı."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Başta sayfa.txt commit edilmişti. git status kaç izlenmeyen dosya gösterir?",
        once: ILK,
        b: ["echo 'Yeni satır' >> sayfa.txt", "echo 'body' > stil.css"],
        a: "İzlenmeyen dosya",
        o: "izlenmeyen",
        n: "sayfa.txt zaten izleniyor, yalnız değişti. Yeni olan stil.css: 1.",
        i: "Hangi dosyayı Git daha önce görmedi?",
        t: [[2, "sayfa.txt izlenen bir dosyadır; “modified” olarak yazılır."]],
      },
      {
        s: "Başta sayfa.txt commit edilmişti. git status kaç değişmiş (modified) dosya gösterir?",
        once: ILK,
        b: ["echo 'Bir' >> sayfa.txt", "echo 'İki' >> sayfa.txt"],
        a: "Değişmiş dosya",
        o: "degisen",
        n: "İki değişiklik de aynı dosyada; Git dosya sayısını yazar: 1.",
        i: "Kaç satır değil, kaç dosya?",
        t: [[2, "Değişiklik sayısı değil dosya sayısı sorulur."]],
      },
    ],
    bosluk: [
      {
        s: "Deponun durumunu sor.",
        k: ["git ___"],
        a: [["status"]],
        once: ["git init", "echo 'x' > a.txt"],
        n: "status, “durum” demektir.",
        i: "“Durum” sözcüğünün İngilizcesi.",
        t: [[0, ["state", "durum"], "Komutun adı status'tur."]],
      },
      {
        s: "Gizli dosyaları da listele.",
        k: ["ls ___"],
        a: [["-a", "-A"]],
        once: ["git init", "echo 'x' > a.txt"],
        n: "-a, all (hepsi) sözcüğünden gelir; .git klasörünü de gösterir.",
        i: "“Hepsi” sözcüğünün ilk harfi.",
        t: [[0, ["a", "all"], "Seçenek kısa çizgiyle başlar: -a."]],
      },
      {
        s: "Bu klasörde yeni bir depo başlat, sonra durumuna bak.",
        k: ["git ___", "git ___"],
        a: [["init"], ["status"]],
        n: "Önce başlat (init), sonra sor (status).",
        i: "Sıra: başlat, durumu sor.",
        t: [[1, ["log"], "log geçmişi gösterir; henüz commit yok."]],
      },
    ],
    kaynaklar: [
      git("git-init", "git init"),
      git("git-status", "git status"),
      kitap(
        "Git-Basics-Recording-Changes-to-the-Repository",
        "Recording Changes to the Repository",
      ),
    ],
  }),
  ders("g01-hazirla-ve-kaydet", {
    neden:
      "Git'in kaydetme işi iki adımdır. İki adımı ayırınca aynı anda yaptığın iki farklı işi iki ayrı commit'e koyabilirsin.",
    nerede: "Her commit'te.",
    hedefler: [
      "Dosyayı hazırlık alanına koyar ve commit yapar.",
      "Hazırlanan ile hazırlanmayan değişikliği ayırır.",
    ],
    on: ["g01-depo-ve-durum"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Önce seç, sonra kaydet",
        [
          "Kargo kutusu gibi düşün: git add eşyayı kutuya koyar, git commit kutuyu kapatıp üstüne etiketini yazar. Kutunun adı hazırlık alanıdır (staging area).",
          "Kutuda ne olduğunu git status gösterir.",
        ],
        [
          "git add sayfa.txt",
          "git status",
          "git commit -m 'Sayfayı ekle'",
          "git status",
        ],
        ["git init", "echo 'Merhaba' > sayfa.txt", "echo 'Notum' > not.txt"],
      ),
      ornek(
        "Kısa yol: -am",
        "git commit -am, Git'in daha önce kaydettiği bütün değişmiş dosyaları hazırlayıp kaydeder. Yeni dosyaları almaz; onlar için git add gerekir.",
        [
          "echo 'İkinci satır' >> sayfa.txt",
          "echo 'Yeni' > yeni.txt",
          "git commit -am 'Satır ekle'",
          "git status",
        ],
        ILK,
      ),
      bolum(
        "Üç yer",
        "Bir değişiklik soldan sağa ilerler:",
        tablo(
          ["Yer", "Oraya koyan", "Örnek"],
          ["Çalışma klasörü", "Düzenleyicin", "Dosyayı değiştirdin"],
          ["Hazırlık alanı", "git add", "Sonraki commit'e seçtin"],
          ["Geçmiş", "git commit", "Kayıt oluştu"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Hazırladıktan sonra yine değiştirirsen",
        "git add dosyanın o andaki hâlini alır. Sonra yaptığın değişiklik ayrı durur; aynı dosya iki başlıkta birden görünür. Onu da istiyorsan yeniden git add yaz.",
        [
          "echo 'Bir' >> sayfa.txt",
          "git add sayfa.txt",
          "echo 'İki' >> sayfa.txt",
          "git status",
        ],
        ILK,
      ),
      metin(
        "İyi bir commit iletisi",
        "Ne yaptığını kısa ve emir kipinde yaz. “değişiklik”, “son hâli” gibi iletiler altı ay sonra hiçbir şey anlatmaz. Ekibin İngilizce yazıyorsa sen de öyle yaz.",
        [
          "İyi:  Giriş formuna parola uzunluğu denetimi ekle",
          "İyi:  Toplam hesabında KDV'yi iki kez ekleme hatasını düzelt",
          "Kötü: güncelleme",
          "Kötü: asdf",
        ],
      ),
    ],
    terimler: [
      [
        "hazırlık alanı",
        "staging area (index)",
        "Bir sonraki commit'e girecek değişikliklerin toplandığı yer.",
      ],
      [
        "hazırlamak",
        "stage",
        "Değişikliği git add ile hazırlık alanına koymak.",
      ],
      [
        "commit iletisi",
        "commit message",
        "Commit'te ne yapıldığını anlatan kısa yazı.",
      ],
    ],
    hatalar: [
      [
        "git add yapmadan commit denemek.",
        "Hazırlık alanı boşsa kaydedecek bir şey yoktur.",
        "Önce git add dosya-adı yaz.",
      ],
      [
        "Yeni dosyanın -am ile kaydedildiğini sanmak.",
        "-a yalnız izlenen dosyaları alır.",
        "Yeni dosyayı git add ile ekle.",
      ],
      [
        "Her şeyi git add . ile bakmadan eklemek.",
        "Parola dosyası ya da büyük bir video da girebilir.",
        "Commit'ten önce git status ile listeyi oku.",
      ],
    ],
    gercek: [
      "Hatayı düzeltirken gözüne çarpan yazım yanlışını da düzelttin. İki dosyayı ayrı ayrı hazırlayıp iki commit yaparsan hata düzeltmesi tek başına geri alınabilir.",
    ],
    kavram: [
      kv(
        "git add ne yapar?",
        "Değişikliği sonraki commit için seçer",
        {
          "Değişikliği geçmişe kaydeder": "Kaydeden komut git commit'tir.",
          "Dosyayı GitHub'a ekler": "Göndermek git push'un işidir.",
          "Yeni bir dosya oluşturur": "Dosya zaten olmalıdır.",
        },
        "add kutuya koyar, commit kutuyu kapatır.",
        "Kutu benzetmesini hatırla.",
      ),
      kv(
        "git commit -am hangi dosyayı kaydetmez?",
        "Hiç git add edilmemiş yeni dosyayı",
        {
          "Değişmiş eski dosyayı": "-a tam olarak bunları hazırlar.",
          "Silinmiş eski dosyayı": "-a silinmeyi de kaydeder.",
          "Hazırlanmış dosyayı": "Hazırlanan her şey commit'e girer.",
        },
        "-a yalnız Git'in izlediği dosyalara bakar.",
        "Git hangi dosyadan habersiz?",
      ),
      kv(
        "Hangisi daha iyi bir commit iletisidir?",
        "Boş sepette ödeme düğmesini gizle",
        {
          "son hâl": "Neyin son hâli olduğu anlaşılmaz.",
          "Birkaç dosyayı değiştirdim":
            "Hangi dosyanın değiştiği zaten kayıtlı; ne amaçla değiştiği yazmıyor.",
          "Pazartesi çalışması": "Tarih zaten kayıtlı.",
        },
        "İleti, commit uygulanınca ne olacağını söyler.",
        "Altı ay sonra okuyunca hangisi anlaşılır?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 3, 5);
        const m = int(r, 1, n - 1);
        return {
          s: "Bir sonraki commit'e kaç dosya girecek?",
          b: [
            "git init",
            ...Array.from(
              { length: n },
              (_, i) => `echo '${i + 1}' > d${i + 1}.txt`,
            ),
            ...Array.from({ length: m }, (_, i) => `git add d${i + 1}.txt`),
          ],
          a: "Hazır dosya",
          o: "hazir" as const,
          n: `Yalnız git add edilen ${m} dosya hazırdır.`,
          i: "git add satırlarını say.",
          t: [[n, "Dosyayı oluşturmak hazırlamak değildir."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Başta sayfa.txt commit edilmişti. Son commit'ten sonra kaç izlenmeyen dosya kalır?",
        once: ILK,
        b: [
          "echo 'Ek' >> sayfa.txt",
          "echo 'a' > a.txt",
          "echo 'b' > b.txt",
          "git commit -am 'Kaydet'",
        ],
        a: "İzlenmeyen dosya",
        o: "izlenmeyen",
        n: "-am yalnız sayfa.txt'yi kaydeder; a.txt ve b.txt izlenmeden kalır: 2.",
        i: "-a yeni dosyaları alır mı?",
        t: [
          [0, "-am yeni dosyaları almaz."],
          [3, "sayfa.txt izlenen bir dosyadır ve kaydedildi."],
        ],
      },
      {
        s: "Dosya hazırlandıktan sonra yine değişti. Hazırlanmamış değişikliği olan kaç dosya vardır?",
        once: ILK,
        b: [
          "echo 'Bir' >> sayfa.txt",
          "git add sayfa.txt",
          "echo 'İki' >> sayfa.txt",
        ],
        a: "Hazırlanmamış değişikliği olan dosya",
        o: "degisen",
        n: "git add yalnız “Bir” satırını aldı. “İki” satırı dışarıda: 1 dosya.",
        i: "git add dosyanın hangi andaki hâlini alır?",
        t: [[0, "git add'den sonraki değişiklik kendiliğinden hazırlanmaz."]],
      },
    ],
    bosluk: [
      {
        s: "sayfa.txt dosyasını sonraki commit için seç.",
        k: ["git ___ sayfa.txt"],
        a: [["add"]],
        once: ["git init", "echo 'x' > sayfa.txt"],
        n: "add, “ekle” demektir.",
        i: "“Ekle” sözcüğünün İngilizcesi.",
        t: [
          [0, ["commit"], "commit kaydeder; önce seçmen gerekir."],
          [0, ["stage"], "İşin adı budur ama yaygın komut add'dir."],
        ],
      },
      {
        s: "Hazırladığını iletisiyle birlikte kaydet.",
        k: ["git commit ___ 'Menüyü ekle'"],
        a: [["-m"]],
        once: ["git init", "echo 'x' > menu.txt", "git add menu.txt"],
        n: "-m, message (ileti) sözcüğünden gelir.",
        i: "“İleti” sözcüğünün İngilizcesinin ilk harfi.",
        t: [[0, ["m", "--m"], "Kısa seçenek tek çizgiyle yazılır: -m."]],
      },
      {
        s: "Klasördeki bütün değişiklikleri hazırla, sonra kaydet.",
        k: ["git add ___", "git ___ -m 'İlk sürüm'"],
        a: [[".", "-A", "--all"], ["commit"]],
        once: ["git init", "echo 'a' > a.txt", "echo 'b' > b.txt"],
        n: "Nokta “bu klasör ve altındakiler” demektir.",
        i: "“Bu klasör” anlamına gelen tek işaret.",
        t: [
          [
            0,
            ["*"],
            "* çoğu dosyayı alır ama gizli dosyaları atlar; nokta kullan.",
          ],
        ],
      },
    ],
    kaynaklar: [
      git("git-add", "git add"),
      git("git-commit", "git commit"),
      kitap(
        "Git-Basics-Recording-Changes-to-the-Repository",
        "Recording Changes to the Repository",
      ),
    ],
  }),
  ders("g01-gecmisi-oku", {
    neden:
      "“Bu satır ne zaman değişti?” ve “Kaydetmeden önce ne değiştirdim?” sorularını saniyeler içinde yanıtlarsın.",
    nerede: "Hata ararken, commit yapmadan önce, başkasının işini incelerken.",
    hedefler: [
      "git log çıktısını okur.",
      "git diff ile eklenen ve silinen satırı ayırır.",
    ],
    on: ["g01-hazirla-ve-kaydet"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Geçmiş",
        "En yeni commit en üsttedir. HEAD “şu an buradasın” demektir; main bulunduğun daldır. --oneline kısa liste verir.",
        ["git log", "git log --oneline"],
        [
          ...ILK,
          "echo 'Fiyat: 10' >> sayfa.txt",
          "git commit -am 'Fiyat ekle'",
        ],
      ),
      ornek(
        "Ne değişti?",
        "git diff henüz hazırlamadığın değişikliği satır satır gösterir. Başında − olan satır silinmiş, + olan satır eklenmiştir. Bir satırı değiştirmek bir silme ve bir ekleme olarak görünür.",
        [
          "echo 'Selam' > sayfa.txt",
          "echo 'Fiyat: 10' >> sayfa.txt",
          "git diff",
        ],
        ILK,
      ),
      ornek(
        "Hazırladığına bak",
        "git add'den sonra git diff boş görünür, çünkü hazırlanmamış değişiklik kalmamıştır. Commit'e girecek olanı --staged ile görürsün.",
        ["git add sayfa.txt", "git diff", "git diff --staged"],
        [...ILK, "echo 'Fiyat: 10' >> sayfa.txt"],
      ),
    ],
    ayrinti: [
      ornek(
        "Eski commit'i adlandırmak",
        "HEAD~1 bir önceki commit, HEAD~2 iki öncekidir. Kimliğin ilk yedi hanesi de yeter. İki commit yazarsan aralarındaki farkı görürsün.",
        ["git log --oneline -2", "git diff HEAD~1 HEAD"],
        [
          ...ILK,
          "echo 'İki' >> sayfa.txt",
          "git commit -am 'İkinci satır'",
          "echo 'Üç' >> sayfa.txt",
          "git commit -am 'Üçüncü satır'",
        ],
      ),
      bolum(
        "Uzun çıktı ekranı doldurursa",
        "Gerçek Git Bash'te uzun geçmiş sayfa sayfa açılır ve altta : işareti bekler. Boşluk tuşu ilerletir, q çıkarır.",
      ),
    ],
    terimler: [
      ["HEAD", "HEAD", "Şu an üzerinde bulunduğun commit'i gösteren işaret."],
      ["fark çıktısı", "diff", "İki hâl arasında eklenen ve silinen satırlar."],
      [
        "commit kimliği",
        "commit hash",
        "Commit'i tanıtan, içeriğinden hesaplanan uzun kod.",
      ],
    ],
    hatalar: [
      [
        "git diff boş diye değişikliğin kaybolduğunu sanmak.",
        "Değişiklik hazırlık alanındadır; düz git diff onu göstermez.",
        "git diff --staged yaz.",
      ],
      [
        "Geçmiş ekranından çıkamayıp pencereyi kapatmak.",
        "Uzun çıktı ayrı bir okuma ekranında açılır.",
        "q tuşuna bas.",
      ],
    ],
    gercek: [
      "Kod incelemesinde arkadaşın dosyanın tamamını değil, farkını okur. Küçük commit daha kolay incelenir.",
    ],
    kavram: [
      kv(
        "git diff çıktısında “-Merhaba” satırı ne demek?",
        "Merhaba satırı silindi",
        {
          "Merhaba satırı eklendi": "Eklenen satır + ile başlar.",
          "Satırın başına çizgi kondu": "Çizgi dosyada yoktur; işarettir.",
          "Merhaba satırı hatalı": "Git yazım denetlemez.",
        },
        "Eksi silineni, artı ekleneni gösterir.",
        "Eksi: çıkarma.",
      ),
      kv(
        "Bütün değişiklikleri git add ettin. Commit'e girecek farkı nasıl görürsün?",
        "git diff --staged",
        {
          "git diff":
            "Yalnız hazırlanmamış değişikliği gösterir; burada boştur.",
          "git log": "Geçmişteki commit'leri listeler.",
          "git status -m":
            "Böyle bir kullanım yok; status dosya adlarını verir.",
        },
        "--staged hazırlık alanını son commit ile karşılaştırır.",
        "stage: hazırlamak.",
      ),
      kv(
        "HEAD~1 neyi gösterir?",
        "Bulunduğun commit'ten bir öncekini",
        {
          "İlk commit'i": "İlk commit'e uzaklık commit sayısına bağlıdır.",
          "Bir sonraki commit'i": "Geçmiş yalnız geriye doğru sayılır.",
          "Birinci dalı": "Dallar adlarıyla anılır.",
        },
        "~ işaretinden sonraki sayı kaç adım geri gidileceğidir.",
        "HEAD şu an; ~1 kaç adım geri?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "git log --oneline kaç satır yazar?",
          once: ILK,
          b: [
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 2}' >> sayfa.txt`,
              `git commit -am '${i + 2}. satır'`,
            ]).flat(),
            "echo 'son' >> sayfa.txt",
            "git add sayfa.txt",
          ],
          a: "Satır sayısı",
          o: "commit" as const,
          n: `Başta 1 commit vardı, ${n} tane daha eklendi: ${n + 1}. Yalnız hazırlanan değişiklik geçmişte görünmez.`,
          i: "Her commit bir satırdır. Depoda başta 1 commit vardı.",
          t: [
            [n + 2, "Son değişiklik hazırlandı ama commit edilmedi."],
            [n, "Başta bir commit daha vardı."],
          ] as [number, string][],
        };
      },
      {
        s: "Başta sayfa.txt commit edilmişti. git diff --staged kaç dosyanın farkını gösterir?",
        once: ILK,
        b: [
          "echo 'Bir' >> sayfa.txt",
          "echo 'yeni' > yeni.txt",
          "echo 'ek' > ek.txt",
          "git add sayfa.txt yeni.txt",
        ],
        a: "Dosya sayısı",
        o: "hazir",
        n: "Hazırlanan iki dosya görünür: sayfa.txt ve yeni.txt.",
        i: "Hangi dosyalar hazırlandı?",
        t: [
          [3, "ek.txt hazırlanmadı."],
          [1, "Yeni dosya da hazırlandıysa farkta görünür."],
        ],
      },
      {
        s: "Başta sayfa.txt commit edilmişti. Düz git diff kaç dosyanın farkını gösterir?",
        once: ILK,
        b: ["echo 'Bir' >> sayfa.txt", "git add sayfa.txt", "echo 'x' > x.txt"],
        a: "Dosya sayısı",
        o: "degisen",
        n: "sayfa.txt hazırlandı, x.txt izlenmiyor. Düz git diff ikisini de göstermez: 0.",
        i: "Düz git diff neyi göstermez?",
        t: [
          [1, "Hazırlanan değişiklik --staged ile görünür."],
          [2, "İzlenmeyen dosya farkta görünmez."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Hazırlamadığın değişiklikleri satır satır göster.",
        k: ["git ___"],
        a: [["diff"]],
        once: [...ILK, "echo 'x' >> sayfa.txt"],
        n: "diff, difference (fark) sözcüğünün kısaltmasıdır.",
        i: "“Fark” sözcüğünün kısaltması.",
        t: [[0, ["status"], "status dosya adlarını verir, satırları değil."]],
      },
      {
        s: "Yalnız son iki commit'i kısa biçimde listele.",
        k: ["git log ___ -2"],
        a: [["--oneline"]],
        once: [
          ...ILK,
          "echo 'b' >> sayfa.txt",
          "git commit -am 'b'",
          "echo 'c' >> sayfa.txt",
          "git commit -am 'c'",
        ],
        n: "--oneline her commit'i tek satıra indirir.",
        i: "“Tek satır” sözcükleri bitişik.",
        t: [[0, ["-oneline"], "Uzun seçenekler iki çizgiyle başlar."]],
      },
      {
        s: "Bir önceki commit ile şimdiki arasındaki farkı göster.",
        k: ["git diff ___ HEAD"],
        a: [["HEAD~1", "HEAD~", "HEAD^"]],
        once: [...ILK, "echo 'b' >> sayfa.txt", "git commit -am 'b'"],
        n: "HEAD~1 bir önceki commit'tir; HEAD~ ve HEAD^ aynı yeri gösterir.",
        i: "Bir önceki commit'i gösterir.",
        t: [[0, ["HEAD-1"], "Geri gitme işareti eksi değil, ~ işaretidir."]],
      },
    ],
    kaynaklar: [
      git("git-log", "git log"),
      git("git-diff", "git diff"),
      kitap(
        "Git-Basics-Viewing-the-Commit-History",
        "Viewing the Commit History",
      ),
    ],
  }),
  ders("g01-yok-sayma", {
    neden:
      "Parolaların, program çıktılarının ve büyük geçici dosyaların depoya girmesini baştan önlersin.",
    nerede:
      "node_modules, bin, obj gibi üretilen klasörler; .env gibi gizli ayarlar.",
    hedefler: [
      ".gitignore dosyasına ad, uzantı ve klasör kuralı yazar.",
      "Önceden kaydedilmiş dosyayı izlemeden çıkarır.",
    ],
    on: ["g01-hazirla-ve-kaydet"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Kural yaz",
        ".gitignore, deponun ana klasöründe duran bir metin dosyasıdır. Her satır bir kuraldır. Kurala uyan dosyalar git status'ta görünmez ve git add . onları almaz.",
        [
          "git status",
          "echo '.env' > .gitignore",
          "echo '*.log' >> .gitignore",
          "echo 'cikti/' >> .gitignore",
          "git status",
        ],
        [
          ...ILK,
          "echo 'PAROLA=1234' > .env",
          "echo 'hata' > bugun.log",
          "echo 'program' > cikti/uygulama.exe",
        ],
      ),
      bolum(
        "Kural biçimleri",
        "Sık kullanılan beş biçim:",
        tablo(
          ["Kural", "Neyi dışarıda tutar"],
          [".env", "Her klasördeki .env dosyası"],
          ["*.log", "Adı .log ile biten bütün dosyalar"],
          ["cikti/", "cikti klasörü ve içindeki her şey"],
          ["/not.txt", "Yalnız ana klasördeki not.txt"],
          ["!onemli.log", "Yukarıdaki kuraldan onemli.log'u ayırır"],
        ),
      ),
      ornek(
        ".gitignore'u kaydet",
        "Kural dosyasının kendisi depoya girer; böylece ekipteki herkes aynı kuralları kullanır.",
        [
          "git add .",
          "git status",
          "git commit -m 'Yok sayma kurallarını ekle'",
        ],
        [...ILK, "echo 'PAROLA=1234' > .env", "echo '.env' > .gitignore"],
      ),
    ],
    ayrinti: [
      ornek(
        "Dosya zaten kaydedildiyse",
        "Kural, izlenen dosyayı etkilemez. git rm --cached dosyayı izlemeden çıkarır ama diskinde bırakır. Eski commit'lerde hâlâ durur; parolaysa artık değiştirilmesi gerekir.",
        [
          "echo 'ayar.txt' > .gitignore",
          "echo 'yeni' >> ayar.txt",
          "git status",
          "git rm --cached ayar.txt",
          "git commit -am 'ayar.txt izlenmesin'",
          "ls",
        ],
        [
          "git init",
          "echo 'gizli' > ayar.txt",
          "git add .",
          "git commit -m 'Başla'",
        ],
      ),
      bolum(
        "Hazır şablonlar",
        "GitHub'da depo açarken diline uygun bir .gitignore şablonu seçebilirsin: C++, Node, VisualStudio gibi. Boş dosyadan başlamak zorunda değilsin.",
      ),
    ],
    terimler: [
      [
        "yok sayma dosyası",
        ".gitignore",
        "Git'in görmezden geleceği dosyaların kurallarını tutan metin dosyası.",
      ],
      [
        "joker işareti",
        "wildcard",
        "* gibi, yerine başka karakterlerin gelebildiği işaret.",
      ],
    ],
    hatalar: [
      [
        "Kuralı yazınca eski kayıtların temizlendiğini sanmak.",
        ".gitignore yalnız izlenmeyen dosyalara etki eder.",
        "git rm --cached ile izlemeden çıkar; sızan parolayı değiştir.",
      ],
      [
        "Windows'ta dosyayı .gitignore.txt diye kaydetmek.",
        "Git yalnız .gitignore adına bakar.",
        "Uzantıları göster ve .txt kısmını sil.",
      ],
    ],
    gercek: [
      "Herkese açık depolara yanlışlıkla konan anahtarlar otomatik programlarca dakikalar içinde bulunabiliyor. .gitignore ilk commit'ten önce yazılır.",
    ],
    kavram: [
      kv(
        "*.log kuralı hangisini dışarıda tutar?",
        "hata.log",
        {
          "log.txt": "Dosya .log ile bitmiyor.",
          "logo.png": "Dosya .log ile bitmiyor.",
          "log/liste.txt": "Bu bir klasör adı; onun kuralı log/ olurdu.",
        },
        "* yerine her ad gelebilir; son kısım .log olmalıdır.",
        "Adın sonuna bak.",
      ),
      kv(
        "ayar.txt daha önce commit edildi, sonra .gitignore'a yazıldı. Ne olur?",
        "Git dosyayı izlemeye devam eder",
        {
          "Dosya diskten silinir": ".gitignore dosya silmez.",
          "Eski commit'lerden çıkar": "Geçmiş kendiliğinden değişmez.",
          "Artık izlenmez": "Bunun için git rm --cached gerekir.",
        },
        "Kural yalnız izlenmeyen dosyalara uygulanır.",
        "Git bu dosyayı zaten tanıyor mu?",
      ),
      kv(
        "Hangisi depoya girmelidir?",
        ".gitignore",
        {
          ".env": "Parola ve anahtar içerir.",
          "node_modules/": "Paket listesinden yeniden kurulur.",
          "uygulama.exe": "Kaynak koddan yeniden üretilir.",
        },
        "Kurallar ekipçe paylaşılır; gizli ve üretilen dosyalar paylaşılmaz.",
        "Hangisi elle yazılmış ve gizli değil?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "git status kaç izlenmeyen dosya gösterir? (.gitignore da sayılır)",
          b: [
            "git init",
            ...Array.from(
              { length: n },
              (_, i) => `echo 'x' > kayit${i + 1}.log`,
            ),
            "echo 'x' > ana.cpp",
            "echo '*.log' > .gitignore",
          ],
          a: "İzlenmeyen dosya",
          o: "izlenmeyen" as const,
          n: "log dosyaları yok sayılır. Kalanlar: .gitignore ve ana.cpp, yani 2.",
          i: "Kurala uymayan dosyaları say; kural dosyasının kendisi de bir dosyadır.",
          t: [
            [1, ".gitignore dosyası da izlenmeyen bir dosyadır."],
            [n + 2, ".log dosyaları kurala uyar, görünmez."],
          ] as [number, string][],
        };
      },
      {
        s: "git add . sonrasında kaç dosya hazırlanmış olur?",
        b: [
          "git init",
          "echo 'P=1' > .env",
          "echo 'a' > a.txt",
          "echo 'b' > b.txt",
          "echo '.env' > .gitignore",
          "git add .",
        ],
        a: "Hazır dosya",
        o: "hazir",
        n: ".env dışarıda kalır; .gitignore, a.txt ve b.txt hazırlanır: 3.",
        i: ".env hariç bütün dosyaları say.",
        t: [
          [4, ".env kurala uyar, eklenmez."],
          [2, ".gitignore da eklenir."],
        ],
      },
      (r) => {
        const k = pick(r, ["cikti", "yapi", "gecici"]);
        return {
          s: "git status bu depoda kaç izlenmeyen dosya bulur? (.gitignore da sayılır)",
          b: [
            "git init",
            `echo '1' > ${k}/a.txt`,
            `echo '2' > ${k}/b.txt`,
            "echo '3' > c.txt",
            `echo '${k}/' > .gitignore`,
          ],
          a: "İzlenmeyen dosya",
          o: "izlenmeyen" as const,
          n: `${k}/ klasörünün içi yok sayılır; .gitignore ve c.txt kalır: 2.`,
          i: "Sonu / ile biten kural klasörün tamamını dışarıda tutar.",
          t: [[4, "Klasör kuralı içindeki dosyaları da kapsar."]] as [
            number,
            string,
          ][],
        };
      },
    ],
    bosluk: [
      {
        s: ".tmp ile biten bütün dosyaları yok say.",
        k: ["echo '___' > .gitignore"],
        a: [["*.tmp"]],
        once: [...ILK, "echo 'x' > a.tmp"],
        n: "* herhangi bir ad demektir.",
        i: "“Her ad” işareti, sonra uzantı.",
        t: [
          [
            0,
            [".tmp"],
            "Bu kural yalnız adı tam olarak .tmp olan dosyaya uyar.",
          ],
        ],
      },
      {
        s: "ayar.txt dosyasını izlemeden çıkar ama diskte bırak.",
        k: ["git rm ___ ayar.txt"],
        a: [["--cached"]],
        once: [
          "git init",
          "echo 'x' > ayar.txt",
          "git add .",
          "git commit -m 'Başla'",
        ],
        n: "--cached yalnız Git'in kaydından çıkarır; onsuz git rm dosyayı da siler.",
        i: "Hazırlık alanının eski adlarından biri: cache.",
        t: [[0, ["--staged"], "git rm için seçeneğin adı --cached'dir."]],
      },
      {
        s: "Yok sayma kurallarını doğru dosyaya yaz.",
        k: ["echo 'cikti/' > ___"],
        a: [[".gitignore"]],
        once: [...ILK, "echo 'x' > cikti/a.txt"],
        n: "Adı noktayla başlar ve uzantısı yoktur.",
        i: "Nokta, git ve “yok say”.",
        t: [
          [
            0,
            ["gitignore", ".gitignore.txt"],
            "Ad tam olarak .gitignore olmalı.",
          ],
        ],
      },
    ],
    kaynaklar: [
      git("gitignore", "gitignore"),
      git("git-rm", "git rm"),
      github("get-started/git-basics/ignoring-files", "Ignoring files"),
    ],
  }),
  ders("g01-iyi-commit", {
    neden:
      "Altı ay sonra geçmişe baktığında neyi neden yaptığını anlarsın; hatalı değişikliği tek başına geri alabilirsin.",
    nerede: "Her projede, her commit'te.",
    hedefler: [
      "Bir işi küçük ve anlamlı commit'lere böler.",
      "Ne yapıldığını söyleyen bir ileti yazar.",
    ],
    on: ["g01-hazirla-ve-kaydet"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "İyi ileti ne söyler?",
        "Bir commit iletisi “Bu commit eklenince proje…” cümlesini tamamlar gibi yazılır. Ne zaman ve kimin yaptığını Git zaten kaydeder; onları yazma.",
        tablo(
          ["Zayıf ileti", "İyi ileti", "Neden"],
          ["güncelleme", "Giriş formuna parola alanı ekle", "Ne değişti belli"],
          ["son hali 2", "Boş sepette toplamı 0 göster", "Sonuç belli"],
          ["hata düzeltildi", "Virgüllü fiyatı doğru oku", "Hangi hata belli"],
        ),
      ),
      ornek(
        "İki iş, iki commit",
        "Aynı anda iki dosyada iki ayrı iş yaptın. Dosyaları ayrı ayrı seçersen geçmişte iki açık adım olur; birini geri almak ötekini bozmaz.",
        [
          "git add stil.css",
          "git commit -m 'Başlığı mavi yap'",
          "git add sayfa.txt",
          "git commit -m 'İletişim satırı ekle'",
          "git log --oneline",
        ],
        [...ILK, "echo 'mavi' > stil.css", "echo 'İletişim' >> sayfa.txt"],
      ),
      ornek(
        "Uzun açıklama gerekiyorsa",
        "İkinci -m, gövde paragrafını ekler. İlk satır kısa başlık, gövde ise nedenidir.",
        [
          "git commit -m 'Fiyatı kuruşla sakla' -m 'Ondalıklı sayı toplamada kuruş kaybettiriyordu.'",
          "git log -1",
        ],
        [...ILK, "echo '1250' > fiyat.txt", "git add fiyat.txt"],
      ),
    ],
    ayrinti: [
      bolum("Ne kadar küçük?", [
        "Ölçü satır sayısı değil, konudur: iletide “ve” yazman gerekiyorsa büyük olasılıkla iki commit yapmalısın.",
        "Her commit'ten sonra proje çalışır durumda olmalı. Yarım kalan işi commit etmek yerine tamamla ya da ayrı dalda tut.",
      ]),
      ornek(
        "Commit'ten önce son bakış",
        "Neyi kaydettiğini görmeden kaydetme. --staged, commit'e girecek satırları gösterir.",
        [
          "git add sayfa.txt",
          "git diff --staged",
          "git commit -m 'Adres ekle'",
        ],
        [...ILK, "echo 'Adres' >> sayfa.txt"],
      ),
    ],
    terimler: [
      [
        "commit başlığı",
        "commit subject",
        "İletinin ilk satırı; git log --oneline yalnız bunu gösterir.",
      ],
      [
        "commit gövdesi",
        "commit body",
        "Başlıktan sonraki açıklama; değişikliğin nedenini anlatır.",
      ],
    ],
    hatalar: [
      [
        "Bütün günün işini tek commit'te toplamak.",
        "Bir parçayı geri almak istediğinde hepsi birden geri gider.",
        "Bir konu bitince commit yap.",
      ],
      [
        "İletiye “düzeltme” yazıp geçmek.",
        "Listede on tane “düzeltme” varsa hiçbiri bir şey anlatmaz.",
        "Neyi düzelttiğini yaz.",
      ],
    ],
    gercek: [
      "Takımlar iletiler için ortak bir biçim seçer; örneğin başlığı 50 karakter dolayında tutar ve emir kipiyle yazar: “ekle”, “düzelt”, “sil”.",
    ],
    kavram: [
      kv(
        "Hangi ileti en çok bilgi verir?",
        "Boş ad girilince uyarı göster",
        {
          değişiklikler: "Ne değiştiği belli değil.",
          "26 Aralık çalışması": "Tarihi Git zaten tutar.",
          "son hali": "Bir sonraki değişiklikte anlamını yitirir.",
        },
        "İleti, değişikliğin ne yaptığını söylemeli.",
        "Hangisini okuyunca ekranda ne değiştiğini bilirsin?",
      ),
      kv(
        "Hem rengi değiştirdin hem bir hatayı düzelttin. En iyisi nedir?",
        "İki ayrı commit",
        {
          "Tek commit, iki ileti": "Bir commit'in bir iletisi vardır.",
          "Yalnız hatayı kaydedip rengi silmek":
            "Çalışmanı silmen gerekmez; sonra kaydedersin.",
          "Commit yapmadan göndermek": "Kaydedilmeyen değişiklik gönderilmez.",
        },
        "Ayrı konular ayrı kaydedilirse ayrı geri alınabilir.",
        "Birini geri almak istesen ne olur?",
      ),
      kv(
        "Commit iletisinde neyi yazmaya gerek yoktur?",
        "Tarihi ve kendi adını",
        {
          "Ne değiştiğini": "İletinin asıl işi budur.",
          Nedenini: "Koddan anlaşılmayan bilgi budur.",
          "Etkilenen bölümü": "Okuyanın aradığı yeri gösterir.",
        },
        "Yazar ve tarih commit'in içinde zaten vardır.",
        "git log hangilerini kendisi yazıyor?",
      ),
    ],
    olcu: [
      {
        s: "Geçmişte toplam kaç commit olur?",
        once: [...ILK, "echo 'mavi' > stil.css", "echo 'x' >> sayfa.txt"],
        b: [
          "git add stil.css",
          "git commit -m 'Stil ekle'",
          "git add sayfa.txt",
          "git commit -m 'Satır ekle'",
        ],
        a: "Commit",
        o: "commit",
        n: "Başta 1 vardı, iki yeni kayıt eklendi: 3.",
        i: "“İlk sayfa” commit'ini unutma.",
        t: [[2, "Baştaki commit'i saymadın."]],
      },
      {
        s: "Bu komutlardan sonra kaç dosya değişmiş ama kaydedilmemiş görünür?",
        once: [
          ...ILK,
          "echo 'b' > iki.txt",
          "git add .",
          "git commit -m 'İki'",
        ],
        b: [
          "echo 'x' >> sayfa.txt",
          "echo 'y' >> iki.txt",
          "git add iki.txt",
          "git commit -m 'İkinci dosyaya satır ekle'",
        ],
        a: "Değişmiş dosya",
        o: "degisen",
        n: "Yalnız iki.txt kaydedildi; sayfa.txt bekliyor: 1.",
        i: "Hangi dosya seçilmedi?",
        t: [[0, "sayfa.txt için git add yazılmadı."]],
      },
      {
        s: "Unuttuğun dosyayı son commit'e eklemek için amend kullandın. Geçmişte toplam kaç commit olur?",
        once: [...ILK],
        b: [
          "echo 'mavi' > stil.css",
          "git add stil.css",
          "git commit -m 'Stil ekle'",
          "echo '/* renk */' >> stil.css",
          "git add stil.css",
          "git commit --amend -m 'Stil dosyasını ekle'",
        ],
        a: "Commit",
        o: "commit",
        n: "amend yeni bir commit eklemez, sonuncunun yerine geçer: İlk sayfa ve Stil dosyasını ekle, 2.",
        i: "Son komut geçmişi uzatıyor mu, son kaydı mı değiştiriyor?",
        t: [[3, "amend sonuncu commit'in yerine geçer; onu ayrı sayma."]],
      },
    ],
    bosluk: [
      {
        s: "İletiye açıklama gövdesi ekle.",
        k: ["git commit -m 'Fiyatı düzelt' ___ 'Virgül yanlış okunuyordu.'"],
        a: [["-m"]],
        once: [...ILK, "echo '5' > f.txt", "git add f.txt"],
        n: "İkinci -m ayrı bir paragraf açar.",
        i: "Başlık için kullandığın seçeneğin aynısı.",
        t: [[0, ["-b"], "Gövde için ayrı bir seçenek yoktur."]],
      },
      {
        s: "Yalnız stil dosyasını seç.",
        k: ["git add ___", "git commit -m 'Başlığı büyüt'"],
        a: [["stil.css", "./stil.css"]],
        once: [...ILK, "echo 'b' > stil.css", "echo 'x' >> sayfa.txt"],
        n: "Dosya adını yazmak, commit'i tek konuda tutar.",
        i: "Değişen dosyalar: stil.css ve sayfa.txt.",
        t: [[0, ["."], "Nokta iki dosyayı da seçer; konular karışır."]],
      },
      {
        s: "Commit'e girecek satırlara bak.",
        k: ["git diff ___"],
        a: [["--staged", "--cached"]],
        once: [...ILK, "echo 'x' >> sayfa.txt", "git add sayfa.txt"],
        n: "--staged ile --cached aynı işi yapar.",
        i: "“Hazırlanmış” sözcüğünün İngilizcesi.",
        t: [[0, ["--all"], "git diff'te bu seçenek yoktur."]],
      },
    ],
    kaynaklar: [
      git("git-commit", "git commit, iletinin biçimi"),
      kitap(
        "Distributed-Git-Contributing-to-a-Project",
        "Contributing to a Project",
      ),
    ],
  }),
  ders("g01-farki-oku", {
    neden:
      "Neyi değiştirdiğini satır satır görürsün; istemediğin bir satır commit'e girmeden yakalarsın.",
    nerede: "Commit'ten önce, kod incelemede ve hata ararken.",
    hedefler: [
      "Fark çıktısındaki artı ve eksi satırları okur.",
      "Hangi iki hâlin karşılaştırıldığını söyler.",
    ],
    on: ["g01-gecmisi-oku"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Artı ve eksi",
        "Eksi satır eski hâlde vardı, artı satır yeni hâlde var. Değiştirilen satır, bir eksi ve bir artı olarak görünür; Git ayrı bir “değişti” işareti kullanmaz.",
        ["git diff"],
        [...ILK, "echo 'Merhaba dünya' > sayfa.txt"],
      ),
      bolum(
        "Hangi iki hâl?",
        "Aynı komut, yazdığın eke göre başka iki hâli karşılaştırır.",
        tablo(
          ["Komut", "Eski hâl", "Yeni hâl"],
          ["git diff", "Hazırlık alanı", "Çalışma klasörü"],
          ["git diff --staged", "Son commit", "Hazırlık alanı"],
          ["git diff HEAD~1 HEAD", "Bir önceki commit", "Son commit"],
        ),
      ),
      ornek(
        "Bir commit ne getirdi?",
        "git show, commit'in bilgisini ve bir öncekine göre farkını birlikte yazar.",
        ["git show"],
        [...ILK, "echo 'İki' >> sayfa.txt", "git commit -am 'İkinci satır'"],
      ),
    ],
    ayrinti: [
      bolum("@@ satırı", [
        "“@@ -1,2 +1,3 @@” yer bilgisidir: eski dosyada 1. satırdan başlayan 2 satır, yeni dosyada 1. satırdan başlayan 3 satır gösteriliyor demektir.",
        "Başında işaret olmayan satırlar değişmemiştir; yalnız yeri tanıman için gösterilir.",
      ]),
      ornek(
        "Neden boş çıktı?",
        "Değişikliği hazırladıktan sonra düz git diff boş görünür, çünkü klasörle hazırlık alanı artık aynıdır. Aradığın fark --staged ile görünür.",
        ["git add sayfa.txt", "git diff", "git diff --staged"],
        [...ILK, "echo 'İki' >> sayfa.txt"],
      ),
    ],
    terimler: [
      ["fark", "diff", "İki hâl arasında silinen ve eklenen satırlar."],
      [
        "parça",
        "hunk",
        "Farkın @@ ile başlayan, birbirine yakın satırlardan oluşan bölümü.",
      ],
    ],
    hatalar: [
      [
        "Eksi satırı hata sanmak.",
        "Eksi yalnız “eski hâlde vardı” demektir.",
        "Eksiyi eski, artıyı yeni diye oku.",
      ],
      [
        "git diff boş diye değişiklik yok sanmak.",
        "Değişiklik hazırlanmış olabilir.",
        "git status ile bak, gerekirse --staged ekle.",
      ],
    ],
    gercek: [
      "Kod incelemede okunan ekran da bir farktır: GitHub aynı artı ve eksileri yeşil ve kırmızıyla gösterir.",
    ],
    kavram: [
      kv(
        "Bir satırın yalnız bir harfini değiştirdin. git diff ne gösterir?",
        "Bir eksi ve bir artı satır",
        {
          "Yalnız bir artı satır": "Eski satır da silinmiş sayılır.",
          "Yalnız değişen harfi": "git diff satır satır çalışır.",
          "Hiçbir şey": "Bir harf de değişikliktir.",
        },
        "Eski satır silinir, yenisi eklenir.",
        "Git'in ölçü birimi harf mi, satır mı?",
      ),
      kv(
        "Son commit'in getirdiklerini en kısa yoldan nasıl görürsün?",
        "git show",
        {
          "git status": "Kaydedilmemiş durumu gösterir.",
          "git diff": "Kaydedilmemiş farkı gösterir.",
          "git add": "Hiçbir şey göstermez, seçer.",
        },
        "git show, yazmazsan son commit'i gösterir.",
        "“Göster” sözcüğünün İngilizcesi.",
      ),
      kv(
        "git diff --staged neyi neyle karşılaştırır?",
        "Son commit ile hazırlık alanını",
        {
          "İki dalı": "Onun için iki dal adı yazılır.",
          "Klasör ile hazırlık alanını": "Bu, düz git diff'tir.",
          "Yerel ile uzak depoyu": "Uzak dal adı yazmak gerekir.",
        },
        "Yani sıradaki commit'e girecek satırları gösterir.",
        "Commit yaparsan ne kaydedilir?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda kaç dosya, düz git diff çıktısında görünür?",
        once: [
          ...ILK,
          "echo 'b' > iki.txt",
          "git add .",
          "git commit -m 'İki'",
        ],
        b: [
          "echo 'x' >> sayfa.txt",
          "echo 'y' >> iki.txt",
          "git add sayfa.txt",
        ],
        a: "Farkı görünen dosya",
        o: "degisen",
        n: "sayfa.txt hazırlandı, düz farkta görünmez; iki.txt görünür: 1.",
        i: "Düz git diff, hazırlanmamış değişikliği gösterir.",
        t: [[2, "sayfa.txt hazırlandı; o --staged ile görünür."]],
      },
      {
        s: "git diff --staged çıktısında kaç dosya görünür?",
        once: [
          ...ILK,
          "echo 'b' > iki.txt",
          "git add .",
          "git commit -m 'İki'",
        ],
        b: [
          "echo 'x' >> sayfa.txt",
          "rm iki.txt",
          "echo 'u' > uc.txt",
          "git add .",
        ],
        a: "Hazırlanan dosya",
        o: "hazir",
        n: "Değişen, silinen ve yeni dosya: 3.",
        i: "Silmek de bir değişikliktir.",
        t: [[2, "Silinen iki.txt de farkta görünür."]],
      },
      {
        s: "Dosyayı hazırladıktan sonra bir satır daha yazdın. Düz git diff çıktısında kaç dosya görünür?",
        once: [...ILK],
        b: [
          "echo 'ikinci' >> sayfa.txt",
          "git add sayfa.txt",
          "echo 'üçüncü' >> sayfa.txt",
        ],
        a: "Farkı görünen dosya",
        o: "degisen",
        n: "Hazırlık alanında ikinci satır var, üçüncü yalnız çalışma klasöründe. Aynı dosya iki farkta da görünür: 1.",
        i: "git diff çalışma klasörünü hangi alanla karşılaştırır?",
        t: [
          [
            0,
            "git add yalnız o andaki içeriği hazırlar; sonradan yazılan satır hazırlanmadı.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "Son commit'in ne getirdiğini göster.",
        k: ["git ___"],
        a: [["show", "show HEAD"]],
        once: [...ILK, "echo 'İki' >> sayfa.txt", "git commit -am 'İki'"],
        n: "show, commit bilgisini ve farkı birlikte yazar.",
        i: "“Göster” sözcüğünün İngilizcesi.",
        t: [[0, ["log"], "log geçmişi listeler, satırları göstermez."]],
      },
      {
        s: "Bir önceki commit ile son commit arasındaki farkı göster.",
        k: ["git diff ___ HEAD"],
        a: [["HEAD~1", "HEAD~", "HEAD^"]],
        once: [...ILK, "echo 'İki' >> sayfa.txt", "git commit -am 'İki'"],
        n: "Önce eski, sonra yeni hâl yazılır.",
        i: "HEAD konumundan bir önceki commit.",
        t: [[0, ["HEAD"], "Aynı commit'i kendisiyle karşılaştırırsın."]],
      },
      {
        s: "Hazırlanmamış değişikliği göster.",
        k: ["echo 'x' >> sayfa.txt", "git ___"],
        a: [["diff", "diff sayfa.txt"]],
        once: ILK,
        n: "Seçeneksiz git diff hazırlık alanı ile klasörü karşılaştırır.",
        i: "“Difference” sözcüğünün kısaltması.",
        t: [[0, ["diff --staged"], "Değişiklik hazırlanmadı; çıktı boş olur."]],
      },
    ],
    kaynaklar: [git("git-diff", "git diff"), git("git-show", "git show")],
  }),
);
