/** G03 Dallar: dal açma, birleştirme ve çakışma çözme. */
import type { Adim } from "../../gitdepo/depo.ts";
import {
  bolum,
  ders,
  dersler,
  git,
  ILK,
  int,
  kitap,
  kv,
  ornek,
  tablo,
} from "./ortak.ts";

const AYRI: Adim[] = [
  ...ILK,
  "git switch -c menu",
  "echo 'Menü' > menu.txt",
  "git add menu.txt",
  "git commit -m 'Menüyü ekle'",
];
const CAKISAN: Adim[] = [
  "git init",
  "echo 'Renk: beyaz' > stil.txt",
  "git add stil.txt",
  "git commit -m 'Stil'",
  "git switch -c mavi",
  "echo 'Renk: mavi' > stil.txt",
  "git commit -am 'Mavi yap'",
  "git switch main",
  "echo 'Renk: yeşil' > stil.txt",
  "git commit -am 'Yeşil yap'",
];

export const LESSONS = dersler(
  ders("g03-dal-acma", {
    neden:
      "Çalışan sürümü bozmadan yeni bir şey denersin. Deneme tutarsa birleştirir, tutmazsa dalı silersin.",
    nerede:
      "Yeni özellik, hata düzeltmesi, deneme; ekiplerde neredeyse her iş.",
    hedefler: [
      "Dal açar, dallar arasında geçer.",
      "Dalın bir commit'i gösteren ad olduğunu açıklar.",
    ],
    on: ["g01-gecmisi-oku"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Dal aç ve geç",
        "git switch -c yeni bir dal açar ve ona geçer. Yıldız işareti bulunduğun dalı gösterir. Yeni commit yalnız bulunduğun dala eklenir.",
        [
          "git switch -c menu",
          "echo 'Menü' > menu.txt",
          "git add menu.txt",
          "git commit -m 'Menüyü ekle'",
          "git branch",
          "git log --oneline",
        ],
        ILK,
      ),
      ornek(
        "Dalı değiştirince dosyalar da değişir",
        "main dalında menu.txt yoktur, çünkü o commit yalnız menu dalındadır. Dosya kaybolmadı; dala dönünce geri gelir.",
        ["ls", "git switch main", "ls", "git switch menu", "ls"],
        AYRI,
      ),
      bolum("Dal aslında nedir?", [
        "Dal, bir commit'i gösteren hareketli bir etikettir. Commit yaptıkça bulunduğun dalın etiketi yeni commit'e kayar. Dosyalar kopyalanmaz; bu yüzden dal açmak çok hızlıdır.",
      ]),
    ],
    ayrinti: [
      bolum(
        "İyi dal adı",
        "Kısa ve işi anlatan bir ad seç; boşluk kullanma. Birçok ekip işin türünü öne yazar.",
        tablo(
          ["Ad", "Ne anlatır"],
          ["ozellik/arama-kutusu", "Yeni bir özellik"],
          ["duzeltme/giris-hatasi", "Bir hata düzeltmesi"],
          ["deneme", "Kısa ömürlü bir deneme"],
        ),
      ),
      ornek(
        "Kaydedilmemiş değişiklik varken geçiş",
        "Değişikliğin öteki dalda ezilecekse Git geçişe izin vermez. Önce commit et ya da değişikliği geri al.",
        ["echo 'Ana sayfa' > sayfa.txt", "git switch main"],
        [
          ...ILK,
          "git switch -c yeni",
          "echo 'Yeni sayfa' > sayfa.txt",
          "git commit -am 'Sayfayı değiştir'",
        ],
      ),
    ],
    terimler: [
      [
        "dal",
        "branch",
        "Bir commit'i gösteren ve yeni commit'le ilerleyen ad.",
      ],
      ["dal değiştirmek", "switch", "Başka bir dalın commit'ine geçmek."],
      [
        "ana dal",
        "main",
        "Projenin çalışan sürümünün durduğu, alışılmış ilk dal.",
      ],
    ],
    hatalar: [
      [
        "Dal açıp ona geçmeyi unutmak.",
        "git branch yalnız açar; commit'ler eski dala gider.",
        "Açıp geçmek için git switch -c kullan.",
      ],
      [
        "Dal değiştirince dosyanın silindiğini sanmak.",
        "Dosya o dalda kayıtlı olmadığı için görünmez.",
        "Dosyanın bulunduğu dala dön.",
      ],
    ],
    gercek: [
      "Çoğu ekip main dalına doğrudan yazmaz: her iş kendi dalında yapılır, incelenir, sonra birleştirilir.",
    ],
    kavram: [
      kv(
        "git switch -c arama ne yapar?",
        "arama dalını açar ve ona geçer",
        {
          "arama dalını siler": "Silmek git branch -d ile yapılır.",
          "arama adlı dosyayı açar":
            "switch dallarla çalışır, dosyalarla değil.",
          "Yalnız açar, geçmez": "Yalnız açan komut git branch arama'dır.",
        },
        "-c, create (oluştur) sözcüğünden gelir.",
        "switch: değiştir; -c: create.",
      ),
      kv(
        "menu dalında commit yaptın, main'e geçtin; menu.txt görünmüyor. Neden?",
        "O commit yalnız menu dalında",
        {
          "Dosya silindi": "Dala dönünce dosya geri gelir.",
          "Git bozuldu": "Bu beklenen davranıştır.",
          "push yapmadın": "Dallar yerelde de ayrıdır, push gerekmez.",
        },
        "Dal değiştirince klasör o dalın commit'ine uydurulur.",
        "Dosya hangi dalın commit'inde?",
      ),
      kv(
        "Dal açmak neden çok hızlıdır?",
        "Yalnız bir commit'i gösteren yeni bir ad oluşur",
        {
          "Dosyalar arka planda kopyalanır": "Hiçbir dosya kopyalanmaz.",
          "Dallar internette tutulur": "Dal kendi deponda oluşur.",
          "Yalnız küçük projelerde hızlıdır": "Proje boyutu fark etmez.",
        },
        "Dal bir etikettir; yük taşımaz.",
        "Dalın tanımını hatırla.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Sonunda main dalındasın. git log --oneline kaç commit gösterir?",
          b: [
            ...ILK,
            "git switch -c deneme",
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'Deneme ${i + 1}'`,
            ]).flat(),
            "git switch main",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `${n} commit deneme dalına gitti. main'de yalnız ilk commit var: 1.`,
          i: "Commit'ler yapılırken hangi daldaydın?",
          t: [[n + 1, "Deneme dalındaki commit'ler main'de değildir."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Dal açıldı ama ona geçilmedi. Bulunduğun dalın geçmişinde kaç commit vardır?",
        b: [
          ...ILK,
          "git branch yeni",
          "echo 'x' >> sayfa.txt",
          "git commit -am 'Değiştir'",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "git branch yalnız açar. main'de kaldın; commit main'e eklendi: 2.",
        i: "git branch seni yeni dala götürür mü?",
        t: [[1, "Hâlâ main'desin; commit oraya eklendi."]],
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Sonunda depoda kaç dal vardır?",
          b: [
            ...ILK,
            ...Array.from({ length: n }, (_, i) => `git branch is${i + 1}`),
            "git branch -d is1",
          ],
          a: "Dal sayısı",
          o: "dal" as const,
          n: `main ile ${n} dal vardı, biri silindi: ${n}.`,
          i: "main'i de say, silineni düş.",
          t: [
            [n + 1, "is1 dalı silindi."],
            [n - 1, "main de bir daldır."],
          ] as [number, string][],
        };
      },
    ],
    bosluk: [
      {
        s: "arama adlı dalı aç ve ona geç.",
        k: ["git switch ___ arama"],
        a: [["-c", "--create"]],
        once: ILK,
        n: "-c, create sözcüğünden gelir.",
        i: "“Oluştur” sözcüğünün İngilizcesinin ilk harfi.",
        t: [
          [0, ["-b"], "-b eski git checkout komutunun seçeneğidir."],
          [0, ["-n"], "Yeni dal için -c kullanılır."],
        ],
      },
      {
        s: "main dalına dön.",
        k: ["git ___ main"],
        a: [["switch", "checkout"]],
        once: AYRI,
        n: "switch dal değiştirir. Eski kaynaklarda aynı iş git checkout ile anlatılır.",
        i: "“Değiştir” sözcüğünün İngilizcesi.",
        t: [
          [0, ["branch"], "branch dal açar ya da listeler, geçiş yapmaz."],
          [0, ["merge"], "merge birleştirir."],
        ],
      },
      {
        s: "Depodaki dalları listele.",
        k: ["git ___"],
        a: [["branch"]],
        once: AYRI,
        n: "Yanında ad olmayan git branch dalları listeler.",
        i: "“Dal” sözcüğünün İngilizcesi.",
        t: [[0, ["branches"], "Komut tekil yazılır: branch."]],
      },
    ],
    kaynaklar: [
      git("git-branch", "git branch"),
      git("git-switch", "git switch"),
      kitap("Git-Branching-Branches-in-a-Nutshell", "Branches in a Nutshell"),
    ],
  }),
  ders("g03-birlestirme", {
    neden:
      "Ayrı dallarda yapılan işleri tek sürümde toplarsın; Git çoğu birleştirmeyi kendisi yapar.",
    nerede:
      "Özellik bitince ana dala alma, arkadaşının işini kendi işine katma.",
    hedefler: [
      "Dalı bulunduğu dala birleştirir.",
      "Doğrudan ilerletme ile birleştirme commit'ini ayırır.",
    ],
    on: ["g03-dal-acma"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Önce hedefe geç, sonra birleştir",
        "git merge, yazdığın dalı bulunduğun dala getirir. Bu örnekte main'de yeni commit yoktu; Git yalnız main etiketini ileri taşıdı. Buna “fast-forward” (doğrudan ilerletme) denir.",
        ["git switch main", "git merge menu", "git log --oneline", "ls"],
        AYRI,
      ),
      ornek(
        "İki dal da ilerlediyse",
        "Git iki dalın işini birleştiren yeni bir commit yapar. Bu commit'in iki önceki commit'i vardır; çizgide iki kol burada buluşur.",
        ["git merge menu", "git log --oneline", "ls"],
        [
          ...AYRI,
          "git switch main",
          "echo 'İletişim' > iletisim.txt",
          "git add iletisim.txt",
          "git commit -m 'İletişim sayfası'",
        ],
      ),
      ornek(
        "İşi biten dalı sil",
        "Birleştirilen dalın adı artık gerekmez. Commit'ler main'de kaldığı için hiçbir iş kaybolmaz.",
        ["git merge menu", "git branch -d menu", "git branch"],
        [...AYRI, "git switch main"],
      ),
    ],
    ayrinti: [
      ornek(
        "Birleştirilmemiş dalı silmek",
        "Git, işi kaybolacak dalı -d ile silmez ve seni uyarır. Gerçekten atmak istersen -D kullanılır.",
        ["git switch main", "git branch -d menu"],
        AYRI,
      ),
      ornek(
        "--no-ff: birleştirme izi kalsın",
        "Doğrudan ilerletme mümkün olsa bile birleştirme commit'i oluşturur. Geçmişte hangi commit'lerin aynı işe ait olduğu görünür.",
        ["git switch main", "git merge --no-ff menu", "git log --oneline"],
        AYRI,
      ),
    ],
    terimler: [
      [
        "birleştirmek",
        "merge",
        "Başka dalın commit'lerini bulunduğun dala katmak.",
      ],
      [
        "doğrudan ilerletme",
        "fast-forward",
        "Yeni commit yapmadan dal etiketini ileri taşımak.",
      ],
      [
        "birleştirme commit'i",
        "merge commit",
        "İki önceki commit'i olan, iki kolu buluşturan commit.",
      ],
    ],
    hatalar: [
      [
        "Yanlış daldayken birleştirmek.",
        "merge, yazdığın dalı bulunduğun dala getirir; yön önemlidir.",
        "Önce git switch main, sonra git merge menu.",
      ],
      [
        "Dalı haftalarca birleştirmemek.",
        "Dallar uzaklaştıkça çakışma olasılığı artar.",
        "Küçük işler yap, sık birleştir.",
      ],
    ],
    gercek: [
      "GitHub'daki “Merge pull request” düğmesi varsayılan seçenekte bir birleştirme commit'i oluşturur.",
    ],
    kavram: [
      kv(
        "menu dalını main'e almak için sıra nedir?",
        "Önce main'e geç, sonra git merge menu",
        {
          "Önce menu'ye geç, sonra git merge main":
            "Bu, main'i menu'ye getirir; yön terstir.",
          "Önce menu'yü sil, sonra birleştir": "Silinen dalın adı kalmaz.",
          "Yalnız git push": "push birleştirmez, gönderir.",
        },
        "merge, yazdığın dalı bulunduğun dala getirir.",
        "Değişecek dalda olmalısın.",
      ),
      kv(
        "Fast-forward birleştirmede ne olur?",
        "Dal etiketi ileri taşınır, yeni commit oluşmaz",
        {
          "İki önceki commit'i olan bir commit oluşur":
            "Bu, iki dal da ilerlediğinde olur.",
          "Eski commit'ler silinir": "Hiçbir commit silinmez.",
          "Dosyalar internete gider": "merge yereldir.",
        },
        "Hedef dalda yeni iş yoksa birleştirilecek bir şey yoktur; etiket ilerler.",
        "Hedef dal hiç ilerlemediyse Git'in işi kolaydır.",
      ),
      kv(
        "Birleştirilen dalı silince ne kaybolur?",
        "Yalnız dalın adı",
        {
          "Daldaki commit'ler": "Commit'ler artık main'in geçmişindedir.",
          "Daldaki dosyalar": "Dosyalar main'e geldi.",
          "Bütün geçmiş": "Geçmişe dokunulmaz.",
        },
        "Dal bir etikettir; commit'ler main'den hâlâ bulunur.",
        "Dal neydi: kutu mu, etiket mi?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Birleştirmeden sonra main'in geçmişinde kaç commit olur?",
          b: [
            ...ILK,
            "git switch -c is",
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'İş ${i + 1}'`,
            ]).flat(),
            "git switch main",
            "git merge is",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `main ilerlemediği için doğrudan ilerletme yapılır, yeni commit oluşmaz: 1 + ${n} = ${n + 1}.`,
          i: "main'de dal açıldıktan sonra yeni commit var mı?",
          t: [[n + 2, "Burada birleştirme commit'i oluşmaz."]] as [
            number,
            string,
          ][],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "İki dal da ilerledi. Birleştirmeden sonra main'in geçmişinde kaç commit olur?",
          b: [
            ...ILK,
            "git switch -c is",
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> is.txt`,
              "git add .",
              `git commit -m 'İş ${i + 1}'`,
            ]).flat(),
            "git switch main",
            "echo 'Not' > not.txt",
            "git add .",
            "git commit -m 'Not ekle'",
            "git merge is",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `İlk commit 1, is dalı ${n}, main'deki not 1, birleştirme 1: ${n + 3}.`,
          i: "Birleştirme commit'ini de say.",
          t: [
            [
              n + 2,
              "İki dal da ilerlediği için bir birleştirme commit'i de oluşur.",
            ],
          ] as [number, string][],
        };
      },
      {
        s: "En son commit'in kaç önceki commit'i (ebeveyni) vardır?",
        b: [
          ...ILK,
          "git switch -c is",
          "echo 'a' > a.txt",
          "git add .",
          "git commit -m 'A'",
          "git switch main",
          "echo 'b' > b.txt",
          "git add .",
          "git commit -m 'B'",
          "git merge is",
        ],
        a: "Önceki commit sayısı",
        o: "ebeveyn",
        n: "Birleştirme commit'i iki kolu buluşturur: 2.",
        i: "Kaç kol buluşuyor?",
        t: [
          [
            1,
            "Sıradan commit'in 1, birleştirme commit'inin 2 önceki commit'i olur.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "main dalındasın. menu dalını buraya getir.",
        k: ["git ___ menu"],
        a: [["merge"]],
        once: [...AYRI, "git switch main"],
        n: "merge, “birleştir” demektir.",
        i: "“Birleştir” sözcüğünün İngilizcesi.",
        t: [
          [0, ["switch"], "switch dala geçer, birleştirmez."],
          [0, ["join"], "Komutun adı merge'dir."],
        ],
      },
      {
        s: "Birleştirilmiş menu dalını sil.",
        k: ["git branch ___ menu"],
        a: [["-d", "--delete", "-D"]],
        once: [...AYRI, "git switch main", "git merge menu"],
        n: "-d, delete (sil) sözcüğünden gelir ve birleştirilmemiş dalı silmez. -D sormadan siler.",
        i: "“Sil” sözcüğünün İngilizcesinin ilk harfi.",
        t: [[0, ["-r"], "-r uzak dalları listeler."]],
      },
      {
        s: "menu dalını main'e al: önce doğru dala geç, sonra birleştir.",
        k: ["git switch ___", "git merge ___"],
        a: [["main"], ["menu"]],
        once: AYRI,
        n: "Değişecek dalda (main) durursun, gelecek dalı (menu) yazarsın.",
        i: "Hangi dal değişecek?",
        t: [[0, ["menu"], "Değişecek dal main; önce oraya geç."]],
      },
    ],
    kaynaklar: [
      git("git-merge", "git merge"),
      kitap(
        "Git-Branching-Basic-Branching-and-Merging",
        "Basic Branching and Merging",
      ),
    ],
  }),
  ders("g03-cakisma", {
    neden:
      "Çakışma hata değildir; Git'in “iki farklı karar var, hangisi?” sorusudur. Nasıl yanıtlayacağını bilirsen korkutucu olmaz.",
    nerede:
      "Aynı satırı iki kişi değiştirdiğinde, birleştirirken ya da çekerken.",
    hedefler: [
      "Çakışma işaretlerini okur.",
      "Çakışmayı çözüp birleştirmeyi tamamlar ya da vazgeçer.",
    ],
    on: ["g03-birlestirme"],
    sure: 35,
    zorluk: 4,
    giris: [
      ornek(
        "Çakışma nasıl görünür?",
        "İki dal aynı satırı farklı değiştirdi. Git ikisini de dosyaya yazar ve sana sorar.",
        ["git merge mavi", "git status", "cat stil.txt"],
        CAKISAN,
      ),
      bolum(
        "İşaretlerin anlamı",
        "Dosyadaki üç işareti ve aralarındaki satırları okuyup son hâle sen karar verirsin.",
        tablo(
          ["İşaret", "Anlamı"],
          ["<<<<<<< HEAD", "Buradan sonrası bulunduğun dalın hâli"],
          ["=======", "İki hâlin ayrıldığı yer"],
          [">>>>>>> mavi", "Buraya kadarki kısım gelen dalın hâli"],
        ),
      ),
      ornek(
        "Çöz ve tamamla",
        "Dosyayı istediğin son hâle getir, üç işaret satırını da sil. git add “çözdüm” demektir; commit birleştirmeyi bitirir. Son hâl iki taraftan biri olmak zorunda değildir.",
        [
          "echo 'Renk: turkuaz' > stil.txt",
          "git add stil.txt",
          "git commit -m 'mavi dalını birleştir'",
          "git log --oneline",
        ],
        [...CAKISAN, "git merge mavi"],
      ),
    ],
    ayrinti: [
      ornek(
        "Vazgeçmek",
        "Kafan karıştıysa birleştirmeden önceki hâle dönersin. Hiçbir commit kaybolmaz; hazır olunca yeniden denersin.",
        ["git merge --abort", "git status", "cat stil.txt"],
        [...CAKISAN, "git merge mavi"],
      ),
      bolum(
        "Çakışma ne zaman olmaz?",
        "Farklı dosyalar ya da aynı dosyanın birbirinden uzak satırları değiştiyse Git kendisi birleştirir. Yine de sonucu çalıştırıp dene: Git satırları birleştirir, programın anlamını bilmez.",
      ),
    ],
    terimler: [
      [
        "çakışma",
        "conflict",
        "Aynı yerin iki dalda farklı değişmesi; kararı sen verirsin.",
      ],
      [
        "çakışma işaretleri",
        "conflict markers",
        "Git'in dosyaya yazdığı <<<<<<<, ======= ve >>>>>>> satırları.",
      ],
      ["vazgeçmek", "abort", "Birleştirmeyi başlamadan önceki hâle döndürmek."],
    ],
    hatalar: [
      [
        "İşaret satırlarını dosyada bırakmak.",
        "Program derlenmez ya da sayfada garip satırlar görünür.",
        "Commit'ten önce dosyada <<<<<<< ara.",
      ],
      [
        "Karşı tarafın değişikliğini okumadan silmek.",
        "Arkadaşının işi sessizce kaybolur.",
        "İki hâli de oku; emin değilsen yazana sor.",
      ],
    ],
    gercek: [
      "VS Code gibi düzenleyiciler çakışan iki hâli renkli gösterir ve seçim düğmeleri sunar; arkada aynı işaretler vardır.",
    ],
    kavram: [
      kv(
        "Çakışma neden oluşur?",
        "İki dal aynı satırları farklı değiştirdi",
        {
          "İki dalın adı benziyor": "Dal adları çakışma yaratmaz.",
          "Dosya çok uzun": "Uzunluk önemli değildir.",
          "İnternet kesildi": "merge yereldir, internet kullanmaz.",
        },
        "Git, iki farklı karar arasında seçim yapmaz.",
        "Git neye karar veremez?",
      ),
      kv(
        "======= ile >>>>>>> mavi arasında ne vardır?",
        "Gelen mavi dalının hâli",
        {
          "Bulunduğun dalın hâli": "O, <<<<<<< HEAD ile ======= arasındadır.",
          "Git'in önerdiği çözüm": "Git çözüm önermez.",
          "Dosyanın en eski hâli":
            "Varsayılan görünümde eski ortak hâl yazılmaz.",
        },
        "Üst kısım senin, alt kısım gelen dalındır.",
        "Son işaretin yanında hangi ad yazıyor?",
      ),
      kv(
        "Dosyayı düzelttin. Birleştirmeyi nasıl bitirirsin?",
        "git add, sonra git commit",
        {
          "git merge mavi'yi yeniden yazarım": "Birleştirme zaten sürüyor.",
          "git switch mavi": "Birleştirme bitmeden dal değiştirilmez.",
          "Hiçbir şey, Git kendisi bitirir":
            "Git çözdüğünü senden duymak ister.",
        },
        "git add çözdüğünü bildirir, commit birleştirmeyi kaydeder.",
        "Her zamanki iki adım.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 2);
        const ad = ["a", "b", "c"];
        return {
          s: "Üç dosyanın bazıları iki dalda da değişti. Kaç dosya çakışır?",
          once: [
            "git init",
            ...ad.map((x) => `echo 'ilk' > ${x}.txt`),
            "git add .",
            "git commit -m 'Başla'",
          ],
          b: [
            "git switch -c is",
            ...ad.map((x) => `echo 'is' > ${x}.txt`),
            "git commit -am 'Üçü de'",
            "git switch main",
            ...ad.slice(0, n).map((x) => `echo 'ana' > ${x}.txt`),
            "git commit -am 'Ana'",
            "git merge is",
          ],
          a: "Çakışan dosya",
          o: "cakisan" as const,
          n: `main'de yalnız ${ad
            .slice(0, n)
            .map((x) => `${x}.txt`)
            .join(
              " ve ",
            )} değişti. Ötekiler tek tarafta değiştiği için kendiliğinden birleşir: ${n}.`,
          i: "İki dalda birden değişen dosyaları say.",
          t: [[3, "Yalnız bir dalda değişen dosya çakışmaz."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "İki dal ayrı dosyaları değiştirdi. Kaç dosya çakışır?",
        b: [
          ...ILK,
          "git switch -c is",
          "echo 'x' > x.txt",
          "git add .",
          "git commit -m 'X'",
          "git switch main",
          "echo 'y' > y.txt",
          "git add .",
          "git commit -m 'Y'",
          "git merge is",
        ],
        a: "Çakışan dosya",
        o: "cakisan",
        n: "Ayrı dosyalar çakışmaz: 0.",
        i: "Aynı satıra dokunuldu mu?",
        t: [[2, "Dosyalar farklı; Git ikisini de alır."]],
      },
      {
        s: "Birleştirmeden vazgeçildi. main'in geçmişinde kaç commit vardır?",
        b: [...CAKISAN, "git merge mavi", "git merge --abort"],
        a: "Commit sayısı",
        o: "commit",
        n: "--abort birleştirmeden önceki hâle döner: “Stil” ve “Yeşil yap”, yani 2.",
        i: "main'de yapılan commit'leri say.",
        t: [
          [3, "Mavi dalının commit'i main'e girmedi."],
          [4, "Birleştirme commit'i oluşmadı."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Birleştirmeden vazgeç, önceki hâle dön.",
        k: ["git merge ___"],
        a: [["--abort"]],
        once: [...CAKISAN, "git merge mavi"],
        n: "abort, “yarıda bırak” demektir.",
        i: "“İptal et, yarıda bırak”; a ile başlar.",
        t: [[0, ["--cancel", "--stop"], "Seçeneğin adı --abort'tur."]],
      },
      {
        s: "Dosyayı düzelttin. Çözdüğünü Git'e bildir ve birleştirmeyi kaydet.",
        k: ["git ___ stil.txt", "git ___ -m 'Birleştir'"],
        a: [["add"], ["commit"]],
        once: [...CAKISAN, "git merge mavi", "echo 'Renk: turkuaz' > stil.txt"],
        n: "add “çözdüm”, commit “bitti” demektir.",
        i: "Her zamanki iki adım: hazırla, kaydet.",
        t: [[1, ["merge"], "Birleştirme zaten sürüyor; commit onu bitirir."]],
      },
      {
        s: "Birleştirme sırasında hangi dosyaların çakıştığını sor.",
        k: ["git ___"],
        a: [["status"]],
        once: [...CAKISAN, "git merge mavi"],
        n: "git status çakışan dosyaları “both modified” diye yazar.",
        i: "Takıldığında ilk yazdığın komut.",
        t: [[0, ["conflicts"], "Böyle bir komut yok; git status gösterir."]],
      },
    ],
    kaynaklar: [
      git("git-merge", "git merge"),
      kitap(
        "Git-Branching-Basic-Branching-and-Merging",
        "Basic Merge Conflicts",
      ),
    ],
  }),
  ders("g03-dal-duzeni", {
    neden:
      "Her işe ayrı dal açarsan yarım iş main’e karışmaz ve bir iş ötekini bekletmez. Dalı birleştirmeden önce denersen main de çalışır kalır.",
    nerede: "Tek başına ya da takımla yürüyen bütün projelerde.",
    hedefler: [
      "Bir iş için dal açar, bitirir, birleştirir ve siler.",
      "Dala, işini anlatan bir ad verir.",
    ],
    on: ["g03-birlestirme"],
    sure: 25,
    zorluk: 3,
    giris: [
      ornek(
        "Dalın yaşam döngüsü",
        "main'den dal aç, işini commit et, main'e dön, birleştir, dalı sil. Bu beş adım günlük çalışmanın kendisidir.",
        [
          "git switch -c iletisim-sayfasi",
          "echo 'İletişim' > iletisim.txt",
          "git add iletisim.txt",
          "git commit -m 'İletişim sayfası ekle'",
          "git switch main",
          "git merge iletisim-sayfasi",
          "git branch -d iletisim-sayfasi",
        ],
        ILK,
      ),
      bolum(
        "Dala ad vermek",
        "Ad, içindeki işi anlatmalı. Boşluk kullanılamaz; sözcükler kısa çizgiyle ayrılır. Türkçe harf çalışır ama bazı araçlarda sorun çıkarabildiği için takımlar çoğunlukla ASCII harf kullanır.",
        tablo(
          ["Ad", "Uygun mu?", "Neden"],
          ["sepet-toplami", "Evet", "İşi anlatıyor"],
          ["duzeltme/virgullu-fiyat", "Evet", "Türü ve konusu belli"],
          ["yeni", "Hayır", "Neyin yeni olduğu belirsiz"],
          ["yeni dal", "Hayır", "Boşluk kullanılamaz"],
        ),
      ),
      ornek(
        "İki iş yan yana",
        "Bir iş sürerken ötekine başlayabilirsin. Yeni dalı main'den açmak için adını sona yaz; yoksa dal, bulunduğun daldan ayrılır.",
        [
          "git switch -c arama main",
          "echo 'Ara' > arama.txt",
          "git add arama.txt",
          "git commit -m 'Arama ekle'",
          "git log --oneline",
        ],
        [
          ...ILK,
          "git switch -c sepet",
          "echo 'Sepet' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet ekle'",
        ],
      ),
    ],
    ayrinti: [
      bolum("Küçük dal, kolay birleştirme", [
        "Dal ne kadar uzun yaşarsa main o kadar uzaklaşır ve çakışma olasılığı artar. Birkaç gün içinde bitecek parçalar seç.",
        "Uzun sürecek işte main'i arada bir kendi dalına birleştir: git merge main. Farkları azar azar çözmek, sonunda hepsini birden çözmekten kolaydır.",
      ]),
      ornek(
        "Dalını main ile güncelle",
        "Dalın sürerken main ilerledi. Birleştirince iki tarafın dosyaları da dalında olur; main değişmez.",
        ["git merge main", "ls", "git log --oneline"],
        [
          ...ILK,
          "git switch -c sepet",
          "echo 'Sepet' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet ekle'",
          "git switch main",
          "echo 'mavi' > stil.css",
          "git add .",
          "git commit -m 'Stil ekle'",
          "git switch sepet",
        ],
      ),
    ],
    terimler: [
      [
        "özellik dalı",
        "feature branch",
        "Tek bir iş için açılan ve iş bitince silinen dal.",
      ],
      [
        "ana dal",
        "main branch",
        "Her zaman çalışır durumda tutulan ortak dal.",
      ],
    ],
    hatalar: [
      [
        "Bütün işleri main üzerinde yapmak.",
        "Yarım kalan iş, çalışan sürümü bozar.",
        "Her iş için git switch -c ile dal aç.",
      ],
      [
        "Yeni işe, bitmemiş bir dalın içinden dal açmak.",
        "Öteki işin yarım commit'leri de gelir.",
        "Önce main'e geç ya da komutun sonuna main yaz.",
      ],
    ],
    gercek: [
      "GitHub'da pull request birleştikten sonra dalı silen bir düğme çıkar; ekipler dalları böyle temiz tutar.",
    ],
    kavram: [
      kv(
        "Birleştirdiğin dalı silersen commit'ler ne olur?",
        "main'in geçmişinde kalır",
        {
          "Hepsi silinir": "Dal yalnız bir addır; commit'ler main'dedir.",
          "Çöp kutusuna gider": "Git'te böyle bir yer yoktur.",
          "Uzak depoya taşınır": "Silmek göndermek değildir.",
        },
        "Dal, commit'i gösteren bir etiket gibidir.",
        "Dal commit'in kendisi mi, adı mı?",
      ),
      kv(
        "Hangi dal adı işi en iyi anlatır?",
        "parola-sifirlama",
        {
          deneme2: "Ne denendiği belli değil.",
          "ada-dal": "Kimin olduğu belli, işin ne olduğu değil.",
          "parola sifirlama": "Dal adında boşluk olamaz.",
        },
        "Ad, listeyi okuyan kişiye işi söylemeli.",
        "Hangisini görünce içindekini tahmin edersin?",
      ),
      kv(
        "Uzun süren dalında çakışmayı azaltmak için ne yaparsın?",
        "main'i arada bir dalıma birleştiririm",
        {
          "Dalı her gün silerim": "İşini kaybedersin.",
          "Hiç commit yapmam": "Çakışma azalmaz, risk artar.",
          "main'i silerim": "Ortak dal yok olur.",
        },
        "Farkları küçükken çözersin.",
        "Dal ile main'in arası ne zaman açılır?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda kaç dal vardır?",
        once: ILK,
        b: [
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "git merge sepet",
          "git branch -d sepet",
        ],
        a: "Dal",
        o: "dal",
        n: "sepet silindi, main kaldı: 1.",
        i: "Son komut ne yaptı?",
        t: [[2, "Birleşen sepet dalı silindi."]],
      },
      {
        s: "arama dalında, bulunduğun yerde kaç dosya görünür?",
        once: ILK,
        b: [
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch -c arama main",
        ],
        a: "Dosya",
        o: "dosya",
        n: "arama main'den açıldı; sepet.txt orada yok: 1.",
        i: "Son komutun sonundaki main ne anlama geliyor?",
        t: [[2, "Dal sepet'ten değil main'den açıldı."]],
      },
      {
        s: "Deneme dalındaki iş beğenilmedi ve dal zorla silindi. main'de kaç commit vardır?",
        once: [...ILK],
        b: [
          "git switch -c deneme",
          "echo 'taslak' > taslak.txt",
          "git add .",
          "git commit -m 'Taslak'",
          "git switch main",
          "git branch -D deneme",
        ],
        a: "main'deki commit",
        o: "commit",
        n: "Taslak commit'i main'e hiç birleştirilmedi. Dal silinince main'in geçmişi değişmez: 1.",
        i: "Taslak commit'i main'in geçmişine hangi komutla girebilirdi?",
        t: [[2, "Dal silmek işi main'e taşımaz; birleştirme yapılmadı."]],
      },
    ],
    bosluk: [
      {
        s: "Birleşen dalı sil.",
        k: ["git merge sepet", "git branch ___ sepet"],
        a: [["-d", "--delete", "-D"]],
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > s.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
        ],
        n: "-d yalnız birleşmiş dalı siler; güvenli olan odur.",
        i: "“Delete” sözcüğünün ilk harfi.",
        t: [[0, ["-r"], "-r uzak dalları listeler."]],
      },
      {
        s: "Hangi dalda olursan ol, yeni dalı main'den aç.",
        k: ["git switch -c arama ___"],
        a: [["main"]],
        once: [...ILK, "git switch -c sepet"],
        n: "Sona yazılan ad başlangıç yeridir.",
        i: "Ortak dalın adı.",
        t: [[0, ["sepet"], "Bu, yarım işin üstünden dal açar."]],
      },
      {
        s: "main'deki yenilikleri bulunduğun dala al.",
        k: ["git ___ main"],
        a: [["merge"]],
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > s.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > m.txt",
          "git add .",
          "git commit -m 'M'",
          "git switch sepet",
        ],
        n: "merge, yazılan dalı bulunduğun dala katar.",
        i: "“Birleştir” sözcüğünün İngilizcesi.",
        t: [[0, ["switch"], "Bu, main'e geçer; birleştirmez."]],
      },
    ],
    kaynaklar: [
      kitap("Git-Branching-Branching-Workflows", "Branching Workflows"),
      git("git-branch", "git branch"),
    ],
  }),
  ders("g03-zor-cakismalar", {
    neden:
      "Birden çok dosyada ya da silinen bir dosyada çakışma çıkınca paniğe kapılmadan sırayla çözersin.",
    nerede: "Birkaç kişinin aynı bölüme dokunduğu projelerde.",
    hedefler: [
      "Birden çok dosyadaki çakışmayı tek tek tamamlar.",
      "Silinen ve değiştirilen dosya çakışmasında karar verir.",
      "Gerektiğinde birleştirmeden vazgeçer.",
    ],
    on: ["g03-cakisma"],
    sure: 30,
    zorluk: 4,
    giris: [
      ornek(
        "Bir taraf sildi, öteki değiştirdi",
        "İşaret koyacak satır yoktur; Git yalnız sorar: dosya kalsın mı, gitsin mi? Kalacaksa git add, gidecekse git rm yazarsın.",
        [
          "git merge temizlik",
          "git status",
          "git add eski.txt",
          "git commit -m 'eski.txt dosyasını koru'",
        ],
        [
          ...ILK,
          "echo 'eski' > eski.txt",
          "git add .",
          "git commit -m 'Eski'",
          "git switch -c temizlik",
          "git rm eski.txt",
          "git commit -m 'Eskiyi sil'",
          "git switch main",
          "echo 'yeni satır' >> eski.txt",
          "git commit -am 'Eskiye satır ekle'",
        ],
      ),
      ornek(
        "İki dosyada çakışma",
        "git status iki dosyayı da listeler. Birini düzeltip git add yazınca listeden çıkar. İkisi de bitmeden commit yapılamaz.",
        [
          "git merge koyu",
          "echo 'koyu mavi' > renk.txt",
          "git add renk.txt",
          "git status",
          "echo 'Selam' > sayfa.txt",
          "git add sayfa.txt",
          "git commit -m 'Koyu temayı birleştir'",
        ],
        [
          ...ILK,
          "echo 'beyaz' > renk.txt",
          "git add .",
          "git commit -m 'Renk'",
          "git switch -c koyu",
          "echo 'siyah' > renk.txt",
          "echo 'İyi geceler' > sayfa.txt",
          "git commit -am 'Koyu tema'",
          "git switch main",
          "echo 'mavi' > renk.txt",
          "echo 'Günaydın' > sayfa.txt",
          "git commit -am 'Mavi tema'",
        ],
      ),
      ornek(
        "Hazır değilsen vazgeç",
        "Ne yapacağından emin değilsen --abort birleştirmeden önceki hâle döner. Arkadaşına sorup yeniden başlarsın.",
        ["git merge mavi", "git merge --abort", "git status", "cat sayfa.txt"],
        [
          ...ILK,
          "git switch -c mavi",
          "echo 'mavi' > sayfa.txt",
          "git commit -am 'Mavi'",
          "git switch main",
          "echo 'yeşil' > sayfa.txt",
          "git commit -am 'Yeşil'",
        ],
      ),
    ],
    ayrinti: [
      bolum("Çözerken izlenecek sıra", [
        "1. git status ile çakışan dosyaları say. 2. Her dosyada iki tarafın ne yapmak istediğini anla. 3. İşaretleri silip doğru metni yaz. 4. git add ile “bu dosya tamam” de. 5. Programı çalıştır, sonra commit et.",
        "Doğru sonuç çoğu zaman “ya seninki ya benimki” değil, ikisinin birleşimidir.",
      ]),
      bolum("İşaretsiz çakışma da olur", [
        "Git yalnız aynı satırlara bakar. Bir taraf fonksiyonun adını değiştirmiş, öteki eski adı yeni bir yerde kullanmışsa birleştirme sorunsuz görünür ama program çalışmaz.",
        "Bu yüzden birleştirmeden sonra programı çalıştırmak ve testleri koşmak işin parçasıdır.",
      ]),
    ],
    terimler: [
      [
        "silme/değiştirme çakışması",
        "modify/delete conflict",
        "Bir dal dosyayı silerken ötekinin değiştirmesi.",
      ],
      [
        "birleştirmeden vazgeçmek",
        "abort a merge",
        "Süren birleştirmeyi iptal edip önceki hâle dönmek.",
      ],
    ],
    hatalar: [
      [
        "İşaretleri silmeden git add yazmak.",
        "Git içeriği denetlemez; <<<<<<< satırları dosyada kalır.",
        "Commit'ten önce dosyayı açıp işaret aramayı alışkanlık edin.",
      ],
      [
        "Her çakışmada kendi satırını seçmek.",
        "Arkadaşının düzeltmesi sessizce kaybolur.",
        "Karşı tarafın neden değiştirdiğini anla; gerekirse sor.",
      ],
    ],
    gercek: [
      "Ekipler, birleştirmeden sonra testleri kendiliğinden çalıştıran bir sistem kurar; işaretsiz çakışmayı çoğu zaman o yakalar.",
    ],
    kavram: [
      kv(
        "Arkadaşın dosyayı sildi, sen değiştirdin. Dosya kalsın istiyorsun. Ne yazarsın?",
        "git add dosya",
        {
          "git rm dosya": "Dosyayı siler.",
          "git init": "Çakışmayı çözmez.",
          "Hiçbir şey, kendiliğinden çözülür": "Git kararı sana bırakır.",
        },
        "git add “dosyanın bu hâli doğru” demektir.",
        "Kalacak dosyayı commit'e nasıl katarsın?",
      ),
      kv(
        "Birleştirme çakışmasız bitti ama program çalışmıyor. En olası neden nedir?",
        "İki değişiklik ayrı satırlarda ama birbirine uymuyor",
        {
          "Git bozuldu": "Git yalnız satırları birleştirir.",
          "Commit iletisi yanlış": "İleti programı etkilemez.",
          "Dal silinmedi": "Dalın durması programı bozmaz.",
        },
        "Git anlamı değil, satırı karşılaştırır.",
        "Git neyi denetleyemez?",
      ),
      kv(
        "git merge --abort ne zaman uygundur?",
        "Birleştirme sürerken, henüz commit yapmadan vazgeçmek için",
        {
          "Birleştirme commit'inden sonra": "Artık süren birleştirme yoktur.",
          "Dal silmek için": "Onun komutu git branch -d'dir.",
          "Her commit'ten önce": "Süren birleştirme yoksa hata verir.",
        },
        "Önceki hâle güvenle dönersin.",
        "“Abort” neyi iptal eder?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda çözülmemiş kaç dosya kalır?",
        once: [
          ...ILK,
          "echo 'beyaz' > renk.txt",
          "git add .",
          "git commit -m 'Renk'",
          "git switch -c koyu",
          "echo 'siyah' > renk.txt",
          "echo 'Gece' > sayfa.txt",
          "git commit -am 'Koyu'",
          "git switch main",
          "echo 'mavi' > renk.txt",
          "echo 'Gündüz' > sayfa.txt",
          "git commit -am 'Mavi'",
        ],
        b: ["git merge koyu", "echo 'lacivert' > renk.txt", "git add renk.txt"],
        a: "Çakışan dosya",
        o: "cakisan",
        n: "İki dosya çakıştı, renk.txt çözüldü: 1.",
        i: "Hangi dosya için git add yazıldı?",
        t: [
          [2, "renk.txt için git add yazıldı; o çözüldü."],
          [0, "sayfa.txt hâlâ bekliyor."],
        ],
      },
      {
        s: "Sonunda çözülmemiş kaç dosya kalır?",
        once: [
          ...ILK,
          "git switch -c mavi",
          "echo 'mavi' > sayfa.txt",
          "git commit -am 'Mavi'",
          "git switch main",
          "echo 'yeşil' > sayfa.txt",
          "git commit -am 'Yeşil'",
        ],
        b: ["git merge mavi", "git merge --abort"],
        a: "Çakışan dosya",
        o: "cakisan",
        n: "Birleştirmeden vazgeçildi: 0.",
        i: "Son komut birleştirmeyi ne yaptı?",
        t: [[1, "--abort çakışmayı da kaldırır."]],
      },
      {
        s: "Çakışmayı elle çözüp birleştirmeyi tamamladın. Son commit'in kaç ebeveyni vardır?",
        once: [
          ...ILK,
          "git switch -c saat",
          "echo 'Açılış 09.00' > sayfa.txt",
          "git commit -am 'Saati değiştir'",
          "git switch main",
          "echo 'Pazar kapalı' > sayfa.txt",
          "git commit -am 'Günü değiştir'",
        ],
        b: [
          "git merge saat",
          "echo 'Açılış 09.00, pazar kapalı' > sayfa.txt",
          "git add sayfa.txt",
          "git commit -m 'Saat ve gün bilgisini birleştir'",
        ],
        a: "Ebeveyn",
        o: "ebeveyn",
        n: "Birleştirme commit'i iki geçmişi bağlar: main'in ucu ve saat dalının ucu, 2.",
        i: "Bu commit hangi iki dalın ucunu birbirine bağladı?",
        t: [
          [
            1,
            "Sıradan commit'in bir, birleştirme commit'inin iki ebeveyni olur.",
          ],
        ],
      },
    ],
    bosluk: [
      {
        s: "Süren birleştirmeden vazgeç.",
        k: ["git merge mavi", "git merge ___"],
        a: [["--abort"]],
        once: [
          ...ILK,
          "git switch -c mavi",
          "echo 'mavi' > sayfa.txt",
          "git commit -am 'Mavi'",
          "git switch main",
          "echo 'yeşil' > sayfa.txt",
          "git commit -am 'Yeşil'",
        ],
        n: "--abort birleştirmeden önceki hâle döner.",
        i: "“İptal et, yarıda kes” sözcüğünün İngilizcesi.",
        t: [[0, ["--undo"], "Git'te böyle bir seçenek yoktur."]],
      },
      {
        s: "Dosyanın silinmesini kabul et.",
        k: ["git merge temizlik", "git ___ eski.txt"],
        a: [["rm"]],
        once: [
          ...ILK,
          "echo 'eski' > eski.txt",
          "git add .",
          "git commit -m 'Eski'",
          "git switch -c temizlik",
          "git rm eski.txt",
          "git commit -m 'Sil'",
          "git switch main",
          "echo 'x' >> eski.txt",
          "git commit -am 'Değiştir'",
        ],
        n: "git rm, dosyayı siler ve çakışmayı çözülmüş sayar.",
        i: "“Remove” sözcüğünün kısaltması.",
        t: [[0, ["add"], "add dosyayı korur."]],
      },
      {
        s: "Düzelttiğin dosyayı çözülmüş olarak işaretle.",
        k: ["echo 'turkuaz' > sayfa.txt", "git ___ sayfa.txt"],
        a: [["add"]],
        once: [
          ...ILK,
          "git switch -c mavi",
          "echo 'mavi' > sayfa.txt",
          "git commit -am 'Mavi'",
          "git switch main",
          "echo 'yeşil' > sayfa.txt",
          "git commit -am 'Yeşil'",
          "git merge mavi",
        ],
        n: "Çakışmada git add “tamam” demektir.",
        i: "Dosyayı commit'e seçen komut.",
        t: [[0, ["restore"], "restore, çözülmemiş dosyada hata verir."]],
      },
    ],
    kaynaklar: [
      git("git-merge", "git merge"),
      kitap("Git-Tools-Advanced-Merging", "Advanced Merging"),
    ],
  }),
  ders("g03-rebase", {
    neden:
      "Başkasının “rebase yap” dediğinde ne istendiğini anlar, ne zaman yapmaman gerektiğini bilirsin.",
    nerede:
      "Geçmişini düz tutmak isteyen projeler ve pull request incelemeleri.",
    hedefler: [
      "Rebase'in commit'leri yeniden yazdığını açıklar.",
      "Paylaşılmış dalda neden rebase yapılmadığını söyler.",
    ],
    on: ["g03-dal-duzeni"],
    sure: 25,
    zorluk: 4,
    giris: [
      ornek(
        "Dalı yeni tabana taşı",
        "Sen çalışırken main ilerledi. git rebase main, senin commit'lerini main'in ucuna yeniden yazar. Sanki işe bugün başlamışsın gibi düz bir geçmiş kalır.",
        ["git log --oneline", "git rebase main", "git log --oneline"],
        [
          ...ILK,
          "git switch -c sepet",
          "echo 'Sepet' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet ekle'",
          "git switch main",
          "echo 'mavi' > stil.css",
          "git add .",
          "git commit -m 'Stil ekle'",
          "git switch sepet",
        ],
        "“Sepet ekle” commit'inin kimliği değişti: içerik aynı ama artık başka bir commit.",
      ),
      bolum(
        "merge ile farkı",
        "İkisi de main'deki yenilikleri dalına getirir; geride bıraktıkları geçmiş farklıdır.",
        tablo(
          ["", "git merge main", "git rebase main"],
          ["Eski commit'ler", "Aynı kalır", "Yeniden yazılır"],
          ["Geçmişin biçimi", "İki kol ve birleştirme", "Tek düz çizgi"],
          ["Paylaşılmış dalda", "Güvenli", "Yapma"],
        ),
      ),
      ornek(
        "Sonrası düz ilerler",
        "Yeniden tabanlanan dal main'in önünde olduğu için birleştirme yeni bir commit gerektirmez.",
        ["git rebase main", "git switch main", "git merge sepet"],
        [
          ...ILK,
          "git switch -c sepet",
          "echo 'Sepet' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet ekle'",
          "git switch main",
          "echo 'mavi' > stil.css",
          "git add .",
          "git commit -m 'Stil ekle'",
          "git switch sepet",
        ],
      ),
    ],
    ayrinti: [
      bolum("Altın kural", [
        "Başkasının da kullandığı dalda rebase yapma. Eski commit'ler arkadaşında durur, sende yenileri vardır; aynı iş iki kez görünür ve geçmişler ayrışır.",
        "Rebase'ten sonra göndermek için zorlamak gerekiyorsa dal zaten paylaşılmıştır. Emin değilsen merge kullan; daha kalabalık ama güvenlidir.",
      ]),
      ornek(
        "Önce işini kaydet",
        "Kaydedilmemiş değişiklik varken rebase başlamaz. Commit et ya da kenara koy.",
        ["git rebase main", "git stash", "git rebase main", "git stash pop"],
        [
          ...ILK,
          "git switch -c sepet",
          "echo 'Sepet' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet ekle'",
          "git switch main",
          "echo 'mavi' > stil.css",
          "git add .",
          "git commit -m 'Stil ekle'",
          "git switch sepet",
          "echo 'yarım' >> sepet.txt",
        ],
      ),
    ],
    terimler: [
      [
        "yeniden tabanlamak",
        "rebase",
        "Dalın commit'lerini başka bir commit'in üstüne yeniden yazmak.",
      ],
      [
        "düz geçmiş",
        "linear history",
        "Birleştirme commit'i olmayan, tek çizgi hâlindeki geçmiş.",
      ],
    ],
    hatalar: [
      [
        "Paylaşılmış dalda rebase yapmak.",
        "Arkadaşlarının geçmişiyle seninki ayrışır.",
        "Ortak dalda merge kullan.",
      ],
      [
        "Rebase'i merge'in “daha iyisi” sanmak.",
        "Amaçları farklıdır: biri olanı korur, öteki geçmişi yeniden yazar.",
        "Takımın kuralına uy; kural yoksa merge ile başla.",
      ],
    ],
    gercek: [
      "Bazı açık kaynak projeler pull request'in birleşmeden önce main'in ucuna taşınmasını ister; GitHub'da bunun için “Rebase and merge” seçeneği de vardır.",
    ],
    kavram: [
      kv(
        "Rebase'ten sonra commit kimlikleri neden değişir?",
        "Commit'ler yeni bir ebeveynle yeniden yazılır",
        {
          "Git rastgele kimlik verir":
            "Kimlik içerikten ve ebeveynden hesaplanır.",
          "Dosyalar silinir": "Dosyaların içeriği korunur.",
          "GitHub yenisini verir": "Kimlik bilgisayarında hesaplanır.",
        },
        "Ebeveyn, kimliğin hesabına girer.",
        "Commit'in içinde hangi bilgiler vardı?",
      ),
      kv(
        "Hangi dalda rebase uygundur?",
        "Yalnız senin kullandığın, paylaşılmamış dalda",
        {
          "Takımın main dalında": "Herkesin geçmişi ayrışır.",
          "Başkasının dalında": "Onun commit'lerini yeniden yazarsın.",
          "Silinmiş dalda": "Taşınacak bir şey kalmamıştır.",
        },
        "Kimse eski commit'leri kullanmıyorsa yeniden yazmak zararsızdır.",
        "Eski commit'ler başka kimde var?",
      ),
      kv(
        "Geçmişi hiç değiştirmeden main'in yeniliklerini almak istiyorsun. Hangisi?",
        "git merge main",
        {
          "git rebase main": "Commit'lerini yeniden yazar.",
          "git reset --hard main": "Kendi işini dalından çıkarır.",
          "git stash": "Yalnız kaydedilmemiş işi kenara koyar.",
        },
        "merge yalnız ekleme yapar.",
        "Hangisi eski commit'lere dokunmaz?",
      ),
    ],
    olcu: [
      {
        s: "main bir commit ilerlemişti. Rebase'ten sonra sepet dalında toplam kaç commit olur?",
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > stil.css",
          "git add .",
          "git commit -m 'Stil'",
          "git switch sepet",
        ],
        b: ["git rebase main"],
        a: "Commit",
        o: "commit",
        n: "İlk sayfa, Stil ve yeniden yazılan Sepet: 3.",
        i: "Birleştirme commit'i oluşur mu?",
        t: [
          [4, "Rebase birleştirme commit'i eklemez."],
          [2, "main'deki yeni commit de artık dalın geçmişinde."],
        ],
      },
      {
        s: "Rebase yerine merge yapılırsa sepet dalında toplam kaç commit olur?",
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > stil.css",
          "git add .",
          "git commit -m 'Stil'",
          "git switch sepet",
        ],
        b: ["git merge main"],
        a: "Commit",
        o: "commit",
        n: "İlk sayfa, Sepet, Stil ve birleştirme commit'i: 4.",
        i: "İki kolu bağlayan yeni commit'i de say.",
        t: [[3, "Birleştirme commit'ini saymadın."]],
      },
      {
        s: "main hiç ilerlemedi, sen yine de rebase yaptın. Sepet dalında toplam kaç commit olur?",
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "echo 'toplam' >> sepet.txt",
          "git commit -am 'Toplamı göster'",
        ],
        b: ["git rebase main"],
        a: "Commit",
        o: "commit",
        n: "Dal zaten main'in ucundan başlıyor; taşınacak bir şey yok. İlk sayfa, Sepet, Toplamı göster: 3.",
        i: "Dalın başladığı yer main'in ucundan farklı mı?",
        t: [
          [4, "Rebase kendi başına commit eklemez."],
          [5, "Rebase eski commit'leri iki kez saymaz."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Commit'lerini main'in ucuna taşı.",
        k: ["git ___ main"],
        a: [["rebase"]],
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > stil.css",
          "git add .",
          "git commit -m 'Stil'",
          "git switch sepet",
        ],
        n: "“Base” taban demektir; dalın tabanı değişir.",
        i: "“Yeniden” öneki ve “taban” sözcüğü.",
        t: [[0, ["merge"], "merge commit'leri taşımaz, iki kolu bağlar."]],
      },
      {
        s: "Kaydedilmemiş işin var. Rebase'ten önce onu kenara koy.",
        k: ["git ___", "git rebase main"],
        a: [["stash", "stash push"]],
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > stil.css",
          "git add .",
          "git commit -m 'Stil'",
          "git switch sepet",
          "echo 'y' >> sepet.txt",
        ],
        n: "İş bitince git stash pop ile geri alırsın.",
        i: "Geri dönüş modülünde öğrendiğin çekmece.",
        t: [[0, ["restore ."], "Bu, yarım işini siler."]],
      },
      {
        s: "Yeniden tabanlanan dalı main'e al.",
        k: ["git rebase main", "git switch main", "git merge ___"],
        a: [["sepet"]],
        once: [
          ...ILK,
          "git switch -c sepet",
          "echo 's' > sepet.txt",
          "git add .",
          "git commit -m 'Sepet'",
          "git switch main",
          "echo 'm' > stil.css",
          "git add .",
          "git commit -m 'Stil'",
          "git switch sepet",
        ],
        n: "main düz ilerler; birleştirme commit'i oluşmaz.",
        i: "İşini yaptığın dalın adı.",
        t: [[0, ["main"], "main kendisiyle birleşmez."]],
      },
    ],
    kaynaklar: [
      git("git-rebase", "git rebase"),
      kitap("Git-Branching-Rebasing", "Rebasing"),
    ],
  }),
);
