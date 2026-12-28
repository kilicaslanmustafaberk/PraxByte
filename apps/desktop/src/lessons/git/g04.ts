/** G04 Uzak depo: kopyalama, gönderme ve alma. */
import type { Adim } from "../../gitdepo/depo.ts";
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
  ornek,
  tablo,
} from "./ortak.ts";

const ADRES = "https://github.com/ornek/proje.git";
const BAGLI: Adim[] = [
  ...ILK,
  `git remote add origin ${ADRES}`,
  "git push -u origin main",
];
const deniz = (yol: string, icerik: string, mesaj: string): Adim => ({
  arkadas: [yol, icerik, mesaj],
});

export const LESSONS = dersler(
  ders("g04-clone-ve-push", {
    neden:
      "Var olan bir projeyi geçmişiyle birlikte bilgisayarına alır, yaptığın işi başkalarına ulaştırırsın.",
    nerede:
      "Ekibe katılınca, yeni bilgisayara geçince, açık kaynak projeyi incelerken.",
    hedefler: [
      "Uzak depoyu kopyalar ve commit gönderir.",
      "“ahead” iletisini yorumlar.",
    ],
    on: ["g00-github-nedir", "g01-gecmisi-oku"],
    sure: 30,
    zorluk: 2,
    giris: [
      ornek(
        "Kopyala: clone",
        "git clone uzak depoyu bütün geçmişiyle indirir, deponun adında bir klasör açar ve origin adresini kaydeder. Adresi GitHub'da yeşil Code düğmesinden kopyalarsın.",
        [`git clone ${ADRES}`, "cd proje", "ls", "git log --oneline"],
        [
          deniz("sayfa.txt", "Merhaba\n", "Projeyi başlat"),
          deniz("menu.txt", "Ana sayfa\n", "Menüyü ekle"),
        ],
      ),
      ornek(
        "Gönder: push",
        "Kendi başlattığın depoyu ilk kez gönderirken -u yazarsın; Git yerel dal ile uzak dalı eşleştirir. Sonraki seferlerde git push yeter.",
        [
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          "echo 'İkinci satır' >> sayfa.txt",
          "git commit -am 'Satır ekle'",
          "git push",
        ],
        ILK,
      ),
      ornek(
        "Göndermediğin commit",
        "“ahead of 'origin/main' by 1 commit”, uzak depoda olmayan bir commit'in var demektir.",
        [
          "echo 'İkinci satır' >> sayfa.txt",
          "git commit -am 'Satır ekle'",
          "git status",
        ],
        BAGLI,
      ),
    ],
    ayrinti: [
      bolum("GitHub'a giriş", [
        "GitHub push sırasında kim olduğunu sorar. Hesap parolan komut satırında kabul edilmez. Git for Windows ile gelen Git Credential Manager tarayıcıyı açar ve girişi orada yaparsın.",
        "Tarayıcısız çalışanlar kişisel erişim belirteci (token) ya da SSH anahtarı kullanır. İkisi de parola gibidir; kimseyle paylaşma, depoya koyma.",
      ]),
      ornek(
        "Dalını gönder",
        "Yeni dal uzak depoda yoktur; ilk gönderimde yine -u gerekir.",
        [
          "git switch -c arama",
          "git push",
          "git push -u origin arama",
          "git branch -a",
        ],
        BAGLI,
      ),
    ],
    terimler: [
      [
        "kopyalamak",
        "clone",
        "Uzak depoyu bütün geçmişiyle bilgisayarına almak.",
      ],
      ["göndermek", "push", "Yerel commit'leri uzak depoya aktarmak."],
      [
        "takip edilen dal",
        "upstream branch",
        "Yerel dalın eşleştiği uzak dal; push ve pull bunu kullanır.",
      ],
    ],
    hatalar: [
      [
        "GitHub'dan ZIP indirip onunla çalışmak.",
        "ZIP'in içinde geçmiş ve uzak adres yoktur; push yapamazsın.",
        "git clone kullan.",
      ],
      [
        "git clone'u başka bir deponun içinde çalıştırmak.",
        "Depo içinde depo oluşur ve iki geçmiş karışır.",
        "Önce projeler için ayrı bir klasöre geç.",
      ],
    ],
    gercek: [
      "Bir ekibe katıldığın ilk gün yapacağın iş genellikle budur: git clone, README'yi oku, projeyi çalıştır.",
    ],
    kavram: [
      kv(
        "git clone neyi indirir?",
        "Dosyaları ve bütün geçmişi",
        {
          "Yalnız son hâli": "Geçmiş de gelir; git log ile görürsün.",
          "Yalnız README'yi": "Deponun tamamı gelir.",
          "Yalnız adresi": "Yalnız adres kaydeden komut git remote add'dir.",
        },
        "Kopya, uzak depo kadar eksiksizdir.",
        "clone: tıpatıp kopya.",
      ),
      kv(
        "“Your branch is ahead of 'origin/main' by 2 commits” ne demek?",
        "Göndermediğin 2 commit var",
        {
          "Almadığın 2 commit var": "O durumda “behind” yazar.",
          "2 dosya değişti": "Sayı dosyaları değil commit'leri anlatır.",
          "2 çakışma var": "Çakışmalar “both modified” diye yazılır.",
        },
        "ahead: önde. Yerel dalın uzaktakinden iki commit öndedir.",
        "ahead: önde.",
      ),
      kv(
        "git push -u origin main içindeki -u ne sağlar?",
        "Sonraki seferlerde yalnız git push yazabilmeyi",
        {
          "Dosyaları sıkıştırmayı": "Git zaten sıkıştırarak gönderir.",
          "Uzak depoyu silmeyi": "-u silme yapmaz.",
          "Commit iletisini güncellemeyi": "İleti commit --amend ile değişir.",
        },
        "-u yerel dalı uzak dalla eşleştirir.",
        "Eşleştirme bir kez yapılır.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Başta her şey gönderilmişti. git status dalının kaç commit önde olduğunu yazar?",
          once: BAGLI,
          b: [
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'Değişiklik ${i + 1}'`,
            ]).flat(),
            "echo 'son' >> sayfa.txt",
          ],
          a: "Öndeki commit",
          o: "ileri" as const,
          n: `${n} commit gönderilmedi. Son satır commit edilmediği için sayılmaz.`,
          i: "Commit satırlarını say.",
          t: [[n + 1, "Commit edilmemiş değişiklik sayılmaz."]] as [
            number,
            string,
          ][],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Uzak depoda başta 1 commit vardı. Sonunda kaç commit olur?",
          once: BAGLI,
          b: [
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'Değişiklik ${i + 1}'`,
            ]).flat(),
            "git push",
          ],
          a: "Uzak depodaki commit",
          o: "uzak" as const,
          n: `push eksik ${n} commit'i gönderdi: 1 + ${n} = ${n + 1}.`,
          i: "Uzakta olmayan her commit gider.",
          t: [
            [
              2,
              "push yalnız son commit'i değil, eksiklerin tamamını gönderir.",
            ],
          ] as [number, string][],
        };
      },
      {
        s: "Değişiklik hazırlandı ama commit edilmedi, sonra push yapıldı. Uzak depoda kaç commit vardır? (Başta 1)",
        once: BAGLI,
        b: ["echo 'x' >> sayfa.txt", "git add sayfa.txt", "git push"],
        a: "Uzak depodaki commit",
        o: "uzak",
        n: "push yalnız commit'leri gönderir. Yeni commit yok: 1.",
        i: "push neyi gönderir?",
        t: [[2, "Hazırlanan değişiklik commit olmadan gitmez."]],
      },
    ],
    bosluk: [
      {
        s: "Uzak depoyu geçmişiyle birlikte bilgisayarına al.",
        k: [`git ___ ${ADRES}`],
        a: [["clone"]],
        once: [deniz("sayfa.txt", "Merhaba\n", "Başla")],
        n: "clone, tıpatıp kopya demektir.",
        i: "“Tıpatıp kopya” sözcüğünün İngilizcesi.",
        t: [
          [0, ["copy", "download"], "Komutun adı clone'dur."],
          [0, ["pull"], "pull var olan depoyu günceller; önce depo gerekir."],
        ],
      },
      {
        s: "Dalı ilk kez gönder ve uzak dalla eşleştir.",
        k: ["git push ___ origin main"],
        a: [["-u", "--set-upstream"]],
        once: [...ILK, `git remote add origin ${ADRES}`],
        n: "-u, upstream sözcüğünden gelir.",
        i: "upstream sözcüğünün ilk harfi.",
        t: [
          [
            0,
            ["-f", "--force"],
            "Bu seçenek uzaktaki commit'leri ezebilir; burada gerekmez.",
          ],
        ],
      },
      {
        s: "Uzak deponun adresini origin adıyla kaydet.",
        k: [`git remote ___ origin ${ADRES}`],
        a: [["add"]],
        once: ILK,
        n: "git remote add ad adres biçiminde yazılır.",
        i: "“Ekle”.",
        t: [[0, ["set", "new"], "Yeni uzak depo add ile eklenir."]],
      },
    ],
    kaynaklar: [
      git("git-clone", "git clone"),
      git("git-push", "git push"),
      github(
        "get-started/git-basics/caching-your-github-credentials-in-git",
        "Caching your GitHub credentials in Git",
      ),
    ],
  }),
  ders("g04-fetch-ve-pull", {
    neden:
      "Arkadaşının işini kaybetmeden alır, “rejected” iletisini görünce ne yapacağını bilirsin.",
    nerede: "Her çalışma gününün başında ve her push'tan önce.",
    hedefler: [
      "fetch ile pull'un farkını açıklar.",
      "Reddedilen push'u güvenle çözer.",
    ],
    on: ["g04-clone-ve-push", "g03-birlestirme"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "Al ve birleştir: pull",
        "Deniz uzak depoya bir commit gönderdi. git pull onu indirir ve dalına katar.",
        [
          deniz("menu.txt", "Ana sayfa\n", "Menüyü ekle"),
          "git pull",
          "ls",
          "git log --oneline",
        ],
        BAGLI,
      ),
      ornek(
        "Önce bak: fetch",
        "git fetch yalnız indirir; dosyaların değişmez. git status artık kaç commit geride olduğunu söyler. pull, fetch ile merge'ün art arda yapılmasıdır.",
        [
          deniz("menu.txt", "Ana sayfa\n", "Menüyü ekle"),
          "git fetch",
          "ls",
          "git status",
          "git merge",
          "ls",
        ],
        BAGLI,
      ),
      ornek(
        "Push reddedilirse",
        "Uzak depoda sende olmayan bir commit varsa Git göndermene izin vermez; yoksa Deniz'in işi kaybolurdu. Önce al, sonra gönder. --no-rebase iki geçmişi birleştirme commit'iyle buluşturur.",
        [
          deniz("menu.txt", "Ana sayfa\n", "Menüyü ekle"),
          "git push",
          "git pull --no-rebase",
          "git push",
        ],
        [...BAGLI, "echo 'İki' >> sayfa.txt", "git commit -am 'Satır ekle'"],
      ),
    ],
    ayrinti: [
      bolum(
        "Neden --no-rebase?",
        "İki taraf da ilerlediyse Git nasıl birleştireceğini sorar: birleştirme commit'i (--no-rebase) ya da senin commit'lerini ucuna taşıma (--rebase). Başlangıç için birleştirme daha kolay anlaşılır. Bir kez git config --global pull.rebase false yazarsan her seferinde sormaz.",
      ),
      bolum(
        "origin/main nedir?",
        "Uzak depodaki main'in, en son baktığın andaki hâlidir. Sen fetch, pull ya da push yapana kadar değişmez; bu yüzden git status ağa bağlanmadan yanıt verir ve eski bilgi gösterebilir.",
        tablo(
          ["Ad", "Ne zaman ilerler"],
          ["main", "Commit, merge ya da pull yapınca"],
          ["origin/main", "fetch, pull ya da push yapınca"],
        ),
      ),
    ],
    terimler: [
      [
        "almak",
        "fetch",
        "Uzaktaki commit'leri dosyalarına dokunmadan indirmek.",
      ],
      [
        "çekmek",
        "pull",
        "Uzaktaki commit'leri indirip bulunduğun dala katmak.",
      ],
      [
        "uzak izleme dalı",
        "remote-tracking branch",
        "origin/main gibi, uzak dalın son görülen hâli.",
      ],
    ],
    hatalar: [
      [
        "Reddedilen push'u --force ile zorlamak.",
        "Arkadaşının commit'leri uzak depodan silinebilir.",
        "Önce git pull, sonra git push.",
      ],
      [
        "git status “up to date” deyince uzakta yenilik olmadığını sanmak.",
        "status son bildiği origin/main ile karşılaştırır.",
        "Önce git fetch çalıştır.",
      ],
    ],
    gercek: [
      "İyi alışkanlık: işe başlarken pull, iş bitince commit, göndermeden önce yine pull, sonra push.",
    ],
    kavram: [
      kv(
        "git fetch'ten sonra dosyaların değişir mi?",
        "Değişmez, yalnız yeni commit'ler indirilir",
        {
          "Değişir, yeni dosyalar gelir":
            "Dosyaları değiştiren pull ya da merge'dür.",
          "Eski dosyalar silinir": "fetch çalışma klasörüne dokunmaz.",
          "Yalnız değişen dosyalar yenilenir": "Hiçbir dosya yenilenmez.",
        },
        "fetch indirir, merge katar, pull ikisini birden yapar.",
        "pull eşittir fetch artı ne?",
      ),
      kv(
        "git push “rejected (fetch first)” dedi. Ne yaparsın?",
        "Önce git pull, sonra git push",
        {
          "git push --force": "Başkasının commit'lerini silebilir.",
          "Depoyu silip yeniden kopyalarım":
            "Göndermediğin commit'leri kaybedersin.",
          "git init": "Sorun depoda değil; uzakta yeni commit var.",
        },
        "Uzakta sende olmayan bir commit var; önce onu almalısın.",
        "fetch first: önce al.",
      ),
      kv(
        "git status “up to date with 'origin/main'” diyor. Bu neyi kanıtlar?",
        "Son bildiğim uzak hâlle aynı olduğumu",
        {
          "Uzak depoda yeni commit olmadığını":
            "status ağa bağlanmaz; önce fetch gerekir.",
          "Kaydedilmemiş değişiklik olmadığını": "O bilgi ayrı satırda yazar.",
          "İnternetin çalıştığını": "status internet kullanmaz.",
        },
        "origin/main yalnız fetch, pull ve push ile yenilenir.",
        "status internete bağlanır mı?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Son komuttan sonra git status dalının kaç commit geride olduğunu yazar?",
          once: BAGLI,
          b: [
            ...Array.from({ length: n }, (_, i) =>
              deniz(`d${i + 1}.txt`, "x\n", `Deniz ${i + 1}`),
            ),
            "git fetch",
          ],
          a: "Gerideki commit",
          o: "geri" as const,
          n: `fetch ${n} yeni commit'i öğrendi ama dalına katmadı: ${n} geride.`,
          i: "fetch dalını ilerletir mi?",
          t: [[0, "fetch yalnız indirir; dalın aynı yerde kalır."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "fetch yapılmadı. git status dalının kaç commit geride olduğunu yazar?",
        once: BAGLI,
        b: [deniz("a.txt", "x\n", "Birinci"), deniz("b.txt", "y\n", "İkinci")],
        a: "Gerideki commit",
        o: "geri",
        n: "Git uzak depoya sormadı; origin/main eski yerinde: 0.",
        i: "origin/main ne zaman yenilenir?",
        t: [[2, "Git, fetch ya da pull olmadan yeni commit'leri bilmez."]],
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Depoda başta 1 commit vardı. pull'dan sonra dalının geçmişinde kaç commit olur?",
          once: BAGLI,
          b: [
            ...Array.from({ length: n }, (_, i) =>
              deniz(`d${i + 1}.txt`, "x\n", `Deniz ${i + 1}`),
            ),
            "echo 'ben' >> sayfa.txt",
            "git commit -am 'Benim işim'",
            "git pull --no-rebase",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `İlk commit 1, Deniz'inkiler ${n}, seninki 1, birleştirme 1: ${n + 3}.`,
          i: "İki taraf da ilerledi; birleştirme commit'ini unutma.",
          t: [
            [
              n + 2,
              "İki taraf da ilerlediği için birleştirme commit'i de oluşur.",
            ],
          ] as [number, string][],
        };
      },
    ],
    bosluk: [
      {
        s: "Uzaktaki yenilikleri indir ama dosyalarına dokunma.",
        k: ["git ___"],
        a: [["fetch"]],
        once: [...BAGLI, deniz("menu.txt", "Ana sayfa\n", "Menü")],
        n: "fetch, “gidip getir” demektir.",
        i: "pull'un ilk yarısı.",
        t: [
          [0, ["pull"], "pull dosyalarını da değiştirir."],
          [0, ["push"], "push ters yöndedir."],
        ],
      },
      {
        s: "Uzaktaki yenilikleri al ve dalına kat.",
        k: ["git ___"],
        a: [["pull"]],
        once: [...BAGLI, deniz("menu.txt", "Ana sayfa\n", "Menü")],
        n: "pull, “çek” demektir: fetch ile merge birlikte.",
        i: "push'un tersi.",
        t: [
          [0, ["fetch"], "fetch yalnız indirir, dalına katmaz."],
          [0, ["push"], "push gönderir."],
        ],
      },
      {
        s: "Push reddedildi. Önce al, sonra gönder.",
        k: ["git ___ --no-rebase", "git ___"],
        a: [["pull"], ["push"]],
        once: [
          ...BAGLI,
          deniz("menu.txt", "Ana sayfa\n", "Menü"),
          "echo 'ben' >> sayfa.txt",
          "git commit -am 'Benim işim'",
        ],
        n: "pull arkadaşının işini katar, push ikisini birden gönderir.",
        i: "Çek, sonra it.",
        t: [[0, ["push"], "Uzakta yeni commit varken push yine reddedilir."]],
      },
    ],
    kaynaklar: [
      git("git-fetch", "git fetch"),
      git("git-pull", "git pull"),
      kitap("Git-Basics-Working-with-Remotes", "Working with Remotes"),
    ],
  }),
  ders("g04-uzak-depo", {
    neden:
      "origin, main ve origin/main sözcüklerinin farkını bilirsin; “gönderdim ama görünmüyor” sorusunu kendin yanıtlarsın.",
    nerede: "GitHub'a bağlı her projede.",
    hedefler: [
      "Uzak depo, uzak dal ve izleme dalı kavramlarını ayırır.",
      "Yerel depoyu GitHub'daki boş depoya bağlar.",
    ],
    on: ["g04-clone-ve-push"],
    sure: 25,
    zorluk: 3,
    giris: [
      bolum(
        "Üç farklı main",
        "Aynı ad üç yerde görünür. Aralarındaki fark, bilginin nerede durduğudur.",
        tablo(
          ["Ad", "Nerede", "Ne zaman değişir"],
          ["main", "Bilgisayarında", "Commit yapınca"],
          [
            "origin/main",
            "Bilgisayarında, uzaktakinin son görülen kopyası",
            "push, fetch ya da pull yapınca",
          ],
          ["GitHub'daki main", "İnternette", "Biri push yapınca"],
        ),
      ),
      ornek(
        "Var olan projeyi bağla",
        "GitHub'da boş bir depo açtın. Adresini origin adıyla kaydet, ilk göndermede -u ile iki dalı eşleştir. Sonraki göndermelerde yalnız git push yeter.",
        [
          `git remote add origin ${ADRES}`,
          "git remote -v",
          "git push -u origin main",
          "git status",
        ],
        ILK,
      ),
      ornek(
        "Kaç commit öndeyim?",
        "origin/main yerinde kaldı, main ilerledi. git status aradaki farkı söyler; bu bilgi için internete bağlanmaz.",
        [
          "echo 'İki' >> sayfa.txt",
          "git commit -am 'İkinci satır'",
          "git status",
          "git log --oneline",
        ],
        [...ILK, `git remote add origin ${ADRES}`, "git push -u origin main"],
      ),
    ],
    ayrinti: [
      bolum("origin özel bir ad mı?", [
        "Hayır. origin, git clone'un verdiği alışılmış addır; Git için bir anlamı yoktur. Ama herkes bunu kullandığı için değiştirmemek işini kolaylaştırır.",
        "Fork ile çalışırken ikinci bir uzak depo daha tanımlanır ve ona çoğunlukla upstream denir.",
      ]),
      ornek(
        "origin/main eskiyebilir",
        "Deniz bir commit gönderdi ama git status “güncelsin” der, çünkü yalnız son gördüğünü bilir. git fetch bilgiyi yeniler.",
        ["git status", "git fetch", "git status"],
        [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz'in dosyası"] },
        ],
      ),
    ],
    terimler: [
      [
        "uzak depo",
        "remote",
        "Projenin başka bir yerdeki, çoğunlukla GitHub'daki kopyası.",
      ],
      [
        "uzak izleme dalı",
        "remote-tracking branch",
        "Uzak dalın son görülen yerini tutan yerel işaret; örneğin origin/main.",
      ],
      [
        "üst akım",
        "upstream",
        "Bir dalın eşleştiği uzak dal ya da fork'un geldiği asıl depo.",
      ],
    ],
    hatalar: [
      [
        "origin/main'i GitHub'ın canlı hâli sanmak.",
        "Yalnız son iletişimdeki hâlidir.",
        "Güncel durumu görmek için önce git fetch yaz.",
      ],
      [
        "Commit yapınca GitHub'da görünmesini beklemek.",
        "Commit bilgisayarında kalır.",
        "Görünmesi için git push gerekir.",
      ],
    ],
    gercek: [
      "“Bende çalışıyor, sende neden eski?” sorusunun ilk yanıtı çoğu zaman gönderilmemiş bir commit'tir; git status bunu tek satırda söyler.",
    ],
    kavram: [
      kv(
        "origin/main nerede durur?",
        "Bilgisayarında, uzak dalın son görülen yeri olarak",
        {
          "Yalnız GitHub'da": "GitHub'daki dalın adı yalnız main'dir.",
          "Arkadaşının bilgisayarında": "Onun kendi kopyası vardır.",
          "Hazırlık alanında": "Hazırlık alanı dosya değişiklikleri içindir.",
        },
        "push, fetch ve pull onu günceller.",
        "git status internete bağlanmadan nasıl biliyor?",
      ),
      kv(
        "git remote add origin adres ne yapar?",
        "Adresi origin adıyla kaydeder",
        {
          "Dosyaları gönderir": "Göndermek git push'un işidir.",
          "GitHub'da depo açar": "Depoyu GitHub'da sen açarsın.",
          "Dosyaları indirir": "İndirmek için clone, fetch ya da pull gerekir.",
        },
        "Yalnız bir ad ve adres eşlemesidir.",
        "Komutta “push” geçiyor mu?",
      ),
      kv(
        "İlk göndermede -u ne sağlar?",
        "Yerel dalı uzak dalla eşleştirir",
        {
          "Dosyaları şifreler": "-u'nun güvenlikle ilgisi yoktur.",
          "Depoyu herkese açar": "Bu GitHub ayarıdır.",
          "Commit iletisi ekler": "İleti commit'te yazılır.",
        },
        "Sonrasında git push ve git pull tek başına yeter.",
        "Sonraki göndermelerde neyi yazmana gerek kalmıyor?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda uzak daldan kaç commit öndesin?",
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
        ],
        b: [
          "echo 'a' >> sayfa.txt",
          "git commit -am 'A'",
          "git push",
          "echo 'b' >> sayfa.txt",
          "git commit -am 'B'",
        ],
        a: "Öndeki commit",
        o: "ileri",
        n: "A gönderildi, B bekliyor: 1.",
        i: "Son push'tan sonra kaç commit yapıldı?",
        t: [[2, "A daha önce gönderildi."]],
      },
      {
        s: "Uzak depodaki main'de kaç commit vardır?",
        once: [...ILK, `git remote add origin ${ADRES}`],
        b: [
          "git push -u origin main",
          "echo 'a' >> sayfa.txt",
          "git commit -am 'A'",
          "echo 'b' >> sayfa.txt",
          "git commit -am 'B'",
        ],
        a: "Uzaktaki commit",
        o: "uzak",
        n: "Yalnız ilk commit gönderildi: 1.",
        i: "Son iki commit gönderildi mi?",
        t: [[3, "A ve B hâlâ yalnız bilgisayarında."]],
      },
      {
        s: "Arkadaşın yeni bir commit gönderdi, sen yalnız fetch yaptın. Uzak daldan kaç commit geridesin?",
        once: [...BAGLI, { arkadas: ["deniz.txt", "Selam\n", "Deniz"] }],
        b: ["git fetch"],
        a: "Gerideki commit",
        o: "geri",
        n: "fetch yalnız origin/main bilgisini yeniler; kendi main dalın yerinde durur: 1.",
        i: "fetch kendi dalını ilerletir mi, yoksa yalnız haber mi getirir?",
        t: [[0, "Dalını ilerletmek için ayrıca merge ya da pull gerekir."]],
      },
    ],
    bosluk: [
      {
        s: "GitHub adresini origin adıyla kaydet.",
        k: [`git remote ___ origin ${ADRES}`],
        a: [["add"]],
        once: ILK,
        n: "add yalnız adresi kaydeder; göndermez.",
        i: "“Ekle” sözcüğünün İngilizcesi.",
        t: [[0, ["push"], "Göndermek ayrı bir komuttur."]],
      },
      {
        s: "İlk göndermede dalları eşleştir.",
        k: [`git remote add origin ${ADRES}`, "git push ___ origin main"],
        a: [["-u", "--set-upstream"]],
        once: ILK,
        n: "-u, --set-upstream seçeneğinin kısasıdır.",
        i: "“Upstream” sözcüğünün ilk harfi.",
        t: [[0, ["-m"], "-m commit iletisi içindir."]],
      },
      {
        s: "Uzak deponun adresini gör.",
        k: ["git remote ___"],
        a: [["-v", "--verbose"]],
        once: [...ILK, `git remote add origin ${ADRES}`],
        n: "-v ayrıntılı yazdırır.",
        i: "“Verbose” (ayrıntılı) sözcüğünün ilk harfi.",
        t: [[0, ["-a"], "git branch'te vardır, git remote'ta yoktur."]],
      },
    ],
    kaynaklar: [
      kitap("Git-Basics-Working-with-Remotes", "Working with Remotes"),
      git("git-remote", "git remote"),
    ],
  }),
  ders("g04-reddedilen-push", {
    neden:
      "“rejected” yazısını görünce arkadaşının işini silmeden kendi işini gönderirsin.",
    nerede: "Aynı dala birden çok kişinin gönderdiği projelerde.",
    hedefler: [
      "Push'un neden reddedildiğini iletiden okur.",
      "Çekip birleştirerek yeniden gönderir.",
      "Zorla göndermenin neyi silebileceğini açıklar.",
    ],
    on: ["g04-fetch-ve-pull"],
    sure: 25,
    zorluk: 4,
    giris: [
      ornek(
        "Git neden reddeder?",
        "Deniz senden önce gönderdi. Senin geçmişinde onun commit'i yok; Git kabul etse onunki kaybolurdu. “fetch first” sözü “önce onu al” demektir.",
        ["git push"],
        [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz'in dosyası"] },
          "echo 'Ada' > ada.txt",
          "git add .",
          "git commit -m 'Ada dosyası'",
        ],
      ),
      ornek(
        "Çek, birleştir, gönder",
        "--no-rebase iki geçmişi birleştirme commit'iyle bağlar. Sonra gönderme kabul edilir.",
        ["git pull --no-rebase", "git log --oneline", "git push"],
        [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz'in dosyası"] },
          "echo 'Ada' > ada.txt",
          "git add .",
          "git commit -m 'Ada dosyası'",
        ],
      ),
      bolum(
        "Reddin üç nedeni",
        "İletinin parantez içi ne yapacağını söyler.",
        tablo(
          ["İleti", "Anlamı", "Çözüm"],
          [
            "(fetch first)",
            "Uzakta hiç görmediğin commit var",
            "git pull --no-rebase, sonra git push",
          ],
          [
            "(non-fast-forward)",
            "Gördün ama henüz birleştirmedin",
            "git merge ya da git pull --no-rebase",
          ],
          [
            "has no upstream branch",
            "Dalın eşi yok",
            "git push -u origin dal-adı",
          ],
        ),
      ),
    ],
    ayrinti: [
      bolum("Neden --force değil?", [
        "git push --force uzaktaki dalı seninkiyle değiştirir. Deniz'in commit'i uzak depodan silinir; Deniz fark etmezse işi kaybolabilir.",
        "Yalnız kendi kullandığın bir dalda rebase yaptıysan daha dikkatli bir yol olan --force-with-lease vardır: sen görmeden biri göndermişse durur. Ortak dalda ikisini de kullanma. Sanal depo zorla göndermez.",
      ]),
      ornek(
        "Yeni dalı ilk kez gönder",
        "Bu bir ret değil, eksik eşleştirmedir. Git gereken komutu kendisi yazar.",
        ["git push", "git push -u origin arama"],
        [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          "git switch -c arama",
        ],
      ),
    ],
    terimler: [
      [
        "reddedilen gönderme",
        "rejected push",
        "Uzak dalda sende olmayan commit bulunduğu için kabul edilmeyen push.",
      ],
      [
        "zorla gönderme",
        "force push",
        "Uzak dalı yerel dalla değiştiren, commit silebilen gönderme.",
      ],
    ],
    hatalar: [
      [
        "Ret görünce --force yazmak.",
        "Arkadaşının commit'lerini uzak depodan siler.",
        "Önce git pull --no-rebase ile birleştir.",
      ],
      [
        "Birleştirdikten sonra göndermeyi unutmak.",
        "Birleştirme commit'i yalnız bilgisayarında kalır.",
        "git status “ahead” diyorsa git push yaz.",
      ],
    ],
    gercek: [
      "Ekipler main dalını koruma altına alır: GitHub ayarlarında zorla gönderme kapatılır ve değişiklikler yalnız pull request ile girer.",
    ],
    kavram: [
      kv(
        "Push reddedildi: (fetch first). İlk ne yaparsın?",
        "Uzaktaki commit'leri çekerim",
        {
          "--force ile gönderirim": "Başkasının işini silebilirsin.",
          "Depoyu silip yeniden kurarım": "Kendi işini kaybedersin.",
          "Commit'imi silerim": "Sorun senin commit'in değil, eksik olan.",
        },
        "İleti “önce getir” diyor.",
        "Parantezin içindeki sözü çevir.",
      ),
      kv(
        "Git neden reddetmeyi seçer?",
        "Kabul etseydi uzaktaki commit kaybolabilirdi",
        {
          "İnternet yavaş olduğu için": "O durumda bağlantı hatası görürsün.",
          "Dosyan büyük olduğu için": "İleti dosya boyundan söz etmiyor.",
          "Parolan yanlış olduğu için":
            "O zaman kimlik doğrulama hatası çıkar.",
        },
        "Ret, veri kaybına karşı bir korumadır.",
        "Uzak dal seninkiyle değiştirilse ne olurdu?",
      ),
      kv(
        "“has no upstream branch” ne anlama gelir?",
        "Dalın uzakta eşi henüz yok",
        {
          "İnternet kesik": "Git bu iletiyi bağlanmadan da verir.",
          "Dal silindi": "Dal yerelde duruyor.",
          "Çakışma var": "Çakışma birleştirmede çıkar.",
        },
        "git push -u origin dal-adı eşi oluşturur.",
        "-u neyi sağlıyordu?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda uzak depodaki main'de kaç commit vardır?",
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz"] },
          "echo 'a' > ada.txt",
          "git add .",
          "git commit -m 'Ada'",
        ],
        b: ["git push", "git pull --no-rebase", "git push"],
        a: "Uzaktaki commit",
        o: "uzak",
        n: "İlk sayfa, Deniz, Ada ve birleştirme: 4.",
        i: "İlk push reddedildi; pull bir birleştirme commit'i ekledi.",
        t: [[3, "pull --no-rebase bir birleştirme commit'i de oluşturur."]],
      },
      {
        s: "Sonunda uzak depodaki main'de kaç commit vardır?",
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz"] },
          "echo 'a' > ada.txt",
          "git add .",
          "git commit -m 'Ada'",
        ],
        b: ["git push"],
        a: "Uzaktaki commit",
        o: "uzak",
        n: "Gönderme reddedildi; uzakta İlk sayfa ve Deniz var: 2.",
        i: "Reddedilen push uzak depoyu değiştirir mi?",
        t: [[3, "Ada commit'i reddedildi, uzakta yok."]],
      },
      {
        s: "Reddedilen gönderimi rebase ile çözdün. Uzaktaki main'de kaç commit vardır?",
        once: [
          ...BAGLI,
          { arkadas: ["deniz.txt", "Selam\n", "Deniz"] },
          "echo 'a' > ada.txt",
          "git add .",
          "git commit -m 'Ada'",
        ],
        b: ["git push", "git pull --rebase", "git push"],
        a: "Uzaktaki commit",
        o: "uzak",
        n: "Ada commit'i Deniz'in üstüne taşındı, birleştirme commit'i oluşmadı: İlk sayfa, Deniz, Ada, 3.",
        i: "pull --rebase geçmişe birleştirme commit'i ekler mi?",
        t: [
          [4, "Birleştirme commit'i yalnız merge yolunda oluşur."],
          [2, "İkinci push kabul edildi; Ada da uzakta."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Uzaktaki commit'i birleştirerek al, sonra gönder.",
        k: ["git ___ --no-rebase", "git push"],
        a: [["pull"]],
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz"] },
          "echo 'a' > ada.txt",
          "git add .",
          "git commit -m 'Ada'",
        ],
        n: "pull, getirme ile birleştirmeyi birlikte yapar.",
        i: "“Çek” sözcüğünün İngilizcesi.",
        t: [[0, ["fetch"], "fetch yalnız getirir; birleştirmez."]],
      },
      {
        s: "Yeni dalı uzakta eşiyle birlikte oluştur.",
        k: ["git push -u origin ___"],
        a: [["arama"]],
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          "git switch -c arama",
        ],
        n: "Bulunduğun dalın adını yazarsın.",
        i: "Bulunduğun dal: arama.",
        t: [[0, ["main"], "Bu, arama dalını göndermez."]],
      },
      {
        s: "Getirdiğin ama birleştirmediğin uzak dalı kendi dalına kat.",
        k: ["git fetch", "git merge ___"],
        a: [["origin/main"]],
        once: [
          ...ILK,
          `git remote add origin ${ADRES}`,
          "git push -u origin main",
          { arkadas: ["deniz.txt", "Selam\n", "Deniz"] },
        ],
        n: "origin/main, uzak dalın son getirilen hâlidir.",
        i: "Uzak izleme dalının tam adı.",
        t: [[0, ["main"], "main kendisiyle birleşmez."]],
      },
    ],
    kaynaklar: [
      git("git-push", "git push, fast-forward notu"),
      github(
        "get-started/using-git/dealing-with-non-fast-forward-errors",
        "Dealing with non-fast-forward errors",
      ),
    ],
  }),
);
