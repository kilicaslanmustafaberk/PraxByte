/** G00 Başlangıç: sürüm denetimi, GitHub ve komut satırı. */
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
  pick,
  tablo,
} from "./ortak.ts";

export const LESSONS = dersler(
  ders("g00-git-nedir", {
    neden:
      "“odev-son”, “odev-son2”, “odev-gercekten-son” klasörlerinden kurtulursun: tek klasörün olur, geçmişteki her hâline dönebilirsin.",
    nerede:
      "Yazılım projelerinin çoğu, ders ödevleri, kitap taslakları, web siteleri.",
    hedefler: [
      "Sürüm denetiminin hangi sorunu çözdüğünü anlatır.",
      "Commit'in dosyaların o andaki kaydı olduğunu söyler.",
    ],
    on: [],
    sure: 15,
    zorluk: 1,
    giris: [
      bolum(
        "Git ne yapar?",
        [
          "Git, bir klasörün zaman içindeki hâllerini saklayan ücretsiz bir programdır. Sen “şimdi kaydet” dersin; Git o andaki bütün dosyaların kaydını tutar. Bu kayda commit denir.",
          "Her commit'in bir kimliği, bir yazarı, bir tarihi ve ne yapıldığını anlatan kısa bir iletisi vardır. Bir commit önceki commit'i gösterir; böylece geçmiş bir zincir olur.",
        ],
        tablo(
          ["Klasör kopyalayarak", "Git ile"],
          ["Aynı dosyanın onlarca kopyası", "Tek klasör, içinde bütün geçmiş"],
          ["Hangisi güncel, belli değil", "Son commit günceldir"],
          ["Neyin değiştiğini gözle ararsın", "git diff satır satır gösterir"],
          [
            "İki kişinin işini elle birleştirirsin",
            "git merge çoğunu kendisi birleştirir",
          ],
        ),
      ),
      ornek(
        "İlk zincir",
        "Aşağıda bir dosya iki kez kaydediliyor. Komutları şimdi ezberleme; sonraki derslerde tek tek göreceksin. Yalnız commit çizgisinin nasıl uzadığına bak.",
        [
          "echo 'Süt' > liste.txt",
          "git add liste.txt",
          "git commit -m 'Listeyi başlat'",
          "echo 'Ekmek' >> liste.txt",
          "git commit -am 'Ekmek ekle'",
          "git log --oneline",
        ],
        ["git init"],
      ),
      bolum(
        "Komut satırı şart mı?",
        "Hayır, düğmeli programlar da var. Ama hepsi arkada aynı komutları çalıştırır. Komutları bilirsen hangi programı kullanırsan kullan ne olduğunu anlarsın; bu yüzden burada komutlarla öğreniyorsun.",
      ),
    ],
    ayrinti: [
      bolum("Git internete bağlı mı?", [
        "Değil. Bütün geçmiş kendi bilgisayarındadır; internetsiz kaydeder, geçmişe bakar, dal açarsın. İnternet yalnız başkalarıyla paylaşırken gerekir.",
      ]),
      bolum(
        "Commit kimliği nedir?",
        "Her commit'in 40 haneli bir kimliği vardır. Git bunu içerikten, iletiden, yazardan, tarihten ve önceki commit'ten hesaplar; biri değişirse kimlik de değişir. Ekranda çoğunlukla ilk 7 hanesi görünür.",
      ),
    ],
    terimler: [
      [
        "sürüm denetimi",
        "version control",
        "Dosyaların zaman içindeki hâllerini saklama işi.",
      ],
      [
        "commit",
        "commit",
        "Dosyaların bir andaki kaydı; iletisi, yazarı ve tarihi vardır.",
      ],
      [
        "geçmiş",
        "history",
        "Birbirini gösteren commit'lerin oluşturduğu zincir.",
      ],
    ],
    hatalar: [
      [
        "Dosyayı kaydetmeyi (Ctrl+S) commit sanmak.",
        "Ctrl+S dosyayı diske yazar; Git'in geçmişine bir şey eklemez.",
        "İş anlamlı bir noktaya gelince commit yap.",
      ],
      [
        "Git ile GitHub'ı aynı şey sanmak.",
        "Git bilgisayarındaki programdır, GitHub ise depoların konduğu bir site.",
        "Git'i GitHub hesabı olmadan da kullanabilirsin.",
      ],
    ],
    gercek: [
      "Bir hata bulunduğunda ekip geçmişe bakar: hangi commit'te bozulmuş, kim ne amaçla değiştirmiş, hemen görülür.",
    ],
    kavram: [
      kv(
        "Commit nedir?",
        "Dosyaların bir andaki kaydı",
        {
          "Dosyayı internete yükleme": "O işin adı push'tur ve sonra gelir.",
          "Dosyanın yedek klasörü":
            "Ayrı bir klasör oluşmaz; kayıt deponun içindedir.",
          "Dosyayı silme komutu": "Commit silmez, kaydeder.",
        },
        "Commit, bütün izlenen dosyaların o andaki hâlini iletisiyle birlikte saklar.",
        "“Şimdi kaydet” deyince ne oluşur?",
      ),
      kv(
        "İnternetin yokken Git ile hangisini yapamazsın?",
        "Arkadaşının yeni commit'ini almak",
        {
          "Commit yapmak": "Commit kendi bilgisayarında oluşur.",
          "Geçmişe bakmak": "Bütün geçmiş bilgisayarındadır.",
          "Eski hâle dönmek": "Eski hâller de bilgisayarındadır.",
        },
        "Yalnız başka bir bilgisayarla alışveriş internet ister.",
        "Hangi iş başka bir bilgisayara dokunuyor?",
      ),
      kv(
        "Ctrl+S ile commit arasındaki fark nedir?",
        "Ctrl+S dosyanın son hâlini yazar, commit geçmişe bir kayıt ekler",
        {
          "Fark yoktur":
            "Dosyayı kaydedince eski hâl kaybolur; commit'ten sonra durur.",
          "Commit dosyayı da kapatır": "Commit açık dosyaya dokunmaz.",
          "Ctrl+S internete gönderir": "Dosya yalnız kendi diskine yazılır.",
        },
        "Diske yazmak son hâli korur; commit önceki hâlleri de korur.",
        "Dünkü hâle hangisiyle dönebilirsin?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu komutlardan sonra geçmişte kaç commit olur?",
          b: [
            ...ILK,
            ...Array.from({ length: n }, (_, i) => [
              `echo 'Satır ${i + 1}' >> sayfa.txt`,
              `git commit -am 'Satır ${i + 1} ekle'`,
            ]).flat(),
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `İlk commit ile sonraki ${n} commit: ${n + 1}.`,
          i: "git commit satırlarını say.",
          t: [[n, "İlk commit'i saymayı unuttun."]] as [number, string][],
        };
      },
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Dosya birkaç kez değişti ama tek commit yapıldı. Geçmişte kaç commit vardır?",
          b: [
            ...ILK,
            ...Array.from(
              { length: n },
              (_, i) => `echo 'Not ${i + 1}' >> sayfa.txt`,
            ),
            "git commit -am 'Notları ekle'",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: "Dosyayı değiştirmek commit oluşturmaz: ilk commit ve notların commit'i, toplam 2.",
          i: "echo satırları yalnız dosyayı değiştirir.",
          t: [
            [
              n + 1,
              "Her değişiklik commit değildir; yalnız git commit kaydeder.",
            ],
          ] as [number, string][],
        };
      },
      (r) => {
        const ad = pick(r, ["not", "liste", "plan"]);
        return {
          s: "Son değişiklikten sonra commit yapılmadı. Geçmişte kaç commit vardır?",
          b: [
            "git init",
            `echo 'bir' > ${ad}.txt`,
            "git add .",
            "git commit -m 'Başla'",
            `echo 'iki' >> ${ad}.txt`,
            "git commit -am 'İkinci satır'",
            `echo 'üç' >> ${ad}.txt`,
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: "Üçüncü satır dosyada durur ama kaydedilmemiştir; geçmişte 2 commit vardır.",
          i: "Son satır hangi komut?",
          t: [[3, "Üçüncü değişiklik commit edilmedi."]] as [number, string][],
        };
      },
    ],
    bosluk: [
      {
        s: "Değişikliği “Fiyatı düzelt” iletisiyle kaydet.",
        k: ["git ___ -am 'Fiyatı düzelt'"],
        a: [["commit"]],
        once: [...ILK, "echo '12 TL' >> sayfa.txt"],
        n: "Kaydeden komut git commit'tir.",
        i: "Kaydın İngilizce adı.",
        t: [
          [0, ["save", "kaydet"], "Git'te kaydetme komutunun adı commit'tir."],
          [0, ["push"], "push başka bilgisayara gönderir; önce kaydetmelisin."],
        ],
      },
      {
        s: "Geçmişi her commit tek satır olacak biçimde listele.",
        k: ["git ___ --oneline"],
        a: [["log"]],
        once: ILK,
        n: "git log geçmişi gösterir; --oneline her commit'i tek satıra indirir.",
        i: "Geminin seyir defteri gibi: kayıt defteri.",
        t: [[0, ["history"], "Bu sözcük doğru anlamda ama komutun adı log."]],
      },
      {
        s: "Bir klasörü Git deposu yap.",
        k: ["git ___"],
        a: [["init"]],
        n: "git init bulunduğun klasörde boş bir depo başlatır.",
        i: "“Başlat” anlamındaki initialize sözcüğünün kısaltması.",
        t: [[0, ["start", "new"], "Komut initialize sözcüğünden gelir: init."]],
      },
    ],
    kaynaklar: [
      kitap("Getting-Started-About-Version-Control", "About Version Control"),
      kitap("Getting-Started-What-is-Git%3F", "What is Git?"),
      git("gitglossary", "Terimler"),
    ],
  }),
  ders("g00-github-nedir", {
    neden:
      "Projeni bilgisayarın bozulsa da kaybetmezsin, başkalarına gösterirsin ve onlarla aynı proje üzerinde çalışırsın.",
    nerede:
      "Açık kaynak projeler, iş başvurusunda gösterilen çalışmalar, okul grup ödevleri.",
    hedefler: [
      "Git ile GitHub'ın görevlerini ayırır.",
      "Yerel ve uzak depoyu tanır.",
    ],
    on: ["g00-git-nedir"],
    sure: 15,
    zorluk: 1,
    giris: [
      bolum(
        "Git program, GitHub site",
        [
          "Git senin bilgisayarında çalışır. GitHub ise Git depolarını internette tutan bir sitedir. Aynı işi yapan başka siteler de vardır: GitLab, Bitbucket.",
          "GitHub deponun üstüne insanlar için araçlar ekler: hata listesi, değişiklik önerme (pull request), kodu tarayıcıda okuma.",
        ],
        tablo(
          ["İş", "Git", "GitHub"],
          ["Commit yapmak", "Evet", "Tarayıcıdan küçük düzeltme yapılabilir"],
          ["Geçmişi saklamak", "Evet", "Evet, kopyasını"],
          ["İnternetsiz çalışmak", "Evet", "Hayır"],
          ["Hesap istemek", "Hayır", "Evet"],
          ["Değişiklik önerip tartışmak", "Hayır", "Evet"],
        ),
      ),
      ornek(
        "Yerel ve uzak depo",
        "Bilgisayarındaki depoya yerel depo, sitedeki kopyaya uzak depo denir. Uzak deponun kısa adı alışılmış olarak origin'dir. push, yerel commit'leri uzak depoya gönderir. Buradaki adres yalnız örnektir; sanal depo internete bağlanmaz.",
        [
          "git remote add origin https://github.com/ornek/proje.git",
          "git push -u origin main",
          "git log --oneline",
        ],
        ILK,
      ),
      bolum(
        "Herkese açık mı, özel mi?",
        "Depo oluştururken seçersin. Herkese açık (public) depoyu isteyen okur; özel (private) depoyu yalnız izin verdiklerin görür. Sonradan değiştirebilirsin, ama açıkken kopyalanmış olan geri gelmez.",
      ),
    ],
    ayrinti: [
      bolum(
        "Yıldız, izleme, lisans",
        "Yıldız (star) bir yer imi gibidir. Lisans dosyası, başkasının kodunu nasıl kullanabileceğini söyler; lisans yoksa kod açık olsa bile kullanma izni verilmiş sayılmaz.",
      ),
      bolum(
        "README.md",
        "Deponun ana sayfasında gösterilen dosyadır. Projenin ne olduğu, nasıl çalıştırıldığı ve bir ekran görüntüsü çoğu ziyaretçiye yeter. Uzantısı .md, Markdown adlı basit yazı biçiminden gelir.",
      ),
    ],
    terimler: [
      [
        "uzak depo",
        "remote",
        "Deponun başka bilgisayardaki, çoğunlukla sitedeki kopyası.",
      ],
      ["origin", "origin", "Uzak depoya alışılmış olarak verilen kısa ad."],
      [
        "beni oku dosyası",
        "README",
        "Projeyi tanıtan ve ana sayfada gösterilen dosya.",
      ],
    ],
    hatalar: [
      [
        "commit yapınca GitHub'da göründüğünü sanmak.",
        "Commit yalnız kendi bilgisayarında oluşur.",
        "Göndermek için git push çalıştır.",
      ],
      [
        "Parola ya da kişisel bilgi içeren dosyayı herkese açık depoya koymak.",
        "Kopyalayan olabilir; silsen de geçmişte kalır.",
        "Bu dosyaları .gitignore ile dışarıda tut.",
      ],
    ],
    gercek: [
      "İşverenler adayın GitHub sayfasına bakabilir: düzenli bir README ve anlaşılır commit iletileri iyi izlenim bırakır.",
    ],
    kavram: [
      kv(
        "Commit yaptın ama arkadaşın GitHub'da göremiyor. Neden?",
        "Henüz push yapmadın",
        {
          "Commit iletisi Türkçe": "İletinin dili önemli değildir.",
          "Git kurulu değil": "Kurulu olmasa commit de yapamazdın.",
          "GitHub yalnız bir commit gösterir": "Bütün geçmişi gösterir.",
        },
        "Commit yereldir; uzak depoya push ile gider.",
        "Commit nerede oluşur?",
      ),
      kv(
        "Hangisi GitHub'ın işidir, Git'in değil?",
        "Pull request açmak",
        {
          "Dal açmak": "git branch ile kendi bilgisayarında açılır.",
          "Commit yapmak": "git commit ile kendi bilgisayarında yapılır.",
          "Farkları görmek": "git diff bunu internetsiz yapar.",
        },
        "Pull request, sitenin üzerindeki öneri ve tartışma sayfasıdır.",
        "Hangisi başka insanlarla konuşmayı gerektirir?",
      ),
      kv(
        "origin nedir?",
        "Uzak depoya verilen kısa ad",
        {
          "Ana dalın adı": "Ana dalın adı çoğunlukla main'dir.",
          "İlk commit": "İlk commit'e özel bir ad verilmez.",
          "GitHub kullanıcı adın": "Kullanıcı adı adresin içinde geçer.",
        },
        "origin, uzun adresin yerine yazılan alışılmış addır.",
        "git push origin main satırında adresin yerinde ne duruyor?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Son push'tan sonra yeni commit'ler yapıldı. Uzak depoda kaç commit vardır?",
          once: ILK,
          b: [
            "git remote add origin https://github.com/ornek/proje.git",
            "git push -u origin main",
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'Değişiklik ${i + 1}'`,
            ]).flat(),
          ],
          a: "Uzak depodaki commit",
          o: "uzak" as const,
          n: "Uzak depoya yalnız ilk commit gönderildi. Sonrakiler push edilene kadar bilgisayarında kalır.",
          i: "push hangi satırda, commit'ler hangi satırda? Depoda başta 1 commit vardı.",
          t: [[n + 1, "Push'tan sonraki commit'ler henüz gönderilmedi."]] as [
            number,
            string,
          ][],
        };
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Depoda başta 1 commit vardı. Bu komutlardan sonra uzak depoda kaç commit olur?",
          once: ILK,
          b: [
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> sayfa.txt`,
              `git commit -am 'Değişiklik ${i + 1}'`,
            ]).flat(),
            "git remote add origin https://github.com/ornek/proje.git",
            "git push -u origin main",
          ],
          a: "Uzak depodaki commit",
          o: "uzak" as const,
          n: `push bütün geçmişi gönderir: ${n + 1} commit.`,
          i: "push yalnız son commit'i mi gönderir?",
          t: [[1, "push, uzakta olmayan bütün commit'leri gönderir."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Uzak depo tanımlandı ama başka komut çalışmadı. Uzak depoda kaç commit vardır?",
        once: ILK,
        b: ["git remote add origin https://github.com/ornek/proje.git"],
        a: "Uzak depodaki commit",
        o: "uzak",
        n: "git remote add yalnız adresi kaydeder; hiçbir şey göndermez.",
        i: "Hangi komut gönderir?",
        t: [[1, "Adresi tanımlamak göndermek değildir."]],
      },
    ],
    bosluk: [
      {
        s: "Yerel commit'leri uzak depoya gönder.",
        k: ["git ___ -u origin main"],
        a: [["push"]],
        once: [
          ...ILK,
          "git remote add origin https://github.com/ornek/proje.git",
        ],
        n: "push “it” demektir: commit'ler uzak depoya itilir.",
        i: "Çekmenin tersi.",
        t: [
          [0, ["pull"], "pull ters yöndedir: uzaktan alır."],
          [0, ["upload", "send"], "Git'te gönderme komutunun adı push'tur."],
        ],
      },
      {
        s: "Uzak depoya alışılmış kısa adı ver.",
        k: ["git remote add ___ https://github.com/ornek/proje.git"],
        a: [["origin"]],
        once: ILK,
        n: "Uzak deponun alışılmış adı origin'dir.",
        i: "“Kaynak, köken” anlamında.",
        t: [[0, ["main"], "main dalın adıdır, uzak deponun değil."]],
      },
      {
        s: "Tanımlı uzak depoyu adresiyle birlikte listele.",
        k: ["git ___ -v"],
        a: [["remote"]],
        once: [
          ...ILK,
          "git remote add origin https://github.com/ornek/proje.git",
        ],
        n: "git remote -v ad ve adresleri gösterir.",
        i: "“Uzak” sözcüğünün İngilizcesi.",
        t: [[0, ["origin"], "origin deponun adıdır; komutun adı remote."]],
      },
    ],
    kaynaklar: [
      github(
        "get-started/start-your-journey/about-github-and-git",
        "About GitHub and Git",
      ),
      github(
        "repositories/creating-and-managing-repositories/about-repositories",
        "About repositories",
      ),
      git("git-remote", "git remote"),
    ],
  }),
  ders("g00-git-bash", {
    neden:
      "Komutları yazacağın yeri tanırsan Git öğrenmek kolaylaşır; hangi klasörde olduğunu bilmek hataların çoğunu önler.",
    nerede:
      "Windows'ta Git ile gelen Git Bash penceresi, macOS ve Linux'ta terminal.",
    hedefler: [
      "Dosyaları listeler, okur ve yazar.",
      "Git'e adını ve e-postanı tanıtır.",
    ],
    on: ["g00-git-nedir"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum("Git Bash nedir?", [
        "Git Windows'a kurulunca Git Bash adlı bir pencere de gelir. Buraya komut yazar, Enter'a basarsın. Klasöre sağ tıklayıp “Open Git Bash here” seçersen pencere o klasörde açılır.",
        "Bu eğitimdeki komutları sağdaki sanal depoda deneyebilirsin. Sanal depo yalnız bu uygulamanın içindedir; bilgisayarındaki dosyalara dokunmaz.",
      ]),
      ornek(
        "Dosyalarla dört komut",
        "echo metin yazar. > işareti metni dosyaya koyar ve eski içeriği siler; >> dosyanın sonuna ekler. cat dosyayı okur, ls dosyaları listeler.",
        [
          "echo 'Elma' > meyve.txt",
          "echo 'Armut' >> meyve.txt",
          "cat meyve.txt",
          "ls",
        ],
      ),
      ornek(
        "Git'e kendini tanıt",
        "Her commit'e yazarın adı ve e-postası yazılır. Bunu bilgisayarında bir kez yaparsın; --global “bütün depolarım için” demektir. Değer yazmazsan kayıtlı olanı gösterir.",
        [
          "git config --global user.name 'Ada Yılmaz'",
          "git config --global user.email 'ada@ornek.com'",
          "git config user.name",
        ],
      ),
    ],
    ayrinti: [
      bolum(
        "Klasör değiştirmek",
        "cd klasör-adı içine girer, cd .. bir üste çıkar, pwd nerede olduğunu yazar. Adında boşluk olan klasörü tırnak içinde yaz: cd 'Ders Notları'. Klasör adının ilk harflerini yazıp Tab tuşuna basarsan pencere gerisini tamamlar.",
      ),
      bolum(
        "E-postan görünür",
        "Commit'teki e-posta, depoyu gören herkese açıktır. GitHub, gerçek adresini gizlemek isteyenler için noreply ile biten bir adres verir; ayarlardan alıp user.email olarak yazabilirsin.",
      ),
      bolum(
        "Ana dalın adı",
        "Yeni depolarda ilk dalın adı main ya da master olabilir; kurulumda seçilir. Kendi bilgisayarında main olmasını istersen bir kez git config --global init.defaultBranch main yaz. Bu eğitimde ana dalın adı hep main'dir.",
      ),
    ],
    terimler: [
      [
        "komut satırı",
        "command line",
        "Komut yazıp Enter ile çalıştırdığın pencere.",
      ],
      ["Git Bash", "Git Bash", "Windows'ta Git ile gelen komut penceresi."],
      [
        "ayar",
        "config",
        "Git'in ad ve e-posta gibi seçeneklerini saklayan kayıt.",
      ],
    ],
    hatalar: [
      [
        "echo ile > kullanıp dosyanın eski içeriğini kaybetmek.",
        "> dosyayı baştan yazar.",
        "Sona eklemek için >> kullan.",
      ],
      [
        "“Author identity unknown” iletisini görmezden gelmek.",
        "Git, yazarı bilmeden commit yapmaz.",
        "user.name ve user.email ayarlarını yaz.",
      ],
    ],
    gercek: [
      "Yeni bir bilgisayarda ilk yapılan iş çoğunlukla budur: Git'i kur, adını ve e-postanı tanıt.",
    ],
    kavram: [
      kv(
        "echo 'x' > a.txt komutu, dolu bir a.txt dosyasına ne yapar?",
        "Eski içeriği siler, yalnız x yazar",
        {
          "Sona x ekler": "Sona eklemek için >> gerekir.",
          "Hata verir": "Dosya varsa üstüne yazar, uyarmaz.",
          "Dosyayı ekranda gösterir": "Gösteren komut cat'tir.",
        },
        "Tek > dosyayı baştan yazar, >> sona ekler.",
        "İşaret bir tane mi, iki tane mi?",
      ),
      kv(
        "git config --global user.name neyi belirler?",
        "Commit'lerin üzerinde görünecek yazar adını",
        {
          "GitHub parolanı": "Parola bu ayarda tutulmaz.",
          "Deponun adını": "Deponun adı klasöründen gelir.",
          "Dalın adını": "Dal git branch ya da git switch ile açılır.",
        },
        "Ad ve e-posta her commit'e yazılır.",
        "git log çıktısında Author satırına bak.",
      ),
      kv(
        "Git Bash'te bir dosyanın içini görmek için hangisini yazarsın?",
        "cat not.txt",
        {
          "ls not.txt": "ls içeriği değil, adı listeler.",
          "echo not.txt": "echo yazdığın sözcüğü ekrana basar.",
          "git not.txt": "Böyle bir Git komutu yok.",
        },
        "cat dosyanın içeriğini ekrana yazar.",
        "ls listeler, echo yazar; geriye hangisi kaldı?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 2, 4);
        return {
          s: "Bu komutlardan sonra klasörde kaç dosya vardır?",
          b: [
            ...Array.from(
              { length: n },
              (_, i) => `echo '${i + 1}' > dosya${i + 1}.txt`,
            ),
            "echo 'ek' >> dosya1.txt",
          ],
          a: "Dosya sayısı",
          o: "dosya" as const,
          n: `Son satır var olan dosyaya ekler; dosya sayısı ${n} kalır.`,
          i: "Aynı ada yazmak yeni dosya açar mı?",
          t: [[n + 1, "Son satır yeni dosya açmaz, dosya1.txt'ye ekler."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Bu komutlardan sonra klasörde kaç dosya vardır?",
        b: [
          "echo 'a' > bir.txt",
          "echo 'b' > iki.txt",
          "echo 'c' > bir.txt",
          "rm iki.txt",
        ],
        a: "Dosya sayısı",
        o: "dosya",
        n: "bir.txt yeniden yazıldı, iki.txt silindi: 1 dosya kaldı.",
        i: "rm dosyayı siler.",
        t: [
          [2, "rm iki.txt dosyayı siler."],
          [3, "Aynı adla yazmak yeni dosya açmaz."],
        ],
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Klasör henüz Git deposu değil. Bu komutlardan sonra klasörde kaç dosya vardır?",
          b: [
            "echo 'plan' > plan.txt",
            ...Array.from({ length: n }, () => "cat plan.txt"),
            "touch bos.txt",
          ],
          a: "Dosya sayısı",
          o: "dosya" as const,
          n: "cat yalnız okur; touch boş dosya açar: 2 dosya.",
          i: "Hangi komutlar dosya oluşturur?",
          t: [
            [1, "touch da boş bir dosya oluşturur."],
            [n + 2, "cat dosya oluşturmaz."],
          ] as [number, string][],
        };
      },
    ],
    bosluk: [
      {
        s: "Dosyanın içeriğini silmeden sonuna bir satır ekle.",
        k: ["echo 'Yumurta' ___ liste.txt"],
        a: [[">>"]],
        once: ["echo 'Süt' > liste.txt"],
        n: ">> sona ekler.",
        i: "Tek işaret baştan yazar.",
        t: [[0, [">"], "Tek > eski içeriği siler."]],
      },
      {
        s: "Commit'lerde görünecek adını tanıt.",
        k: ["git config --global ___ 'Ada Yılmaz'"],
        a: [["user.name"]],
        n: "Ad user.name, e-posta user.email ayarında durur.",
        i: "Nokta ile ayrılan iki sözcük: kullanıcı ve ad.",
        t: [
          [0, ["name", "username"], "Ayarın adı nokta içerir: user.name."],
          [0, ["user.email"], "Bu ayar e-posta içindir."],
        ],
      },
      {
        s: "Klasördeki dosyaları listele.",
        k: ["___"],
        a: [["ls"]],
        once: ["echo 'x' > a.txt"],
        n: "ls, list sözcüğünün kısaltmasıdır.",
        i: "İki harf.",
        t: [[0, ["dir", "list"], "Git Bash'te listeleme komutu ls'tir."]],
      },
    ],
    kaynaklar: [
      kitap("Getting-Started-First-Time-Git-Setup", "First-Time Git Setup"),
      git("git-config", "git config"),
      github(
        "account-and-profile/reference/email-addresses-reference",
        "Email addresses reference",
      ),
    ],
  }),
  ders("g00-terminal-mantigi", {
    neden:
      "Komutu ezberlemek yerine parçalarını okursun; hata iletisi çıkınca neyi düzelteceğini bilirsin.",
    nerede: "Git Bash, Windows Terminal ve bütün komut satırları.",
    hedefler: [
      "Bir komutu program, alt komut, seçenek ve hedef diye ayırır.",
      "Hata iletisinde neyin yanlış olduğunu bulur.",
    ],
    on: ["g00-git-bash"],
    sure: 20,
    zorluk: 1,
    giris: [
      bolum(
        "Bir komutun parçaları",
        "Komut, bilgisayara yazılmış kısa bir cümledir. Boşluklar sözcükleri ayırır; bu yüzden içinde boşluk olan metin tırnak içine alınır.",
        tablo(
          ["Parça", "git add -A sayfa.txt içinde", "Sorusu"],
          ["Program", "git", "Kim yapacak?"],
          ["Alt komut", "add", "Ne yapacak?"],
          ["Seçenek", "-A", "Nasıl yapacak? Çizgiyle başlar."],
          ["Hedef", "sayfa.txt", "Neye yapacak?"],
        ),
      ),
      ornek(
        "Neredeyim, burada ne var?",
        "Komutlar her zaman bir klasörün içinde çalışır. pwd bulunduğun klasörü, ls içindekileri yazar. Yanlış klasörde olmak, yeni başlayanın en sık yaşadığı sorundur.",
        ["pwd", "echo 'Merhaba' > sayfa.txt", "ls"],
      ),
      ornek(
        "Sessizlik iyi haberdir",
        "Birçok komut işini yapınca hiçbir şey yazmaz. git add da böyledir. Emin olmak için durumu sor.",
        ["git add sayfa.txt", "git status"],
        ["git init", "echo 'Merhaba' > sayfa.txt"],
      ),
    ],
    ayrinti: [
      ornek(
        "Hata iletisini oku",
        "error ya da fatal ile başlayan satır neyin olmadığını, hint ile başlayan satır ne deneyebileceğini söyler. Burada dosya adı yanlış yazılmış.",
        ["git add sayfaa.txt", "ls"],
        ["git init", "echo 'Merhaba' > sayfa.txt"],
      ),
      ornek(
        "Tırnak neden gerekir?",
        "Tırnaksız yazınca ikinci sözcük ayrı bir hedef sayılır. Burada Git, sayfa adlı bir dosya arar ve bulamaz.",
        ["git commit -m İlk sayfa", "git commit -m 'İlk sayfa'"],
        ["git init", "echo 'Merhaba' > sayfa.txt", "git add sayfa.txt"],
      ),
      bolum("Takıldığında", [
        "Ekranda yalnız “>” görünüyorsa açtığın tırnağı kapatmamışsındır. Ctrl+C ile komuttan çık ve yeniden yaz.",
        "Yukarı ok tuşu önceki komutu getirir. Tab tuşu dosya adını tamamlar; ad tamamlanmıyorsa büyük olasılıkla yanlış klasördesin.",
      ]),
    ],
    terimler: [
      [
        "terminal",
        "terminal",
        "Komut yazıp sonucunu metin olarak gördüğün pencere.",
      ],
      [
        "seçenek",
        "option, flag",
        "Komutun davranışını değiştiren, çizgiyle başlayan ek.",
      ],
      [
        "çalışma dizini",
        "working directory",
        "Komutların o anda çalıştığı klasör.",
      ],
    ],
    hatalar: [
      [
        "Hata iletisini okumadan aynı komutu yeniden yazmak.",
        "Neden değişmediği için sonuç da değişmez.",
        "İlk fatal ya da error satırını oku; adı geçen dosyayı ls ile denetle.",
      ],
      [
        "İletiyi tırnaksız yazmak.",
        "Komut satırı boşluktan sonrasını başka bir hedef sayar.",
        "Boşluk içeren metni tırnak içine al.",
      ],
    ],
    gercek: [
      "Deneyimli geliştiriciler de komutları ezbere bilmez; hata iletisini okur ve git help ile bakar.",
    ],
    kavram: [
      kv(
        "git commit -m 'Not' komutunda seçenek hangisidir?",
        "-m",
        {
          git: "Program adıdır.",
          commit: "Alt komuttur; ne yapılacağını söyler.",
          "'Not'": "Seçeneğe verilen metindir.",
        },
        "Çizgiyle başlayan parça seçenektir.",
        "Hangisi çizgiyle başlıyor?",
      ),
      kv(
        "git add hiçbir şey yazmadı. Ne anlama gelir?",
        "Büyük olasılıkla başarılı oldu",
        {
          "Komut çalışmadı": "Başarısız olsaydı error ya da fatal yazardı.",
          "Dosya silindi": "add dosyayı silmez.",
          "Commit yapıldı": "add yalnız seçer, kaydetmez.",
        },
        "Git, sorun olmadıkça çoğu zaman sessizdir.",
        "Hata olsa ne görürdün?",
      ),
      kv(
        "“fatal: not a git repository” iletisinin en olası nedeni nedir?",
        "Depo olmayan bir klasördesin",
        {
          "İnternet yok": "Yerel komutlar internet istemez.",
          "GitHub hesabın yok": "Git, hesapsız çalışır.",
          "Git kurulu değil": "Kurulu olmasa Git bu iletiyi yazamazdı.",
        },
        "pwd ile yerini gör; proje klasörüne geç.",
        "Komutlar bir klasörün içinde çalışır.",
      ),
    ],
    olcu: [
      {
        s: "Komutlardan biri hata verir. Sonunda kaç hazır dosya vardır?",
        once: ["git init", "echo 'a' > bir.txt", "echo 'b' > iki.txt"],
        b: ["git add bir.txt", "git add ikii.txt"],
        a: "Hazır dosya",
        o: "hazir",
        n: "ikii.txt diye bir dosya yok; ikinci komut hiçbir şey eklemez: 1.",
        i: "İkinci komuttaki adı ls çıktısıyla karşılaştır.",
        t: [[2, "ikii.txt adı yanlış; o komut hata verir."]],
      },
      {
        s: "Sonunda klasörde kaç dosya vardır?",
        b: ["echo 'a' > bir.txt", "echo 'b' > bir.txt", "touch iki.txt"],
        a: "Dosya",
        o: "dosya",
        n: "İkinci satır aynı dosyanın üzerine yazar; iki ayrı ad vardır: 2.",
        i: "Kaç farklı dosya adı var?",
        t: [[3, "bir.txt iki kez yazıldı ama tek dosyadır."]],
      },
      {
        s: "Yanlış adla açtığın dosyanın adını düzelttin, sonra yedeğini aldın. Sonunda klasörde kaç dosya vardır?",
        b: [
          "echo 'liste' > lsite.txt",
          "mv lsite.txt liste.txt",
          "cp liste.txt yedek.txt",
          "rm yedek.txt",
        ],
        a: "Dosya",
        o: "dosya",
        n: "mv yeni dosya açmaz, adı değiştirir. Yedek de silindi: yalnız liste.txt kalır, 1.",
        i: "mv ile cp arasındaki farkı düşün: hangisi eskisini yerinde bırakır?",
        t: [
          [2, "mv kopya bırakmaz; lsite.txt artık yok."],
          [0, "Silinen yalnız yedek.txt."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Hangi klasörde olduğunu yazdır.",
        k: ["___"],
        a: [["pwd"]],
        n: "pwd, “print working directory” sözünün kısaltmasıdır.",
        i: "“Çalışma dizinini yazdır” sözünün İngilizce baş harfleri.",
        t: [[0, ["ls"], "ls içindekileri listeler, yerini söylemez."]],
      },
      {
        s: "İletisi iki sözcük olan commit'i kaydet.",
        k: ["git commit -m ___"],
        a: [["'İlk sayfa'", '"İlk sayfa"']],
        once: ["git init", "echo 'a' > a.txt", "git add a.txt"],
        n: "Boşluk içeren metin tırnak içine alınır.",
        i: "İleti: İlk sayfa. Boşluğu nasıl korursun?",
        t: [
          [0, ["İlk sayfa"], "Tırnaksız yazınca sayfa ayrı bir hedef sayılır."],
        ],
      },
      {
        s: "Klasördeki dosyaları listele.",
        k: ["echo 'a' > a.txt", "___"],
        a: [["ls"]],
        n: "ls, “list” sözcüğünün kısaltmasıdır.",
        i: "“Listele” sözcüğünün iki harfli kısaltması.",
        t: [[0, ["pwd"], "pwd yalnız bulunduğun klasörü yazar."]],
      },
    ],
    kaynaklar: [
      kitap("Getting-Started-The-Command-Line", "The Command Line"),
      git("gitcli", "komut satırı kuralları"),
    ],
  }),
);
