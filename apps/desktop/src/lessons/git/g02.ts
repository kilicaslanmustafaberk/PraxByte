/** G02 Geri dönüş: kaydedilmemiş ve kaydedilmiş değişikliği geri alma. */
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

const UCLU = [
  ...ILK,
  "echo 'İki' >> sayfa.txt",
  "git commit -am 'İkinci satır'",
  "echo 'Üç' >> sayfa.txt",
  "git commit -am 'Üçüncü satır'",
];

export const LESSONS = dersler(
  ders("g02-degisikligi-geri-al", {
    neden:
      "Bozduğun dosyayı son kaydedilen hâline tek komutla döndürürsün; yanlış seçtiğin dosyayı kutudan çıkarırsın.",
    nerede: "Deneme yanılma sırasında, commit yapmadan önce.",
    hedefler: [
      "Dosyayı son kaydedilen hâline döndürür.",
      "Hazırlanan dosyayı içeriğini bozmadan hazırlıktan çıkarır.",
    ],
    on: ["g01-gecmisi-oku"],
    sure: 25,
    zorluk: 2,
    giris: [
      ornek(
        "Dosyayı geri getir",
        "git restore, dosyayı son kaydedilen hâline döndürür. Yaptığın değişiklik silinir ve Git'ten geri getirilemez; önce git diff ile bak. Dosyayı git add ile hazırladıysan son commit'teki değil, hazırladığın hâline döner.",
        ["cat sayfa.txt", "git restore sayfa.txt", "cat sayfa.txt"],
        [...ILK, "echo 'bozuk' > sayfa.txt"],
      ),
      ornek(
        "Kutudan çıkar",
        "--staged dosyayı yalnız hazırlık alanından çıkarır. İçindeki değişiklik dosyada durur.",
        [
          "git status",
          "git restore --staged sayfa.txt",
          "git status",
          "cat sayfa.txt",
        ],
        [...ILK, "echo 'Yeni satır' >> sayfa.txt", "git add sayfa.txt"],
      ),
      bolum(
        "Hangisi neyi değiştirir?",
        "İkisi çok benzer görünür ama biri yazdığını siler, öteki silmez.",
        tablo(
          ["Komut", "Hazırlık alanı", "Dosyadaki değişiklik"],
          ["git restore dosya", "Aynı kalır", "Silinir"],
          ["git restore --staged dosya", "Boşalır", "Durur"],
        ),
      ),
    ],
    ayrinti: [
      ornek(
        "Silinen dosyayı geri getir",
        "Silmek de bir değişikliktir. Commit edilmiş bir dosyayı yanlışlıkla sildiysen aynı komut onu geri getirir.",
        ["rm sayfa.txt", "git status", "git restore sayfa.txt", "ls"],
        ILK,
      ),
      ornek(
        "Daha eski bir hâl",
        "--source ile hangi commit'ten alınacağını söylersin. Geçmiş değişmez; yalnız dosyanın içeriği o hâle gelir.",
        [
          "git restore --source=HEAD~1 sayfa.txt",
          "cat sayfa.txt",
          "git status",
        ],
        [...ILK, "echo 'İki' >> sayfa.txt", "git commit -am 'İkinci satır'"],
      ),
    ],
    terimler: [
      ["geri yüklemek", "restore", "Dosyayı kayıtlı bir hâline döndürmek."],
      [
        "hazırlıktan çıkarmak",
        "unstage",
        "Değişikliği sonraki commit'ten çıkarıp dosyada bırakmak.",
      ],
    ],
    hatalar: [
      [
        "Hazırlıktan çıkarmak isterken --staged yazmayı unutmak.",
        "Düz git restore dosyadaki değişikliği siler.",
        "Önce komutu oku: --staged var mı?",
      ],
      [
        "Hiç commit edilmemiş dosyayı git restore ile beklemek.",
        "Git'in kaydetmediği dosyanın eski hâli yoktur.",
        "Önemli dosyayı erken commit et.",
      ],
    ],
    gercek: [
      "Bir denemeye başlamadan önce commit yaparsan denemen kötü giderse iki saniyede temiz hâle dönersin.",
    ],
    kavram: [
      kv(
        "Yazdıklarını kaybetmeden dosyayı sonraki commit'ten çıkarmak istiyorsun. Hangisi?",
        "git restore --staged dosya",
        {
          "git restore dosya": "Hazırlanmamış değişikliği siler.",
          "rm dosya": "Dosyayı siler.",
          "git commit dosya": "Çıkarmaz, kaydeder.",
        },
        "--staged yalnız hazırlık alanına dokunur.",
        "Hangi seçenek hazırlık alanını anlatıyordu?",
      ),
      kv(
        "git restore sayfa.txt sonrasında silinen değişiklik Git'ten geri gelir mi?",
        "Gelmez, çünkü hiç kaydedilmemişti",
        {
          "git log ile gelir": "log yalnız commit'leri gösterir.",
          "git push ile gelir": "push gönderir, getirmez.",
          "Kendiliğinden gelir": "Git kaydedilmemiş değişikliği saklamaz.",
        },
        "Git yalnız kaydettiğini geri getirir.",
        "Değişiklik bir commit'te var mıydı?",
      ),
      kv(
        "Commit edilmiş bir dosyayı yanlışlıkla sildin. Ne yaparsın?",
        "git restore ile geri getiririm",
        {
          "Baştan yazarım": "Git'te kayıtlı hâli duruyor.",
          "git init çalıştırırım": "Yeni depo açmak dosyayı getirmez.",
          "git add ile geri alırım":
            "add, silinmeyi sonraki commit'e hazırlar.",
        },
        "Son commit'teki hâl depoda durur.",
        "Kayıtlı hâl nerede?",
      ),
    ],
    olcu: [
      {
        s: "Başta sayfa.txt commit edilmişti. Sonunda kaç hazır dosya kalır?",
        once: ILK,
        b: [
          "echo 'x' >> sayfa.txt",
          "echo 'y' > yeni.txt",
          "git add .",
          "git restore --staged sayfa.txt",
        ],
        a: "Hazır dosya",
        o: "hazir",
        n: "İki dosya hazırlandı, biri çıkarıldı: 1.",
        i: "Hazırlananlardan çıkarılanı düş.",
        t: [
          [2, "sayfa.txt hazırlıktan çıkarıldı."],
          [0, "yeni.txt hâlâ hazır."],
        ],
      },
      {
        s: "Başta sayfa.txt commit edilmişti. Sonunda değişmiş görünen kaç dosya vardır?",
        once: ILK,
        b: ["echo 'x' >> sayfa.txt", "git restore sayfa.txt"],
        a: "Değişmiş dosya",
        o: "degisen",
        n: "Dosya son commit'teki hâline döndü: 0.",
        i: "restore sonrasında dosya neye eşit?",
        t: [[1, "restore değişikliği sildi; fark kalmadı."]],
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Hepsi commit edilmiş dosyaların tümü silindi, biri geri getirildi. Silinmiş görünen kaç dosya kalır?",
          once: [
            "git init",
            ...Array.from(
              { length: n },
              (_, i) => `echo '${i + 1}' > d${i + 1}.txt`,
            ),
            "git add .",
            "git commit -m 'Dosyalar'",
          ],
          b: [
            ...Array.from({ length: n }, (_, i) => `rm d${i + 1}.txt`),
            "git restore d1.txt",
          ],
          a: "Silinmiş dosya",
          o: "degisen" as const,
          n: `${n} dosya silindi, biri geri geldi: ${n - 1}.`,
          i: "Silinenlerden geri gelen dosyayı çıkar.",
          t: [[n, "d1.txt geri getirildi."]] as [number, string][],
        };
      },
    ],
    bosluk: [
      {
        s: "sayfa.txt dosyasını son kaydedilen hâline döndür.",
        k: ["git ___ sayfa.txt"],
        a: [["restore", "checkout --", "checkout"]],
        once: [...ILK, "echo 'bozuk' > sayfa.txt"],
        n: "restore, “geri yükle” demektir. Eski kaynaklarda aynı iş git checkout -- sayfa.txt ile anlatılır.",
        i: "“Geri yükle” sözcüğünün İngilizcesi.",
        t: [
          [0, ["revert"], "revert bir commit'i geri alır, dosyayı değil."],
          [0, ["undo"], "Git'te undo adlı bir komut yoktur."],
        ],
      },
      {
        s: "Dosyayı hazırlıktan çıkar, yazdıkların dosyada kalsın.",
        k: ["git restore ___ sayfa.txt"],
        a: [["--staged", "-S"]],
        once: [...ILK, "echo 'yeni' >> sayfa.txt", "git add sayfa.txt"],
        n: "--staged hazırlık alanını hedefler.",
        i: "“Hazırlanmış” sözcüğünün İngilizcesi.",
        t: [
          [
            0,
            ["--cached"],
            "git rm'de --cached, git restore'da --staged yazılır.",
          ],
        ],
      },
      {
        s: "Dosyayı bir önceki commit'teki hâline getir.",
        k: ["git restore --source=___ sayfa.txt"],
        a: [["HEAD~1", "HEAD~", "HEAD^"]],
        once: [...ILK, "echo 'b' >> sayfa.txt", "git commit -am 'b'"],
        n: "HEAD~1 bir önceki commit'tir.",
        i: "Bir önceki commit'i gösterir.",
        t: [[0, ["HEAD"], "HEAD şu anki commit'tir; dosya değişmez."]],
      },
    ],
    kaynaklar: [
      git("git-restore", "git restore"),
      kitap("Git-Basics-Undoing-Things", "Undoing Things"),
    ],
  }),
  ders("g02-commiti-geri-al", {
    neden:
      "Hatalı commit dünyanın sonu değildir. Paylaşılmış mı, paylaşılmamış mı sorusuna göre doğru geri alma yolunu seçersin.",
    nerede: "Yanlış ileti, unutulan dosya, yayını bozan değişiklik.",
    hedefler: [
      "Paylaşılmış commit'i git revert ile geri alır.",
      "Paylaşılmamış commit'te amend ve reset kullanır.",
    ],
    on: ["g02-degisikligi-geri-al"],
    sure: 35,
    zorluk: 3,
    giris: [
      ornek(
        "Güvenli yol: revert",
        "git revert eski commit'i silmez; onun tersini yapan yeni bir commit ekler. Geçmiş bozulmadığı için başkalarıyla paylaştığın commit'te bunu kullan. --no-edit hazır iletiyi kabul eder.",
        ["git revert --no-edit HEAD", "cat sayfa.txt", "git log --oneline"],
        UCLU,
      ),
      ornek(
        "Son iletiyi düzelt: amend",
        "Son commit'i henüz göndermediysen --amend onu yenisiyle değiştirir. Kimlik değişir, çünkü artık başka bir commit'tir. Unuttuğun dosyayı önce git add edersen o da girer.",
        [
          "git log --oneline -1",
          "git commit --amend -m 'Üçüncü satırı ekle'",
          "git log --oneline",
        ],
        UCLU,
      ),
      ornek(
        "Commit'i kaldır, işi koru: reset",
        "git reset HEAD~1 dalı bir commit geri alır; dosyandaki değişiklik durur. Commit'i yanlış böldüysen bununla yeniden yaparsın.",
        ["git reset HEAD~1", "git log --oneline", "cat sayfa.txt"],
        UCLU,
      ),
    ],
    ayrinti: [
      bolum(
        "reset'in üç kipi",
        "Üçü de dalı geriye taşır; farkları neyi yanında götürdükleridir. --hard kaydedilmemiş işi siler, dikkatle kullan.",
        tablo(
          ["Kip", "Hazırlık alanı", "Dosyaların"],
          ["--soft", "Değişiklik hazır kalır", "Aynı kalır"],
          ["--mixed (varsayılan)", "Boşalır", "Aynı kalır"],
          ["--hard", "Boşalır", "Eski hâle döner, değişiklik silinir"],
        ),
      ),
      ornek(
        "--hard ne yapar?",
        "Commit de, dosyadaki satır da gitti. Gerçek Git'te commit edilmiş iş bir süre git reflog ile bulunabilir; hiç commit edilmemiş iş bulunamaz.",
        ["git reset --hard HEAD~1", "cat sayfa.txt", "git status"],
        UCLU,
      ),
    ],
    terimler: [
      [
        "tersini kaydetmek",
        "revert",
        "Eski commit'in etkisini kaldıran yeni bir commit eklemek.",
      ],
      ["sıfırlamak", "reset", "Dalı daha eski bir commit'e taşımak."],
      [
        "son commit'i yenilemek",
        "amend",
        "Son commit'i düzeltilmiş hâliyle değiştirmek.",
      ],
    ],
    hatalar: [
      [
        "Gönderilmiş commit'te reset ya da amend kullanmak.",
        "Arkadaşlarında eski commit durur; geçmişler ayrışır.",
        "Paylaşılmış commit için git revert kullan.",
      ],
      [
        "Denemek için git reset --hard yazmak.",
        "Kaydedilmemiş değişiklikleri sorar mı diye beklersin; sormaz, siler.",
        "Önce git status; değişiklik varsa commit et.",
      ],
    ],
    gercek: [
      "Yayındaki siteyi bozan commit bulununca ekip önce git revert ile geri alır, siteyi çalışır hâle getirir, sonra nedenini araştırır.",
    ],
    kavram: [
      kv(
        "Hatalı commit'i dün herkesle paylaştın. Hangisini kullanırsın?",
        "git revert",
        {
          "git reset --hard":
            "Geçmişi geri sarar; arkadaşlarının geçmişiyle ayrışır.",
          "git commit --amend":
            "Son commit'i değiştirir; paylaşılmış commit'te sorun çıkarır.",
          "git init": "Yeni depo açar, hatayı düzeltmez.",
        },
        "revert geçmişi silmez, tersini ekler.",
        "Hangisi geçmişe yalnız ekleme yapar?",
      ),
      kv(
        "Az önceki commit'in iletisinde yazım yanlışı var, henüz push yapmadın. Ne yaparsın?",
        'git commit --amend -m "Doğru ileti"',
        {
          "git revert HEAD": "İletiyi değil, yaptığın işi geri alır.",
          "Depoyu silip yeniden başlarım": "Bütün geçmişi kaybedersin.",
          "git push": "Yanlış iletiyi herkese gönderir.",
        },
        "Gönderilmemiş son commit güvenle yenilenebilir.",
        "Son commit'i yenileyen seçenek hangisi?",
      ),
      kv(
        "git reset --hard HEAD~1 ile git reset HEAD~1 arasındaki fark nedir?",
        "--hard dosyalardaki değişikliği de siler",
        {
          "Fark yoktur": "Biri dosyalarını değiştirir, öteki değiştirmez.",
          "--hard iki commit geri gider": "Kaç adım gidileceğini ~1 belirler.",
          "--hard uzak depoyu da değiştirir":
            "reset yalnız kendi deponu etkiler.",
        },
        "Varsayılan kip dosyalara dokunmaz.",
        "Tabloda son sütuna bak.",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 2);
        return {
          s: "Depoda başta 3 commit vardı. Sonunda geçmişte kaç commit olur?",
          once: UCLU,
          b: Array.from({ length: n }, () => "git revert --no-edit HEAD"),
          a: "Commit sayısı",
          o: "commit" as const,
          n: `Her revert yeni bir commit ekler: 3 + ${n} = ${3 + n}.`,
          i: "revert siler mi, ekler mi?",
          t: [[3 - n, "revert commit silmez, tersini ekler."]] as [
            number,
            string,
          ][],
        };
      },
      (r) => {
        const n = int(r, 1, 2);
        return {
          s: "Depoda başta 3 commit vardı. Sonunda geçmişte kaç commit olur?",
          once: UCLU,
          b: [`git reset HEAD~${n}`],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `Dal ${n} commit geri gitti: 3 − ${n} = ${3 - n}.`,
          i: "~ işaretinden sonraki sayı kaç adım geri gidileceğini söyler.",
          t: [
            [3 + n, "reset commit eklemez, dalı geri taşır."],
            [3, "reset dalın gösterdiği commit'i değiştirir."],
          ] as [number, string][],
        };
      },
      {
        s: "Depoda başta 3 commit vardı. Sonunda geçmişte kaç commit olur?",
        once: UCLU,
        b: [
          "echo 'Dört' >> sayfa.txt",
          "git add sayfa.txt",
          "git commit --amend -m 'Üç ve dört'",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "--amend yeni commit eklemez, sonuncunun yerine geçer: 3.",
        i: "amend eklemek mi, değiştirmek mi?",
        t: [[4, "--amend son commit'in yerine geçer."]],
      },
    ],
    bosluk: [
      {
        s: "Son commit'in tersini yapan yeni bir commit ekle.",
        k: ["git ___ --no-edit HEAD"],
        a: [["revert"]],
        once: UCLU,
        n: "revert geçmişi bozmadan geri alır.",
        i: "“Eski hâline döndür” anlamında, r ile başlar; reset değil.",
        t: [
          [
            0,
            ["reset"],
            "reset geçmişten commit çıkarır, yeni commit eklemez.",
          ],
          [0, ["restore"], "restore dosya geri getirir."],
        ],
      },
      {
        s: "Göndermediğin son commit'in iletisini düzelt.",
        k: ["git commit ___ -m 'Doğru ileti'"],
        a: [["--amend"]],
        once: UCLU,
        n: "amend, “düzelt” demektir.",
        i: "“Düzelt, değiştir” anlamında, a ile başlar.",
        t: [[0, ["--edit"], "Son commit'i yenileyen seçenek --amend'dir."]],
      },
      {
        s: "Son commit'i kaldır; değişiklik hazırlık alanında dursun.",
        k: ["git reset ___ HEAD~1"],
        a: [["--soft"]],
        once: UCLU,
        n: "--soft yalnız dalı geri taşır.",
        i: "En yumuşak kip.",
        t: [
          [0, ["--hard"], "--hard değişikliği siler."],
          [
            0,
            ["--mixed"],
            "--mixed değişikliği dosyada bırakır ama hazırlıktan çıkarır.",
          ],
        ],
      },
    ],
    kaynaklar: [
      git("git-revert", "git revert"),
      git("git-reset", "git reset"),
      git("git-commit", "git commit"),
      kitap("Git-Tools-Reset-Demystified", "Reset Demystified"),
    ],
  }),
  ders("g02-reset-kipleri", {
    neden:
      "git reset'in hangi kipinin yazdıklarını koruduğunu, hangisinin sildiğini bilirsin; işini yanlışlıkla kaybetmezsin.",
    nerede: "Gönderilmemiş commit'leri yeniden düzenlerken.",
    hedefler: [
      "soft, mixed ve hard kiplerinin farkını söyler.",
      "Veri silebilen komuttan önce durumu denetler.",
    ],
    on: ["g02-commiti-geri-al"],
    sure: 30,
    zorluk: 3,
    giris: [
      ornek(
        "--soft: yalnız commit gider",
        "Dal bir commit geriye gider; değişiklik hazırlık alanında durur. İki küçük commit'i tek commit yapmak için uygundur.",
        [
          "git reset --soft HEAD~1",
          "git status",
          "git commit -m 'Üçüncü satır, yeni ileti'",
        ],
        UCLU,
      ),
      ornek(
        "--mixed: commit ve hazırlık gider",
        "Seçenek yazmazsan bu kip çalışır. Dosyandaki satır durur ama yeniden seçmen gerekir.",
        ["git reset HEAD~1", "git status", "cat sayfa.txt"],
        UCLU,
      ),
      ornek(
        "--hard: dosyadaki satır da gider",
        "Üç yer de eski commit'e eşitlenir. Git soru sormaz. Kaydedilmemiş değişiklik varsa o da silinir ve Git onu geri getiremez.",
        ["git reset --hard HEAD~1", "git status", "cat sayfa.txt"],
        UCLU,
      ),
    ],
    ayrinti: [
      bolum(
        "Karar tablosu",
        "Ne istediğini cümleyle söyle, sonra komutu seç.",
        tablo(
          ["İstediğin", "Komut", "Veri siler mi?"],
          [
            "Son commit'in iletisini düzeltmek",
            "git commit --amend -m",
            "Hayır",
          ],
          ["Commit'i bozup yeniden bölmek", "git reset HEAD~1", "Hayır"],
          ["Paylaşılmış commit'i geri almak", "git revert", "Hayır"],
          [
            "Her şeyi eski commit'e döndürmek",
            "git reset --hard",
            "Evet: kaydedilmemiş iş",
          ],
        ),
      ),
      ornek(
        "--hard'dan önce kimliği not al",
        "Commit edilmiş iş hemen yok olmaz. Kimliğini biliyorsan aynı komutla geri dönebilirsin. Gerçek Git'te kimliği git reflog ile de bulursun; ama bu, hiç commit edilmemiş iş için çalışmaz.",
        [
          "git log --oneline -1",
          "git branch yedek",
          "git reset --hard HEAD~1",
          "git reset --hard yedek",
          "cat sayfa.txt",
        ],
        UCLU,
      ),
    ],
    terimler: [
      [
        "yumuşak sıfırlama",
        "soft reset",
        "Yalnız dalı taşır; değişiklikler hazır kalır.",
      ],
      [
        "sert sıfırlama",
        "hard reset",
        "Dalı, hazırlık alanını ve dosyaları birlikte eski hâle getirir.",
      ],
      [
        "başvuru günlüğü",
        "reflog",
        "Gerçek Git'te HEAD konumunun son yerlerini tutan yerel liste.",
      ],
    ],
    hatalar: [
      [
        "“Geri al” demek için hemen --hard yazmak.",
        "İzlenen dosyalardaki kaydedilmemiş değişiklikleri de siler. Git'e hiç eklenmemiş yeni dosyalar yerinde kalır.",
        "Önce git status; değişiklik varsa commit et ya da kenara koy.",
      ],
      [
        "Gönderilmiş commit'i reset ile kaldırmak.",
        "Uzak depoda ve arkadaşlarında durur; push reddedilir.",
        "Commit'i gönderdiysen reset yerine git revert yaz; geçmiş bozulmaz.",
      ],
    ],
    gercek: [
      "Deneyimli geliştirici, riskli bir işlemden önce git branch yedek yazar. Bir saniye sürer ve geri dönüşü kesin kılar.",
    ],
    kavram: [
      kv(
        "Hangi komut kaydedilmemiş yazdıklarını silebilir?",
        "git reset --hard",
        {
          "git reset --soft HEAD~1": "Dosyalara ve hazırlığa dokunmaz.",
          "git status": "Yalnız bilgi verir.",
          "git reset HEAD~1": "Dosyadaki satırlar durur.",
        },
        "--hard dosyaları da eski hâle getirir.",
        "“Sert” anlamına gelen seçenek hangisi?",
      ),
      kv(
        "Son iki commit'i tek commit yapmak istiyorsun, henüz göndermedin. Hangisi uygun?",
        "git reset --soft HEAD~2, sonra commit",
        {
          "git reset --hard HEAD~2": "Yazdıklarını siler.",
          "git revert HEAD~2": "Tersini yapan yeni bir commit ekler.",
          "git push": "Commit'leri birleştirmez, gönderir.",
        },
        "Değişiklikler hazır kalır; tek commit yeter.",
        "Hangi kip değişikliği hazır bırakır?",
      ),
      kv(
        "--hard'dan hemen önce en güvenli adım hangisi?",
        "Şu anki commit'e bir yedek dal açmak",
        {
          "Terminali kapatmak": "Hiçbir şeyi korumaz.",
          "git init yazmak": "Var olan depoyu yedeklemez.",
          ".git klasörünü silmek": "Bütün geçmişi yok eder.",
        },
        "Dal, commit'e verilmiş kalıcı bir addır.",
        "Commit'i sonradan bulmanı ne sağlar?",
      ),
    ],
    olcu: [
      {
        s: "Başta üç commit var. Sonunda kaç hazır dosya olur?",
        once: UCLU,
        b: ["git reset --soft HEAD~2"],
        a: "Hazır dosya",
        o: "hazir",
        n: "İki commit de aynı dosyayı değiştirmişti; değişiklik tek dosyada hazır: 1.",
        i: "Commit değil, dosya say.",
        t: [
          [2, "İki commit vardı ama ikisi de sayfa.txt dosyasındaydı."],
          [0, "--soft hazırlık alanını boşaltmaz."],
        ],
      },
      {
        s: "Başta üç commit var. Sonunda değişmiş görünen kaç dosya olur?",
        once: UCLU,
        b: ["echo 'Dört' >> sayfa.txt", "git reset --hard HEAD~1"],
        a: "Değişmiş dosya",
        o: "degisen",
        n: "--hard dosyayı da eski commit'e eşitledi: 0.",
        i: "--hard'dan sonra dosya neye eşit?",
        t: [[1, "Kaydedilmemiş satır da silindi."]],
      },
      {
        s: "Başta üç commit var. Sonunda bulunduğun dalda kaç commit olur?",
        once: UCLU,
        b: [
          "git branch yedek",
          "git reset --hard HEAD~2",
          "git reset --hard yedek",
        ],
        a: "Commit",
        o: "commit",
        n: "yedek üçüncü commit'i tutuyordu; dal oraya döndü: 3.",
        i: "yedek hangi commit'i gösteriyor?",
        t: [[1, "Son komut dalı yeniden ileri taşıdı."]],
      },
    ],
    bosluk: [
      {
        s: "Son commit'i kaldır, değişiklik hazır kalsın.",
        k: ["git reset ___ HEAD~1"],
        a: [["--soft"]],
        once: UCLU,
        n: "--soft yalnız dalı taşır.",
        i: "“Yumuşak” sözcüğünün İngilizcesi.",
        t: [
          [0, ["--hard"], "--hard yazdığın satırı da siler."],
          [0, ["--mixed"], "--mixed hazırlık alanını boşaltır."],
        ],
      },
      {
        s: "Riskli komuttan önce bu commit'e bir ad ver.",
        k: ["git ___ yedek", "git reset --hard HEAD~1"],
        a: [["branch"]],
        once: UCLU,
        n: "git branch ad, dalı açar ama ona geçmez.",
        i: "Dal açan komut; -c gerekmez.",
        t: [
          [
            0,
            ["switch -c"],
            "Bu, yedek dalına geçer; sonra yedeği geri taşırsın.",
          ],
        ],
      },
      {
        s: "Hazırlık alanını boşalt, dosyalar aynı kalsın.",
        k: ["git ___"],
        a: [["reset", "reset HEAD", "restore --staged .", "reset --mixed"]],
        once: [...ILK, "echo 'x' >> sayfa.txt", "git add ."],
        n: "Seçeneksiz reset, --mixed demektir.",
        i: "Bu dersin komutu, seçeneksiz.",
        t: [[0, ["reset --hard"], "Yazdığın satır da silinir."]],
      },
    ],
    kaynaklar: [
      git("git-reset", "git reset"),
      kitap("Git-Tools-Reset-Demystified", "Reset Demystified"),
    ],
  }),
  ders("g02-stash", {
    neden:
      "Yarım işin varken acil bir düzeltme gelince işini kaybetmeden kenara koyar, sonra kaldığın yerden sürdürürsün.",
    nerede:
      "Dal değiştirmen gerektiğinde ve git pull yerel değişiklik yüzünden durduğunda.",
    hedefler: [
      "Değişikliği git stash ile kenara koyar ve geri getirir.",
      "Yeni dosyanın neden kenara gitmediğini açıklar.",
    ],
    on: ["g02-degisikligi-geri-al"],
    sure: 25,
    zorluk: 3,
    giris: [
      ornek(
        "Kenara koy",
        "git stash izlenen dosyalardaki değişikliği kenara koyar ve klasörü son commit'e döndürür. Masanı boşaltıp kâğıtları çekmeceye koymak gibidir.",
        ["git stash", "git status", "cat sayfa.txt"],
        [...ILK, "echo 'Yarım iş' >> sayfa.txt"],
      ),
      ornek(
        "Geri getir",
        "git stash pop en üstteki işi geri getirir ve çekmeceden çıkarır.",
        ["git stash list", "git stash pop", "cat sayfa.txt"],
        [...ILK, "echo 'Yarım iş' >> sayfa.txt", "git stash"],
      ),
      ornek(
        "Notla koy",
        "Birkaç iş biriktiğinde hangisinin ne olduğunu unutursun. push -m ile kısa bir not yaz. En yeni iş her zaman stash@{0} olur.",
        [
          "git stash push -m 'Başlık denemesi'",
          "echo 'Alt bilgi' >> sayfa.txt",
          "git stash push -m 'Alt bilgi'",
          "git stash list",
        ],
        [...ILK, "echo 'Başlık' >> sayfa.txt"],
      ),
    ],
    ayrinti: [
      ornek(
        "Yeni dosya kenara gitmez",
        "Git'in henüz izlemediği dosya klasörde kalır. Onu da kaldırmak istiyorsan önce git add yaz. Gerçek Git'te git stash -u da aynı işi görür.",
        ["git stash", "ls", "git status"],
        [...ILK, "echo 'x' >> sayfa.txt", "echo 'yeni' > not.txt"],
      ),
      bolum(
        "pop mu, apply mı, drop mu?",
        "Üçü de listedeki bir işle çalışır.",
        tablo(
          ["Komut", "İşi getirir", "Listeden siler"],
          ["git stash pop", "Evet", "Evet"],
          ["git stash apply", "Evet", "Hayır"],
          ["git stash drop", "Hayır", "Evet, iş kaybolur"],
        ),
      ),
    ],
    terimler: [
      [
        "kenara koymak",
        "stash",
        "Kaydedilmemiş değişikliği commit yapmadan saklayıp klasörü temizlemek.",
      ],
      [
        "yığın",
        "stack",
        "En son konanın en önce alındığı liste; stash böyle çalışır.",
      ],
    ],
    hatalar: [
      [
        "Kenardaki işi haftalarca unutmak.",
        "Listede ne olduğu anlaşılmayan işler birikir.",
        "Uzun sürecek işi ayrı dalda commit et; stash kısa molalar içindir.",
      ],
      [
        "git stash drop'u “listeye bak” sanmak.",
        "drop, işi siler.",
        "Bakmak için git stash list yaz.",
      ],
    ],
    gercek: [
      "Destek hattından “ödeme sayfası açılmıyor” iletisi geldiğinde geliştirici önce git stash yazar, hatayı düzeltir, sonra git stash pop ile işine döner.",
    ],
    kavram: [
      kv(
        "git stash hangi değişiklikleri kenara koyar?",
        "İzlenen dosyalardaki kaydedilmemiş değişiklikleri",
        {
          "Bütün geçmişi": "Commit'lere dokunmaz.",
          "Yalnız yeni dosyaları": "Yeni, izlenmeyen dosyalar klasörde kalır.",
          "Uzak depodaki değişiklikleri": "Yerel bir işlemdir.",
        },
        "İzlenmeyen dosyalar için önce git add gerekir.",
        "Git'in tanıdığı dosyalar hangileri?",
      ),
      kv(
        "Kenardaki işi getirip listede de tutmak istiyorsun. Hangisi?",
        "git stash apply",
        {
          "git stash pop": "Getirir ama listeden çıkarır.",
          "git stash drop": "Getirmeden siler.",
          "git stash list": "Yalnız gösterir.",
        },
        "apply, “uygula” demektir; listeye dokunmaz.",
        "Hangisi hem getirir hem saklar?",
      ),
      kv(
        "Bir haftalık yarım iş için en iyi yer neresidir?",
        "Ayrı bir dalda commit",
        {
          "Stash listesi": "Kısa molalar içindir; kolay unutulur.",
          "Masaüstüne kopya": "Geçmişi ve farkı kaybedersin.",
          "main dalında yarım commit": "Çalışan sürümü bozarsın.",
        },
        "Dal, işi adıyla ve geçmişiyle saklar.",
        "Hangisini uzak depoya da gönderebilirsin?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda kenarda kaç iş kalır?",
        once: ILK,
        b: [
          "echo 'a' >> sayfa.txt",
          "git stash",
          "echo 'b' >> sayfa.txt",
          "git stash",
          "git stash pop",
        ],
        a: "Kenardaki iş",
        o: "zula",
        n: "İki iş kondu, biri geri alındı: 1.",
        i: "pop listeden çıkarır.",
        t: [
          [2, "pop işi listeden de çıkarır."],
          [0, "pop yalnız en üsttekini alır."],
        ],
      },
      {
        s: "Sonunda klasörde kaç dosya görünür?",
        once: ILK,
        b: ["echo 'x' >> sayfa.txt", "echo 'y' > not.txt", "git stash"],
        a: "Dosya",
        o: "dosya",
        n: "sayfa.txt eski hâline döndü, izlenmeyen not.txt yerinde kaldı: 2.",
        i: "not.txt Git'e tanıtılmış mıydı?",
        t: [[1, "İzlenmeyen not.txt kenara gitmez."]],
      },
      {
        s: "Sonunda değişmiş görünen kaç dosya vardır?",
        once: ILK,
        b: ["echo 'x' >> sayfa.txt", "git stash", "git stash apply"],
        a: "Değişmiş dosya",
        o: "degisen",
        n: "apply değişikliği geri getirdi: 1.",
        i: "apply işi getirir mi?",
        t: [[0, "apply değişikliği klasöre geri koyar."]],
      },
    ],
    bosluk: [
      {
        s: "Kenardaki son işi getir ve listeden çıkar.",
        k: ["git stash ___"],
        a: [["pop", "pop stash@{0}", "pop 0"]],
        once: [...ILK, "echo 'x' >> sayfa.txt", "git stash"],
        n: "pop, üstteki işi alıp listeden çıkarır.",
        i: "Yığının üstünden almak için kullanılan üç harfli sözcük.",
        t: [
          [0, ["drop"], "drop işi getirmeden siler."],
          [0, ["apply"], "apply getirir ama listede bırakır."],
        ],
      },
      {
        s: "İşi, ne olduğunu yazarak kenara koy.",
        k: ["git stash push ___ 'Menü denemesi'"],
        a: [["-m", "--message"]],
        once: [...ILK, "echo 'x' >> sayfa.txt"],
        n: "Commit'teki gibi -m ileti demektir.",
        i: "git commit'te de kullandığın seçenek.",
        t: [[0, ["-n"], "Not için -m yazılır."]],
      },
      {
        s: "Kenarda ne beklediğine bak.",
        k: ["git stash ___"],
        a: [["list"]],
        once: [...ILK, "echo 'x' >> sayfa.txt", "git stash"],
        n: "list hiçbir şeyi değiştirmez.",
        i: "“Liste” sözcüğünün İngilizcesi.",
        t: [[0, ["show"], "show tek bir işin özetini verir; liste değildir."]],
      },
    ],
    kaynaklar: [
      git("git-stash", "git stash"),
      kitap("Git-Tools-Stashing-and-Cleaning", "Stashing and Cleaning"),
    ],
  }),
);
