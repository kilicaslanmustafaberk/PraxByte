/** G05 Birlikte çalışma: fork, pull request, ortak yazarlık ve sızan bilgi. */
import type { Adim } from "../../gitdepo/depo.ts";
import {
  bolum,
  ders,
  dersler,
  git,
  github,
  ILK,
  int,
  kv,
  metin,
  ornek,
  tablo,
} from "./ortak.ts";

const ADRES = "https://github.com/ornek/proje.git";
const BAGLI: Adim[] = [
  ...ILK,
  `git remote add origin ${ADRES}`,
  "git push -u origin main",
];

export const LESSONS = dersler(
  ders("g05-fork-ve-pull-request", {
    neden:
      "İzin istemeden bir projeye öneri hazırlayabilir, kendi ekibinde de işin main'e girmeden önce okunmasını sağlarsın.",
    nerede: "Açık kaynak projeler ve neredeyse bütün yazılım ekipleri.",
    hedefler: [
      "Fork, clone ve dal kavramlarını ayırır.",
      "Bir pull request'in adımlarını sıralar.",
    ],
    on: ["g04-fetch-ve-pull"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Üç benzer sözcük",
        "Üçü de “kopya” gibi duyulur ama yerleri ve amaçları farklıdır.",
        tablo(
          ["Sözcük", "Nerede oluşur", "Ne için"],
          ["Dal (branch)", "Aynı deponun içinde", "Bir işi ayrı tutmak"],
          ["Clone", "Bilgisayarında", "Depo üzerinde çalışmak"],
          [
            "Fork",
            "GitHub'da, kendi hesabında",
            "Yazma iznin olmayan projeye öneri hazırlamak",
          ],
        ),
      ),
      ornek(
        "Pull request'e hazırlık",
        "Pull request (PR), “bu daldaki işimi ana dala alır mısınız?” diyen bir GitHub sayfasıdır. Bilgisayarında yapacağın kısım bildiğin komutlardır: dal aç, commit yap, dalı gönder.",
        [
          "git switch -c arama-kutusu",
          "echo 'Ara' > arama.txt",
          "git add arama.txt",
          "git commit -m 'Arama kutusu ekle'",
          "git push -u origin arama-kutusu",
        ],
        BAGLI,
      ),
      bolum("GitHub'daki kısım", [
        "1. Deponun sayfasını aç; GitHub yeni gönderilen dal için “Compare & pull request” düğmesi gösterir.",
        "2. Başlığa ne yaptığını, açıklamaya nedenini ve nasıl denediğini yaz.",
        "3. Arkadaşın farkı okur, soru sorar ya da değişiklik ister. Aynı dala yeni commit gönderirsen PR kendiliğinden güncellenir.",
        "4. Onaylanınca “Merge pull request” ile ana dala alınır, dal silinir. Sen de git switch main ve git pull ile yeni hâli alırsın.",
      ]),
    ],
    ayrinti: [
      bolum(
        "Fork ile çalışırken",
        "Kendi fork'unu bilgisayarına clone edersin; adı origin olur. Asıl projeyi ayrıca eklemek gelenektir ve adı upstream'dir: git remote add upstream asıl-adres. Sonra git fetch upstream ile asıl projedeki yenilikleri alırsın. Sanal depo tek uzak depoyla çalıştığı için bunu gerçek bir projede denersin.",
      ),
      metin(
        "İyi bir PR açıklaması",
        "İnceleyen kişi projeyi senin kadar yakından izlemiyor olabilir. Üç soru yeter: ne, neden, nasıl denedim?",
        [
          "Arama kutusu ekle",
          "",
          "Ne: Üst çubuğa ürün adında arama yapan bir kutu eklendi.",
          "Neden: 200 üründen birini bulmak için sayfayı kaydırmak gerekiyordu.",
          "Nasıl denendi: Boş arama, tek harf ve Türkçe karakterle denendi.",
        ],
      ),
    ],
    terimler: [
      [
        "çatallamak",
        "fork",
        "Başkasının deposunu kendi GitHub hesabına kopyalamak.",
      ],
      [
        "birleştirme isteği",
        "pull request (PR)",
        "Bir daldaki işin ana dala alınmasını isteme ve tartışma sayfası.",
      ],
      [
        "kod incelemesi",
        "code review",
        "Birleştirmeden önce başkasının farkı okuyup yorumlaması.",
      ],
    ],
    hatalar: [
      [
        "Pull request'i doğrudan main dalından açmak.",
        "Sonraki işlerin de aynı isteğe karışır.",
        "Her iş için ayrı dal aç.",
      ],
      [
        "Tek isteğe birbirinden bağımsız beş iş koymak.",
        "İncelemek zorlaşır, biri sorunluysa hepsi bekler.",
        "Her PR tek bir işi anlatsın.",
      ],
      [
        "İnceleme yorumlarını kişisel eleştiri saymak.",
        "Yorumlar kod hakkındadır.",
        "Anlamadığını sor, katılmıyorsan nedenini yaz.",
      ],
    ],
    gercek: [
      "Kullandığın bir programın belgesinde yazım yanlışı mı gördün? Küçük bir PR, açık kaynağa katılmanın en kolay başlangıcıdır.",
    ],
    kavram: [
      kv(
        "Yazma iznin olmayan bir projeye öneri göndermek istiyorsun. İlk adım nedir?",
        "Projeyi fork etmek",
        {
          "main'e push yapmak": "Yazma iznin olmadığı için reddedilir.",
          "Projeyi silmek": "Başkasının projesini silemezsin, gerek de yok.",
          "git init çalıştırmak": "Boş depo, projenin geçmişini içermez.",
        },
        "Fork kendi hesabındaki kopyadır; oraya yazabilirsin.",
        "Kendi hesabında bir kopya nasıl oluşur?",
      ),
      kv(
        "İnceleyen bir düzeltme istedi. Ne yaparsın?",
        "Aynı dala yeni commit gönderirim",
        {
          "Yeni bir PR açarım":
            "Aynı PR kendiliğinden güncellenir; tartışma bölünmez.",
          "Yeni fork açarım": "Var olan dal yeterlidir.",
          "Projeyi yeniden kopyalarım": "Bilgisayarındaki depo zaten hazır.",
        },
        "PR bir dalı izler; dala gelen commit istekte görünür.",
        "PR neye bağlıdır: commit'e mi, dala mı?",
      ),
      kv(
        "Clone ile fork arasındaki fark nedir?",
        "Clone bilgisayarında, fork GitHub hesabında oluşur",
        {
          "Aynı şeydir": "Oluştukları yer farklıdır.",
          "Fork yalnız son hâli alır": "Fork geçmişi de içerir.",
          "Clone için hesap gerekir": "Herkese açık depo hesapsız kopyalanır.",
        },
        "Çoğu katkıda ikisi de kullanılır: önce fork, sonra clone.",
        "Hangisi sitedeki bir düğme?",
      ),
    ],
    olcu: [
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Dal gönderildi ama PR henüz birleştirilmedi. Uzak deponun main dalında kaç commit vardır? (Başta 1)",
          once: BAGLI,
          b: [
            "git switch -c arama",
            ...Array.from({ length: n }, (_, i) => [
              `echo '${i + 1}' >> arama.txt`,
              "git add .",
              `git commit -m 'Adım ${i + 1}'`,
            ]).flat(),
            "git push -u origin arama",
          ],
          a: "Uzak main'deki commit",
          o: "uzak" as const,
          n: "Commit'ler uzaktaki arama dalında duruyor. main değişmedi: 1.",
          i: "Hangi dal gönderildi?",
          t: [[n + 1, "PR birleştirilene kadar commit'ler main'e girmez."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Bu işten sonra bilgisayarındaki depoda kaç yerel dal vardır?",
        once: BAGLI,
        b: [
          "git switch -c arama",
          "echo 'a' > a.txt",
          "git add .",
          "git commit -m 'A'",
          "git push -u origin arama",
          "git switch main",
          "git switch -c duzeltme",
        ],
        a: "Yerel dal",
        o: "dal",
        n: "main, arama ve duzeltme: 3. push yerel dal eklemez.",
        i: "-c geçen satırları say, main'i ekle.",
        t: [
          [2, "main de sayılır."],
          [4, "origin/arama yerel dal değildir."],
        ],
      },
      {
        s: "duzeltme dalı main'den açıldı. Bu dalın geçmişinde kaç commit vardır? (main'de 1 commit vardı)",
        once: BAGLI,
        b: [
          "git switch -c arama",
          "echo 'a' > a.txt",
          "git add .",
          "git commit -m 'A'",
          "git switch main",
          "git switch -c duzeltme",
          "echo 'b' >> sayfa.txt",
          "git commit -am 'B'",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "main'in 1 commit'i ve B: 2. arama dalındaki iş buraya karışmadı.",
        i: "Dal açılırken neredeydin?",
        t: [[3, "arama dalının commit'i bu dalda yok; main'e dönüp açtın."]],
      },
    ],
    bosluk: [
      {
        s: "PR için arama adlı yeni bir dal aç ve ona geç.",
        k: ["git ___ -c arama"],
        a: [["switch"]],
        once: BAGLI,
        n: "Her iş kendi dalında yapılır.",
        i: "Dal değiştiren komut.",
        t: [[0, ["branch"], "git branch -c dal kopyalar ve geçiş yapmaz."]],
      },
      {
        s: "Yeni dalı uzak depoya ilk kez gönder.",
        k: ["git push -u ___ arama"],
        a: [["origin"]],
        once: [
          ...BAGLI,
          "git switch -c arama",
          "echo 'a' > a.txt",
          "git add .",
          "git commit -m 'Ara'",
        ],
        n: "Önce uzak deponun adı, sonra dalın adı yazılır.",
        i: "Uzak deponun alışılmış adı.",
        t: [[0, ["main"], "Burada uzak deponun adı gerekir, dalın değil."]],
      },
      {
        s: "PR birleştirildi. main'e dön ve yeni hâli al.",
        k: ["git switch ___", "git ___"],
        a: [["main"], ["pull"]],
        once: [
          ...BAGLI,
          "git switch -c arama",
          { arkadas: ["arama.txt", "Ara\n", "Arama kutusu ekle"] },
        ],
        n: "Birleştirme GitHub'da oldu; bilgisayarın bunu pull ile öğrenir.",
        i: "Ana dala geç, sonra çek.",
        t: [[1, ["push"], "Yenilik uzakta; göndermek değil almak gerekir."]],
      },
    ],
    kaynaklar: [
      github(
        "pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests",
        "About pull requests",
      ),
      github(
        "pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo",
        "Fork a repository",
      ),
      github("get-started/using-github/github-flow", "GitHub flow"),
    ],
  }),
  ders("g05-ortak-calisma", {
    neden:
      "İki kişi aynı projede birbirini bekletmeden çalışır, ikisinin emeği de geçmişte görünür.",
    nerede: "Okul grup ödevi, eşli programlama, küçük ekip projeleri.",
    hedefler: [
      "Günlük ortak çalışma düzenini uygular.",
      "Commit'e ortak yazar satırı ekler.",
    ],
    on: ["g05-fork-ve-pull-request", "g03-cakisma"],
    sure: 30,
    zorluk: 3,
    giris: [
      bolum(
        "Bir çalışma gününün düzeni",
        "Bu sıra çakışmaların çoğunu önler ya da küçük tutar.",
        tablo(
          ["Ne zaman", "Komut", "Neden"],
          ["Başlarken", "git switch main, git pull", "Güncel hâlden başlarsın"],
          ["İşe başlarken", "git switch -c is-adi", "main temiz kalır"],
          [
            "Çalışırken",
            "Küçük commit'ler",
            "Geri dönmek ve incelemek kolay olur",
          ],
          [
            "Bitince",
            "git push -u origin is-adi",
            "Arkadaşın görür, PR açarsın",
          ],
        ),
      ),
      ornek(
        "Arkadaşının işiyle birleştir",
        "Sen dalında çalışırken Deniz main'i ilerletti. Önce main'i güncelle, sonra main'i kendi dalına al. Çakışma çıkarsa kendi dalında çözersin; main bozulmaz.",
        [
          { arkadas: ["menu.txt", "Ana sayfa\n", "Menüyü ekle"] },
          "git switch main",
          "git pull",
          "git switch arama",
          "git merge main",
          "ls",
        ],
        [
          ...BAGLI,
          "git switch -c arama",
          "echo 'Ara' > arama.txt",
          "git add .",
          "git commit -m 'Arama kutusu ekle'",
        ],
      ),
      ornek(
        "Ortak yazarlık",
        "Bir commit'i iki kişi birlikte yazdıysa iletinin sonuna, boş bir satırdan sonra Co-authored-by satırı eklenir. İkinci -m yeni bir paragraf açar. GitHub satırdaki e-posta bir hesaba bağlıysa o kişiyi de yazar olarak gösterir.",
        [
          "git commit -am 'Fiyatı ekle' -m 'Co-authored-by: Deniz <deniz@ornek.com>'",
          "git log -1",
        ],
        [...ILK, "echo 'Fiyat: 10' >> sayfa.txt"],
      ),
    ],
    ayrinti: [
      bolum("Ortak yazar satırını dürüst kullan", [
        "Satırı yalnız gerçekten birlikte yaptığınız iş için ekle. Adı ve e-postayı kişinin kendisinden iste; GitHub'ın verdiği noreply adresi gerçek e-postasını gizler.",
        "Satırın yazımı önemlidir: Co-authored-by, iki nokta, ad, açılı ayraç içinde e-posta.",
      ]),
      bolum(
        "Çakışmayı azaltan alışkanlıklar",
        "İşi dosyalara göre bölün, dalları kısa ömürlü tutun, biçim düzeltmesini (girinti, boşluk) ayrı commit'e koyun. Aynı dosyaya ikinizin de dokunması gerekiyorsa önce konuşun.",
      ),
    ],
    terimler: [
      [
        "ortak yazar",
        "co-author",
        "Commit'i birlikte yazan ve iletinin sonunda belirtilen kişi.",
      ],
      [
        "eşli programlama",
        "pair programming",
        "İki kişinin aynı kodu aynı anda birlikte yazması.",
      ],
    ],
    hatalar: [
      [
        "Güncel olmayan main'den dal açmak.",
        "Arkadaşının işini görmeden başlarsın, çakışma büyür.",
        "Dal açmadan önce git pull.",
      ],
      [
        "Co-authored-by satırını ilk satıra yazmak.",
        "Satır iletinin son paragrafında olmalıdır.",
        "Önce ne yaptığını yaz, boş satır bırak, sonra ekle.",
      ],
    ],
    gercek: [
      "Grup ödevinde herkesin payı geçmişten görülür. Birlikte yazdığınız bölümlerde ortak yazar satırı emeği doğru gösterir.",
    ],
    kavram: [
      kv(
        "Yeni işe başlamadan önce hangi sıra doğrudur?",
        "main'e geç, git pull, yeni dal aç",
        {
          "Yeni dal aç, main'e geç, git pull": "Dal eski hâlden açılmış olur.",
          "git push, yeni dal aç": "Göndermek güncel hâli getirmez.",
          "Yalnız yeni dal aç": "Arkadaşının işi sende olmayabilir.",
        },
        "Dal, açıldığı andaki hâlden başlar; o hâl güncel olmalı.",
        "Dal nereden başlar?",
      ),
      kv(
        "Co-authored-by satırı nerede durur?",
        "İletinin sonunda, boş satırdan sonra",
        {
          "İletinin ilk satırında": "İlk satır ne yapıldığını anlatır.",
          "README dosyasında": "Satır commit iletisine aittir.",
          "Dalın adında": "Dal adı yazar bilgisi taşımaz.",
        },
        "Bu satırlar iletinin son paragrafındadır.",
        "İkinci -m nereye yazıyordu?",
      ),
      kv(
        "Uzun süren dalında main'deki yeniliklere ihtiyacın var. Ne yaparsın?",
        "Kendi dalımdayken main'i birleştiririm",
        {
          "Dalı silip baştan yazarım": "İşini kaybedersin.",
          "main'e geçip kendi dalımı birleştiririm":
            "Bitmemiş iş main'e girer.",
          "Arkadaşımdan dosyayı e-postayla isterim":
            "Git bunu geçmişiyle birlikte yapar.",
        },
        "merge bulunduğun dalı değiştirir; main'e dokunmaz.",
        "Hangi dal değişmeli?",
      ),
    ],
    olcu: [
      {
        s: "Dalında bir commit var; Deniz'in işi de dalına alındı. arama dalının geçmişinde kaç commit olur? (Başta 1)",
        once: BAGLI,
        b: [
          "git switch -c arama",
          "echo 'Ara' > arama.txt",
          "git add .",
          "git commit -m 'Ara'",
          { arkadas: ["menu.txt", "Menü\n", "Menüyü ekle"] },
          "git switch main",
          "git pull",
          "git switch arama",
          "git merge main",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "İlk commit, “Ara”, Deniz'in commit'i ve birleştirme: 4.",
        i: "İki kol ayrı ayrı ilerledi; birleştirme commit'i de var.",
        t: [
          [3, "Birleştirme commit'ini unuttun."],
          [2, "merge main, Deniz'in commit'ini de getirdi."],
        ],
      },
      (r) => {
        const n = int(r, 1, 3);
        return {
          s: "Güncellemeden dal açıldı. Deniz'in işi dalda yok. Dalın geçmişinde kaç commit vardır? (Başta 1)",
          once: BAGLI,
          b: [
            ...Array.from(
              { length: n },
              (_, i): Adim => ({
                arkadas: [`d${i + 1}.txt`, "x\n", `Deniz ${i + 1}`],
              }),
            ),
            "git switch -c arama",
            "echo 'Ara' >> sayfa.txt",
            "git commit -am 'Ara'",
          ],
          a: "Commit sayısı",
          o: "commit" as const,
          n: `pull yapılmadığı için Deniz'in ${n} commit'i gelmedi: ilk commit ve “Ara”, yani 2.`,
          i: "Hangi komut uzaktakileri getirirdi?",
          t: [[n + 2, "git pull çalışmadı; Deniz'in işi sende yok."]] as [
            number,
            string,
          ][],
        };
      },
      {
        s: "Ortak yazar satırıyla commit yapıldı. Geçmişte kaç commit olur? (Başta 1)",
        once: ILK,
        b: [
          "echo 'Fiyat' >> sayfa.txt",
          "git commit -am 'Fiyat ekle' -m 'Co-authored-by: Deniz <deniz@ornek.com>'",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "İki yazar olsa da tek commit oluşur: 1 + 1 = 2.",
        i: "Kaç kez git commit yazıldı?",
        t: [[3, "Ortak yazar ayrı commit açmaz."]],
      },
    ],
    bosluk: [
      {
        s: "Commit'e Deniz'i ortak yazar olarak ekle.",
        k: ["git commit -am 'Fiyat ekle' -m '___: Deniz <deniz@ornek.com>'"],
        a: [["Co-authored-by"]],
        once: [...ILK, "echo 'Fiyat' >> sayfa.txt"],
        n: "GitHub bu satırı tanır ve iki yazar gösterir.",
        i: "“Birlikte yazan” anlamında, iki kısa çizgili sözcük.",
        t: [
          [
            0,
            ["Author", "Co-author"],
            "GitHub yalnız Co-authored-by yazımını tanır.",
          ],
        ],
      },
      {
        s: "Dalındasın. Güncel main'i kendi dalına al.",
        k: ["git merge ___"],
        a: [["main"]],
        once: [
          ...BAGLI,
          "git switch -c arama",
          "echo 'Ara' > arama.txt",
          "git add .",
          "git commit -m 'Ara'",
          { arkadas: ["menu.txt", "Menü\n", "Menü"] },
          "git switch main",
          "git pull",
          "git switch arama",
        ],
        n: "merge, yazdığın dalı bulunduğun dala getirir.",
        i: "Gelecek olan dalın adı.",
        t: [[0, ["arama"], "Zaten arama dalındasın; gelecek dalı yaz."]],
      },
      {
        s: "İşe başla: main'i güncelle, sonra yeni dal aç.",
        k: ["git ___", "git switch ___ odeme"],
        a: [["pull"], ["-c", "--create"]],
        once: [...BAGLI, { arkadas: ["menu.txt", "Menü\n", "Menü"] }],
        n: "Önce güncelle, sonra dal aç; dal güncel hâlden başlar.",
        i: "Çek, sonra oluştur.",
        t: [[0, ["push"], "Göndermek değil almak gerekiyor."]],
      },
    ],
    kaynaklar: [
      github(
        "pull-requests/committing-changes-to-your-project/creating-and-editing-commits/creating-a-commit-with-multiple-authors",
        "Creating a commit with multiple authors",
      ),
      git("git-merge", "git merge"),
      git("git-pull", "git pull"),
    ],
  }),
  ders("g05-sizan-bilgi", {
    neden:
      "Depoya giren bir parola, sonraki commit'te silinse bile geçmişte kalır. Ne yapacağını bilmek zararı küçültür.",
    nerede: "Veritabanı parolası, API anahtarı, kişisel bilgi içeren dosyalar.",
    hedefler: [
      "Silinen dosyanın geçmişte kaldığını gösterir.",
      "Sızan anahtar için doğru sırayı uygular.",
    ],
    on: ["g01-yok-sayma", "g02-commiti-geri-al"],
    sure: 20,
    zorluk: 3,
    giris: [
      ornek(
        "Silmek yetmez",
        "Dosya silinip commit edildi; klasörde artık yok. Ama bir önceki commit'e bakan herkes parolayı görür.",
        [
          "git rm ayar.txt",
          "git commit -m 'Parolayı sil'",
          "ls",
          "git diff HEAD~1 HEAD",
        ],
        [
          ...ILK,
          "echo 'PAROLA=ornek-1234' > ayar.txt",
          "git add .",
          "git commit -m 'Ayarları ekle'",
        ],
      ),
      bolum(
        "Doğru sıra",
        "Push yaptıysan bilginin görüldüğünü varsay. En önemli adım birincisidir:",
        tablo(
          ["Sıra", "Ne yaparsın", "Neden"],
          [
            "1",
            "Parolayı ya da anahtarı hemen değiştir, eskisini iptal et",
            "Kopyalanmış olsa bile işe yaramaz",
          ],
          ["2", "Dosyayı izlemeden çıkar, .gitignore'a yaz", "Yeniden girmez"],
          [
            "3",
            "Ekibe ve etkilenenlere haber ver",
            "Başka yerde kullanılıyor olabilir",
          ],
          [
            "4",
            "Gerekiyorsa geçmişi temizle",
            "Özel araç ister, herkesin deposunu etkiler",
          ],
        ),
      ),
      ornek(
        "Henüz göndermediysen",
        "Commit yalnız sende duruyorsa son commit'i dosya olmadan yenileyebilirsin. Dosya diskinde kalır, geçmişe girmez.",
        [
          "echo 'ayar.txt' > .gitignore",
          "git rm --cached ayar.txt",
          "git add .gitignore",
          "git commit --amend --no-edit",
          "git log --oneline",
          "git status",
        ],
        [
          ...ILK,
          "echo 'PAROLA=ornek-1234' > ayar.txt",
          "echo 'Fiyat' >> sayfa.txt",
          "git add .",
          "git commit -m 'Fiyatı ekle'",
        ],
      ),
    ],
    ayrinti: [
      metin(
        "Örnek dosya bırak",
        "Ekibin hangi ayarların gerektiğini bilmesi için değerleri boş bir örnek dosya kaydet. Gerçek dosya .gitignore'dadır.",
        [
          "# .env.ornek (depoya girer)",
          "VERITABANI_ADRESI=",
          "VERITABANI_PAROLASI=",
        ],
      ),
      bolum(
        "Depoyu özel yapmak yeter mi?",
        "Yetmez. Açık kaldığı sürede kopyalanmış olabilir ve özel depoyu görebilen herkes parolayı da görür. Anahtarı yine de değiştir.",
      ),
    ],
    terimler: [
      [
        "gizli bilgi",
        "secret",
        "Parola, API anahtarı, erişim belirteci gibi paylaşılmaması gereken değer.",
      ],
      [
        "anahtarı yenilemek",
        "key rotation",
        "Eski anahtarı iptal edip yenisini üretmek.",
      ],
    ],
    hatalar: [
      [
        "Yeni commit'te dosyayı silip sorunu çözdüğünü sanmak.",
        "Eski commit dosyayı içermeye devam eder.",
        "Önce anahtarı iptal et.",
      ],
      [
        "Utanıp kimseye söylememek.",
        "Geçen her dakika riski büyütür.",
        "Hemen haber ver; herkesin başına gelebilir.",
      ],
    ],
    gercek: [
      "GitHub, bilinen biçimdeki anahtarları tarar ve bazı durumlarda push'u durdurur. Bu bir güvenlik ağıdır; sorumluluk yine sendedir.",
    ],
    kavram: [
      kv(
        "API anahtarını yanlışlıkla herkese açık depoya gönderdin. İlk iş nedir?",
        "Anahtarı iptal edip yenisini üretmek",
        {
          "Dosyayı silip yeni commit yapmak":
            "Eski commit'te okunmaya devam eder.",
          "Depoyu yeniden adlandırmak": "İçerik ve geçmiş aynı kalır.",
          Beklemek: "Otomatik programlar anahtarı dakikalar içinde bulabilir.",
        },
        "İptal edilen anahtar kopyalanmış olsa da işe yaramaz.",
        "Hangi adım, kopyalanmış anahtarı bile etkisiz yapar?",
      ),
      kv(
        "git rm ile silinen dosya eski commit'lerde durur mu?",
        "Durur",
        {
          "Durmaz, geçmişten de silinir": "Eski commit'ler değişmez.",
          "Yalnız uzak depoda durur": "Kendi deponda da durur.",
          "Yalnız bir gün durur":
            "Geçmişte erişilebilir commit'lerin süresi yoktur.",
        },
        "Her commit kendi andaki dosyaları saklar.",
        "Commit neydi?",
      ),
      kv(
        "Ekip hangi ayarların gerektiğini nasıl öğrenir?",
        "Değerleri boş bir örnek dosyadan",
        {
          "Gerçek .env dosyasından": "O dosya depoya girmez.",
          "Commit iletisindeki paroladan": "İletiye de gizli bilgi yazılmaz.",
          "Tahmin ederek": "Eksik ayar hataya yol açar.",
        },
        ".env.ornek adları gösterir, değerleri göstermez.",
        "Adları paylaş, değerleri paylaşma.",
      ),
    ],
    olcu: [
      {
        s: "Sonunda çalışma klasöründe (gizliler dışında) kaç dosya görünür? Başta yalnız sayfa.txt vardı.",
        once: ILK,
        b: [
          "echo 'PAROLA=1' > ayar.txt",
          "git add .",
          "git commit -m 'Ayar'",
          "git rm --cached ayar.txt",
          "git commit -m 'İzlemeden çıkar'",
        ],
        a: "Dosya sayısı",
        o: "dosya",
        n: "--cached dosyayı diskte bırakır: sayfa.txt ve ayar.txt, yani 2.",
        i: "--cached diskten siler mi?",
        t: [[1, "--cached yalnız Git'in kaydından çıkarır."]],
      },
      {
        s: "Parola dosyası silindi. Depoda geçmişte kaç commit vardır? (Başta 1)",
        once: ILK,
        b: [
          "echo 'PAROLA=1' > ayar.txt",
          "git add .",
          "git commit -m 'Ayar'",
          "git rm ayar.txt",
          "git commit -m 'Sil'",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "Silmek yeni bir commit'tir; “Ayar” commit'i geçmişte durur: 3.",
        i: "Silme eski commit'i yok eder mi?",
        t: [
          [1, "Eski commit'ler silinmez."],
          [2, "Silme de bir commit olarak eklendi."],
        ],
      },
      {
        s: "Gönderilmemiş commit yenilendi. Geçmişte kaç commit vardır? (Başta 1)",
        once: ILK,
        b: [
          "echo 'PAROLA=1' > ayar.txt",
          "echo 'Fiyat' >> sayfa.txt",
          "git add .",
          "git commit -m 'Fiyatı ekle'",
          "git rm --cached ayar.txt",
          "git commit --amend --no-edit",
        ],
        a: "Commit sayısı",
        o: "commit",
        n: "--amend son commit'in yerine geçer: 2.",
        i: "amend yeni commit ekler mi?",
        t: [[3, "--amend eklemez, sonuncuyu değiştirir."]],
      },
    ],
    bosluk: [
      {
        s: "Göndermediğin son commit'i, iletisini değiştirmeden yenile.",
        k: ["git commit ___ --no-edit"],
        a: [["--amend"]],
        once: [
          ...ILK,
          "echo 'P=1' > ayar.txt",
          "echo 'Fiyat' >> sayfa.txt",
          "git add .",
          "git commit -m 'Fiyatı ekle'",
          "git rm --cached ayar.txt",
        ],
        n: "--amend son commit'i hazırlık alanındaki hâlle yeniler.",
        i: "“Düzelt” anlamında.",
        t: [[0, ["--fix"], "Seçeneğin adı --amend'dir."]],
      },
      {
        s: "ayar.txt depoya bir daha girmesin.",
        k: ["echo 'ayar.txt' >> ___"],
        a: [[".gitignore"]],
        once: [...ILK, "echo 'P=1' > ayar.txt"],
        n: "Kural .gitignore dosyasına yazılır.",
        i: "Yok sayma dosyası.",
        t: [[0, ["gitignore"], "Ad noktayla başlar."]],
      },
      {
        s: "ayar.txt dosyasını diskten silmeden izlemeden çıkar.",
        k: ["git ___ --cached ayar.txt"],
        a: [["rm"]],
        once: [
          ...ILK,
          "echo 'P=1' > ayar.txt",
          "git add .",
          "git commit -m 'Ayar'",
        ],
        n: "rm, remove (kaldır) sözcüğünün kısaltmasıdır; --cached diskteki dosyayı korur.",
        i: "“Kaldır” sözcüğünün iki harfli kısaltması.",
        t: [[0, ["remove", "delete"], "Komutun adı rm'dir."]],
      },
    ],
    kaynaklar: [
      github(
        "authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository",
        "Removing sensitive data from a repository",
      ),
      git("git-rm", "git rm"),
      git("gitignore", "gitignore"),
    ],
  }),
  ders("g05-issue", {
    neden:
      "Yapılacakları ve hataları tek yerde toplar, hangi commit'in hangi işi bitirdiğini sonradan bulabilirsin.",
    nerede: "GitHub'daki kişisel ve takım projelerinde.",
    hedefler: [
      "Anlaşılır bir hata bildirimi yazar.",
      "Bir pull request'i ilgili issue'ya bağlar.",
    ],
    on: ["g05-fork-ve-pull-request"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Issue nedir?", [
        "Issue, projedeki tek bir işi anlatan GitHub sayfasıdır: bir hata, bir istek ya da bir soru. Her birinin # ile başlayan bir numarası olur ve altında konuşulur.",
        "Git'in bir parçası değildir; commit gibi bilgisayarına inmez, GitHub'da durur.",
      ]),
      metin(
        "İyi bir hata bildirimi",
        "Okuyan kişi sorunu kendi bilgisayarında yeniden görebilmelidir. Bunun için dört bilgi yeter.",
        [
          "Başlık: Virgüllü fiyat girilince toplam 0 oluyor",
          "",
          "Adımlar:",
          "1. Fiyat kutusuna 12,50 yaz",
          "2. Ekle düğmesine bas",
          "",
          "Beklenen: Toplam 12,50 olmalı",
          "Olan: Toplam 0 görünüyor",
          "Ortam: Windows 11, sürüm 1.2.0",
        ],
      ),
      ornek(
        "İşe dalla başla",
        "Issue numarasını dal adına ve commit iletisine yazarsan iki yer arasında iz kalır.",
        [
          "git switch -c 14-virgullu-fiyat",
          "echo '12,50' > fiyat.txt",
          "git add fiyat.txt",
          "git commit -m 'Virgüllü fiyatı oku (#14)'",
          "git push -u origin 14-virgullu-fiyat",
        ],
        BAGLI,
      ),
    ],
    ayrinti: [
      bolum("Kendiliğinden kapatma", [
        "Pull request açıklamasına “Closes #14” yazarsan, istek varsayılan dala birleşince GitHub 14 numaralı issue'yu kapatır. “Fixes #14” ve “Resolves #14” de aynı işi görür; sözcük İngilizce olmalıdır.",
        "Yalnız “#14” yazmak bağlantı kurar ama kapatmaz.",
      ]),
      bolum(
        "Etiket ve sorumlu",
        "Issue'lar çoğalınca süzmek gerekir. GitHub'ın issue etiketi (label), Git'in sürüm etiketiyle (tag) aynı şey değildir.",
        tablo(
          ["Alan", "Ne işe yarar"],
          ["Label", "Türünü söyler: hata, öneri, belge"],
          ["Assignee", "İşi kimin üstlendiğini gösterir"],
          ["Milestone", "Hangi hedefe ya da sürüme ait olduğunu gösterir"],
        ),
      ),
    ],
    terimler: [
      [
        "iş kaydı",
        "issue",
        "Tek bir hatayı, isteği ya da soruyu izleyen GitHub sayfası.",
      ],
      [
        "yeniden üretmek",
        "reproduce",
        "Bildirilen hatayı aynı adımlarla kendi bilgisayarında görmek.",
      ],
    ],
    hatalar: [
      [
        "“Çalışmıyor” yazıp bırakmak.",
        "Kimse nereden başlayacağını bilemez.",
        "Adımları, beklediğini ve gördüğünü yaz.",
      ],
      [
        "Bir issue'ya beş ayrı iş yazmak.",
        "Ne zaman biteceği belirsizleşir.",
        "Her iş için ayrı issue aç.",
      ],
    ],
    gercek: [
      "Tek kişilik projede bile issue açmak işe yarar: üç hafta sonra döndüğünde nerede kaldığını oradan okursun.",
    ],
    kavram: [
      kv(
        "Hata bildiriminde en yararlı bilgi hangisidir?",
        "Hatayı yeniden gösteren adımlar",
        {
          "Ne kadar kızdığın": "Çözüme katkısı yoktur.",
          "Projenin tüm geçmişi": "Depoda zaten vardır.",
          "Yalnız ekran rengi": "Tek başına sorunu göstermez.",
        },
        "Yeniden görülebilen hata düzeltilebilir.",
        "Okuyan kişi ilk ne yapmak ister?",
      ),
      kv(
        "Pull request açıklamasındaki hangi söz, birleşince 14 numaralı issue'yu kapatır?",
        "Closes #14",
        {
          "#14": "Yalnız bağlantı kurar.",
          "14 bitti": "GitHub bu sözü tanımaz.",
          "Kapat #14": "Anahtar sözcük İngilizce olmalıdır.",
        },
        "Closes, Fixes ve Resolves tanınır.",
        "“Kapatır” anlamındaki İngilizce sözcük.",
      ),
      kv(
        "Issue nerede saklanır?",
        "GitHub'da",
        {
          "Commit'in içinde": "Commit dosyaları ve iletiyi taşır.",
          ".git klasöründe": "Issue, Git'in parçası değildir.",
          "Hazırlık alanında": "Orada yalnız dosya değişiklikleri durur.",
        },
        "Depoyu kopyalamak issue'ları getirmez.",
        "git clone issue indirir mi?",
      ),
    ],
    olcu: [
      {
        s: "14 numaralı iş için dal açtın ve gönderdin. Uzaktaki main'de kaç commit vardır?",
        once: BAGLI,
        b: [
          "git switch -c 14-virgullu-fiyat",
          "echo 'x' > fiyat.txt",
          "git add .",
          "git commit -m 'Fiyatı oku (#14)'",
          "git push -u origin 14-virgullu-fiyat",
        ],
        a: "main'deki commit",
        o: "uzak",
        n: "Commit yalnız iş dalında; main değişmedi: 1.",
        i: "Hangi dal gönderildi?",
        t: [[2, "Yeni commit main'de değil, iş dalında."]],
      },
      {
        s: "Yerelde kaç dal vardır?",
        once: BAGLI,
        b: ["git switch -c 14-virgullu-fiyat", "git switch -c 15-arama main"],
        a: "Dal",
        o: "dal",
        n: "main, 14 ve 15: 3.",
        i: "main'i de say.",
        t: [[2, "main de bir daldır."]],
      },
      {
        s: "Kabul edilen iş dalını main'e birleştirip gönderdin. Uzaktaki main'de kaç commit vardır?",
        once: [...BAGLI],
        b: [
          "git switch -c 21-bos-ad",
          "echo 'boş ad kabul edilmez' > kural.txt",
          "git add .",
          "git commit -m 'Boş adı reddet (#21)'",
          "git switch main",
          "git merge 21-bos-ad",
          "git push",
        ],
        a: "main'deki commit",
        o: "uzak",
        n: "main hiç ilerlemediği için doğrudan ilerletildi, birleştirme commit'i oluşmadı: İlk sayfa ve Boş adı reddet, 2.",
        i: "main ile iş dalı ayrı yönlere mi ilerledi, yoksa main yalnız geride mi kaldı?",
        t: [
          [3, "Doğrudan ilerletme yeni commit oluşturmaz."],
          [1, "Bu kez main de gönderildi."],
        ],
      },
    ],
    bosluk: [
      {
        s: "14 numaralı iş için dal aç.",
        k: ["git switch ___ 14-virgullu-fiyat"],
        a: [["-c", "--create"]],
        once: BAGLI,
        n: "-c yeni dal açar ve ona geçer.",
        i: "“Create” sözcüğünün ilk harfi.",
        t: [[0, ["-d"], "-d burada yeni dal açmaz."]],
      },
      {
        s: "İletide 14 numaralı issue'ya bağlantı ver.",
        k: ["git commit -m 'Virgüllü fiyatı oku (___)'"],
        a: [["#14"]],
        once: [...BAGLI, "echo 'x' > f.txt", "git add ."],
        n: "GitHub, # ile başlayan numarayı bağlantıya çevirir.",
        i: "Numaranın önünde hangi işaret var?",
        t: [[0, ["14"], "İşaretsiz sayı bağlantı olmaz."]],
      },
      {
        s: "İş dalını ilk kez gönder.",
        k: ["git push ___ origin 14-virgullu-fiyat"],
        a: [["-u", "--set-upstream"]],
        once: [...BAGLI, "git switch -c 14-virgullu-fiyat"],
        n: "Sonra pull request'i GitHub'da açarsın.",
        i: "Dalları eşleştiren seçenek.",
        t: [[0, ["-c"], "-c dal açarken kullanılır."]],
      },
    ],
    kaynaklar: [
      github(
        "issues/tracking-your-work-with-issues/about-issues",
        "About issues",
      ),
      github(
        "issues/tracking-your-work-with-issues/linking-a-pull-request-to-an-issue",
        "Linking a pull request to an issue",
      ),
    ],
  }),
  ders("g05-kod-inceleme", {
    neden:
      "Arkadaşının kodunu kırmadan ve işe yarar biçimde yorumlar, gelen yorumları da kişisel almadan düzeltirsin.",
    nerede: "Pull request sayfalarında.",
    hedefler: [
      "Değişikliği kendi bilgisayarında dener.",
      "Yapıcı ve somut bir inceleme yorumu yazar.",
    ],
    on: ["g05-fork-ve-pull-request"],
    sure: 25,
    zorluk: 3,
    giris: [
      ornek(
        "Önce çalıştır, sonra yorum yap",
        "Arkadaşının dalını getirip ona geçersen değişikliği kendi bilgisayarında denersin. Uzakta aynı adlı dal varsa git switch onu yerelde de açar.",
        ["git fetch", "git switch arama", "ls", "git log --oneline"],
        [...BAGLI, { arkadas: ["arama.txt", "Ara\n", "Arama ekle", "arama"] }],
      ),
      ornek(
        "Dal main'e ne getiriyor?",
        "Pull request sayfasındaki fark, dalın ana dala eklediği satırlardır. Benzerini yerelde de görürsün. Sen çalışırken main ilerlediyse gerçek Git'te git diff main...arama yaz; üç nokta, yalnız dalın ayrıldığı yerden sonra eklediklerini gösterir.",
        ["git diff main arama"],
        [
          ...BAGLI,
          { arkadas: ["arama.txt", "Ara\n", "Arama ekle", "arama"] },
          "git fetch",
          "git switch arama",
        ],
      ),
      bolum(
        "Yorum nasıl yazılır?",
        "Kişiyi değil kodu anlat; nedenini söyle ve bir öneri ekle.",
        tablo(
          ["Zayıf yorum", "İyi yorum"],
          [
            "Bu yanlış.",
            "Liste boşken 0'a bölüyor; önce boş mu diye bakabiliriz.",
          ],
          [
            "Adı değiştir.",
            "x yerine toplam yazarsak okuyan ne tuttuğunu anlar.",
          ],
          [
            "Olmamış.",
            "Bu bölüm iki işi birden yapıyor; ikiye ayırsak denemesi kolaylaşır.",
          ],
        ),
      ),
    ],
    ayrinti: [
      bolum("Üç sonuç", [
        "GitHub'da incelemeyi üç yoldan biriyle bitirirsin: Comment yalnız görüş bildirir, Approve onaylar, Request changes değişiklik ister.",
        "Zorunlu olanla zevk meselesini ayır. “Küçük öneri” diye başlamak, yazarın neyi mutlaka düzeltmesi gerektiğini anlamasını sağlar.",
      ]),
      ornek(
        "Gelen yorumu düzelt",
        "Aynı dala yeni commit gönderirsen pull request kendiliğinden güncellenir. Yeni istek açma.",
        [
          "echo 'Ara: boş metin kabul edilmez' > arama.txt",
          "git commit -am 'Boş aramayı engelle'",
          "git push",
        ],
        [
          ...BAGLI,
          "git switch -c arama",
          "echo 'Ara' > arama.txt",
          "git add .",
          "git commit -m 'Arama ekle'",
          "git push -u origin arama",
        ],
      ),
    ],
    terimler: [
      [
        "kod inceleme",
        "code review",
        "Bir değişikliğin birleşmeden önce başka biri tarafından okunması.",
      ],
      ["onay", "approval", "İnceleyenin “birleşebilir” demesi."],
    ],
    hatalar: [
      [
        "Kodu çalıştırmadan onaylamak.",
        "Okurken doğru görünen kod çalışmayabilir.",
        "Dalı getir ve dene.",
      ],
      [
        "Yorumu kendine yapılmış eleştiri saymak.",
        "Tartışma uzar, hata yerinde kalır.",
        "Yorumun koda yazıldığını düşün; katılmıyorsan nedenini söyle.",
      ],
    ],
    gercek: [
      "Küçük pull request daha iyi incelenir: 50 satırı dikkatle okuyan kişi 2.000 satıra bakıp “güzel” der.",
    ],
    kavram: [
      kv(
        "Hangi yorum daha işe yarar?",
        "Liste boşsa burada hata oluşur; önce uzunluğa bakalım",
        {
          "Bunu kim yazdı?": "Kişiyi hedef alır, çözüm önermez.",
          Kötü: "Neyin kötü olduğu belli değil.",
          "Baştan yaz": "Neden ve nasıl belli değil.",
        },
        "Sorunu, nedenini ve öneriyi birlikte söylüyor.",
        "Hangisini okuyunca ne yapacağını bilirsin?",
      ),
      kv(
        "İncelemede istenen düzeltmeyi nasıl gönderirsin?",
        "Aynı dala yeni commit iterim",
        {
          "Yeni bir pull request açarım": "Konuşma ikiye bölünür.",
          "Depoyu yeniden açarım": "Gerek yoktur.",
          "Dosyayı e-postayla yollarım": "Geçmişte iz bırakmaz.",
        },
        "Pull request dalı izler; yeni commit kendiliğinden görünür.",
        "Pull request neye bağlıydı?",
      ),
      kv(
        "Değişiklik iyi ama küçük bir ad önerin var. Uygun sonuç hangisi?",
        "Onaylayıp öneriyi yorum olarak yazmak",
        {
          "İsteği reddetmek": "Küçük öneri için ağır bir sonuçtur.",
          "Hiçbir şey yazmamak": "Öneri kaybolur.",
          "Dalı silmek": "Arkadaşının işini kaldırır.",
        },
        "Zorunlu olmayan öneri birleşmeyi durdurmamalı.",
        "Öneri zorunlu mu?",
      ),
    ],
    olcu: [
      {
        s: "Deniz'in dalına geçtin. Sonunda yerelde kaç dal vardır?",
        once: [
          ...BAGLI,
          { arkadas: ["arama.txt", "Ara\n", "Arama ekle", "arama"] },
        ],
        b: ["git fetch", "git switch arama"],
        a: "Yerel dal",
        o: "dal",
        n: "main ve switch'in açtığı arama: 2.",
        i: "git switch uzaktaki dalı yerelde de açtı.",
        t: [[1, "arama artık yerelde de var."]],
      },
      {
        s: "arama dalında kaç commit vardır?",
        once: [
          ...BAGLI,
          "git switch -c arama",
          "echo 'a' > arama.txt",
          "git add .",
          "git commit -m 'Arama ekle'",
          "git push -u origin arama",
        ],
        b: [
          "echo 'b' >> arama.txt",
          "git commit -am 'İnceleme düzeltmesi'",
          "git push",
        ],
        a: "Commit",
        o: "commit",
        n: "İlk sayfa, Arama ekle ve düzeltme: 3.",
        i: "Dal, main'in commit'ini de içerir.",
        t: [[2, "Dalın başladığı ilk commit'i de say."]],
      },
      {
        s: "İnceleme notu gelen commit'i geçmişi silmeden geri aldın. Dalda toplam kaç commit vardır?",
        once: [
          ...BAGLI,
          "git switch -c renk",
          "echo 'kırmızı' > renk.txt",
          "git add .",
          "git commit -m 'Rengi değiştir'",
          "git push -u origin renk",
        ],
        b: ["git revert HEAD --no-edit", "git push"],
        a: "Commit",
        o: "commit",
        n: "revert ters değişikliği yeni bir commit olarak ekler: İlk sayfa, Rengi değiştir, Revert, 3.",
        i: "revert eski commit'i siliyor mu, yoksa üstüne yenisini mi yazıyor?",
        t: [
          [1, "revert commit silmez."],
          [2, "Geri alan commit de sayılır."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Uzaktaki yeni dalları gör, dosyalarına dokunma.",
        k: ["git ___", "git switch arama"],
        a: [["fetch"]],
        once: [
          ...BAGLI,
          { arkadas: ["arama.txt", "Ara\n", "Arama ekle", "arama"] },
        ],
        n: "fetch yalnız bilgiyi getirir.",
        i: "“Getir” sözcüğünün İngilizcesi.",
        t: [[0, ["push"], "push gönderir."]],
      },
      {
        s: "arama dalının main'e göre farkını göster.",
        k: ["git diff main ___"],
        a: [["arama", "HEAD"]],
        once: [
          ...BAGLI,
          "git switch -c arama",
          "echo 'a' > arama.txt",
          "git add .",
          "git commit -m 'Arama ekle'",
        ],
        n: "Önce eski, sonra yeni taraf yazılır.",
        i: "İncelenen dalın adı.",
        t: [[0, ["main"], "Aynı iki taraf arasında fark yoktur."]],
      },
      {
        s: "Düzeltmeyi pull request'e ekle.",
        k: ["git commit -am 'Boş aramayı engelle'", "git ___"],
        a: [["push", "push origin arama"]],
        once: [
          ...BAGLI,
          "git switch -c arama",
          "echo 'a' > arama.txt",
          "git add .",
          "git commit -m 'Arama ekle'",
          "git push -u origin arama",
          "echo 'b' >> arama.txt",
        ],
        n: "Pull request aynı dalı izlediği için güncellenir.",
        i: "Commit'i uzak depoya götüren komut.",
        t: [[0, ["pull"], "pull getirir, göndermez."]],
      },
    ],
    kaynaklar: [
      github(
        "pull-requests/collaborating-with-pull-requests/reviewing-changes-in-pull-requests/about-pull-request-reviews",
        "About pull request reviews",
      ),
    ],
  }),
);
