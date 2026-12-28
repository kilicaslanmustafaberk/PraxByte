/** G06 Yayın ve sunum: etiket, sürüm numarası, release, README, lisans ve projeyi gösterme (0.9.8). */
import type { Adim } from "../../gitdepo/depo.ts";
import {
  bolum,
  ders,
  dersler,
  git,
  github,
  ILK,
  kitap,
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
  ders("g06-etiket", {
    neden:
      "“Müşteriye verdiğimiz sürüm hangisiydi?” sorusunu bir adla yanıtlarsın; o hâle istediğin an dönebilirsin.",
    nerede: "Sürüm çıkarırken ve teslim ettiğin ödevi işaretlerken.",
    hedefler: [
      "Bir commit'e açıklamalı etiket koyar.",
      "Etiketi uzak depoya gönderir.",
    ],
    on: ["g04-uzak-depo"],
    sure: 20,
    zorluk: 3,
    giris: [
      ornek(
        "Commit'e kalıcı bir ad ver",
        "Etiket (tag), bir commit'e verilmiş addır. Dal commit yaptıkça ilerler, etiket yerinde kalır. -a açıklamalı etiket yapar; kimin ne zaman koyduğu da saklanır.",
        ["git tag -a v1.0.0 -m 'İlk sürüm'", "git tag", "git log --oneline"],
        [...ILK, "echo 'İki' >> sayfa.txt", "git commit -am 'İkinci satır'"],
      ),
      ornek(
        "Dal ilerler, etiket kalır",
        "Yeni commit'ten sonra main ileridedir; v1.0.0 hâlâ aynı commit'i gösterir.",
        [
          "echo 'Üç' >> sayfa.txt",
          "git commit -am 'Üçüncü satır'",
          "git log --oneline",
          "git diff v1.0.0 HEAD",
        ],
        [...ILK, "git tag -a v1.0.0 -m 'İlk sürüm'"],
      ),
      ornek(
        "Etiketi gönder",
        "git push etiketleri kendiliğinden göndermez; adını yazman gerekir.",
        ["git push", "git push origin v1.0.0"],
        [...BAGLI, "git tag -a v1.0.0 -m 'İlk sürüm'"],
      ),
    ],
    ayrinti: [
      bolum(
        "İki tür etiket",
        "Paylaşacağın sürümde açıklamalı etiket kullan.",
        tablo(
          ["Komut", "Tür", "Ne saklar"],
          ["git tag v1.0.0", "Hafif", "Yalnız ad"],
          [
            "git tag -a v1.0.0 -m 'İlk sürüm'",
            "Açıklamalı",
            "Ad, kişi, tarih ve açıklama",
          ],
        ),
      ),
      ornek(
        "Yanlış etiketi düzelt",
        "Henüz göndermediysen etiketi silip doğru commit'e yeniden koyabilirsin. Gönderdiğin etiketi taşıma: başkaları eskisini indirmiş olabilir; yeni bir sürüm numarası ver.",
        [
          "git tag -d v1.0.0",
          "git tag -a v1.0.0 -m 'İlk sürüm' HEAD~1",
          "git log --oneline",
        ],
        [
          ...ILK,
          "echo 'İki' >> sayfa.txt",
          "git commit -am 'Yarım iş'",
          "git tag -a v1.0.0 -m 'İlk sürüm'",
        ],
      ),
    ],
    terimler: [
      ["sürüm etiketi", "tag", "Bir commit'e verilen, yerinden oynamayan ad."],
      [
        "açıklamalı etiket",
        "annotated tag",
        "Kişi, tarih ve açıklama da tutan etiket.",
      ],
    ],
    hatalar: [
      [
        "Etiketin git push ile gittiğini sanmak.",
        "GitHub'da görünmez.",
        "git push origin v1.0.0 yaz.",
      ],
      [
        "Gönderilmiş etiketi başka commit'e taşımak.",
        "Aynı ad iki kişide iki farklı kodu gösterir.",
        "Yeni bir sürüm numarası ver.",
      ],
    ],
    gercek: [
      "Ödevi teslim ederken git tag -a teslim -m 'Proje teslimi' yazarsan sonradan çalışmayı sürdürsen bile teslim ettiğin hâl bellidir.",
    ],
    kavram: [
      kv(
        "Etiket ile dal arasındaki temel fark nedir?",
        "Dal yeni commit'le ilerler, etiket yerinde kalır",
        {
          "Etiket dosyaları kopyalar": "Etiket yalnız bir commit'i gösterir.",
          "Dal silinemez": "Dal da etiket de silinebilir.",
          "Etiket yalnız GitHub'da olur": "Etiket Git'in parçasıdır.",
        },
        "Bu yüzden sürüm işaretlemek için etiket kullanılır.",
        "Yeni commit yapınca hangisi oynar?",
      ),
      kv(
        "git push sonrasında etiketin GitHub'da yok. Neden?",
        "Etiket ayrıca gönderilir",
        {
          "Etiket bozuk": "Yerelde git tag onu listeliyor.",
          "Etiketler gizlidir": "Gönderilince görünür.",
          "Dal silinmiş": "Dal gönderildi.",
        },
        "git push origin v1.0.0 ya da git push --tags.",
        "push neyi gönderir?",
      ),
      kv(
        "Gönderdiğin v1.0.0'da hata buldun. En doğrusu nedir?",
        "Düzeltip v1.0.1 etiketi koymak",
        {
          "v1.0.0'ı yeni commit'e taşımak":
            "İndirenlerde eski kod aynı adla kalır.",
          "Bütün etiketleri silmek": "Geçmiş sürümler kaybolur.",
          "Hiçbir şey yapmamak": "Hatalı sürüm yayında kalır.",
        },
        "Yayımlanan ad değişmemeli.",
        "v1.0.0'ı indirmiş biri olabilir mi?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda kaç etiket vardır?",
        once: ILK,
        b: [
          "git tag v0.1.0",
          "git tag -a v1.0.0 -m 'İlk sürüm'",
          "git tag -d v0.1.0",
        ],
        a: "Etiket",
        o: "etiket",
        n: "İki etiket kondu, biri silindi: 1.",
        i: "-d ne yapıyor?",
        t: [[2, "v0.1.0 silindi."]],
      },
      {
        s: "Sonunda bulunduğun dalda kaç commit vardır?",
        once: ILK,
        b: [
          "git tag v1.0.0",
          "echo 'x' >> sayfa.txt",
          "git commit -am 'İki'",
          "git tag v1.1.0",
        ],
        a: "Commit",
        o: "commit",
        n: "Etiket commit eklemez: 2.",
        i: "git tag yeni kayıt oluşturur mu?",
        t: [[4, "Etiketler commit değildir."]],
      },
      {
        s: "Etiketlediğin sürümden sonra bir commit'i geri aldın. Sonunda kaç etiket vardır?",
        once: [...ILK],
        b: [
          "git tag v1.0.0",
          "echo 'hatalı' >> sayfa.txt",
          "git commit -am 'Hatalı satır'",
          "git revert HEAD --no-edit",
        ],
        a: "Etiket",
        o: "etiket",
        n: "Etiket belirli bir commit'e bağlıdır; sonraki commit ve geri alma onu etkilemez: 1.",
        i: "Etiket dalın ucuyla birlikte ilerler mi?",
        t: [[0, "revert etikete dokunmaz."]],
      },
    ],
    bosluk: [
      {
        s: "Açıklamalı etiket koy.",
        k: ["git tag ___ v1.0.0 -m 'İlk sürüm'"],
        a: [["-a", "--annotate"]],
        once: ILK,
        n: "-a, “annotated” (açıklamalı) sözcüğünden gelir.",
        i: "“Annotated” sözcüğünün ilk harfi.",
        t: [[0, ["-d"], "-d etiketi siler."]],
      },
      {
        s: "Etiketi uzak depoya gönder.",
        k: ["git tag v1.0.0", "git push origin ___"],
        a: [["v1.0.0", "--tags"]],
        once: BAGLI,
        n: "Etiketin adını yazarsın; --tags hepsini gönderir.",
        i: "Az önce koyduğun etiketin adı.",
        t: [[0, ["main"], "Bu yalnız dalı gönderir."]],
      },
      {
        s: "Sürümden bu yana ne değiştiğini göster.",
        k: ["git diff ___ HEAD"],
        a: [["v1.0.0"]],
        once: [
          ...ILK,
          "git tag v1.0.0",
          "echo 'x' >> sayfa.txt",
          "git commit -am 'İki'",
        ],
        n: "Etiket, commit kimliği yazılan her yerde kullanılabilir.",
        i: "Eski tarafı gösteren etiket: v1.0.0.",
        t: [[0, ["main"], "main ile HEAD aynı commit; fark yok."]],
      },
    ],
    kaynaklar: [
      git("git-tag", "git tag"),
      kitap("Git-Basics-Tagging", "Tagging"),
    ],
  }),
  ders("g06-surum-numarasi", {
    neden:
      "Sürüm numarasına bakan kişi güncellemenin tehlikeli mi, zararsız mı olduğunu anlar.",
    nerede: "Kütüphanelerde, uygulamalarda ve kendi projelerinde.",
    hedefler: [
      "Ana, ara ve yama sayılarının anlamını söyler.",
      "Bir değişikliğe uygun sonraki sürümü seçer.",
    ],
    on: ["g06-etiket"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum(
        "Üç sayı, üç söz",
        "Anlamsal sürümleme (SemVer) denen kural üç sayı kullanır: ANA.ARA.YAMA. Her sayı, kullanan kişiye bir söz verir.",
        tablo(
          ["Değişen sayı", "Örnek", "Anlamı"],
          ["Yama", "1.4.2 → 1.4.3", "Hata düzeltildi, kullanım aynı"],
          ["Ara", "1.4.3 → 1.5.0", "Yeni özellik geldi, eskiler çalışıyor"],
          ["Ana", "1.5.0 → 2.0.0", "Eski kullanım bozulabilir"],
        ),
      ),
      bolum("Büyük sayı artınca sağdakiler sıfırlanır", [
        "1.4.3'ten sonra yeni özellik gelirse 1.5.3 değil 1.5.0 olur. Yeni ana sürümde ikisi de sıfırlanır: 2.0.0.",
        "Sayılar ondalık değildir: 1.10.0, 1.9.0'dan yenidir.",
      ]),
      ornek(
        "Numarayı etikete yaz",
        "Sayının başındaki v alışılmış bir ektir. Hata düzeltmesinden sonra yama sayısı artar.",
        [
          "echo 'Düzeltme' >> sayfa.txt",
          "git commit -am 'Boş ad hatasını düzelt'",
          "git tag -a v1.0.1 -m 'Hata düzeltmesi'",
          "git tag",
        ],
        [...ILK, "git tag -a v1.0.0 -m 'İlk sürüm'"],
      ),
    ],
    ayrinti: [
      bolum("0 ile başlayan sürümler", [
        "0.x.y “henüz oturmadı, her şey değişebilir” demektir. Projen düzenli kullanılmaya hazır olunca 1.0.0 verirsin.",
        "1.0.0-beta.1 gibi ekli sürüm, asıl 1.0.0'dan önce denenen hazırlık sürümüdür.",
      ]),
      metin(
        "Değişiklik günlüğü",
        "CHANGELOG.md, sürümler arasında kullanıcı için neyin değiştiğini yazar. Commit listesinin kopyası değildir; kullanıcının göreceği değişiklikleri anlatır.",
        [
          "## 1.1.0",
          "- Yeni: Listeyi CSV olarak kaydetme",
          "- Düzeltildi: Boş ad girilince kapanma",
          "",
          "## 1.0.0",
          "- İlk sürüm",
        ],
      ),
    ],
    terimler: [
      [
        "anlamsal sürümleme",
        "semantic versioning",
        "Sürüm sayılarına uyumluluk anlamı veren kural.",
      ],
      [
        "yama sürümü",
        "patch",
        "Yalnız hata düzelten, kullanımı değiştirmeyen sürüm.",
      ],
      [
        "değişiklik günlüğü",
        "changelog",
        "Her sürümde kullanıcı için neyin değiştiğini anlatan belge.",
      ],
    ],
    hatalar: [
      [
        "Eski kullanımı bozan değişikliği yama diye yayımlamak.",
        "Güvenle güncelleyen kişinin programı bozulur.",
        "Kullanım bozuluyorsa ana sayıyı artır.",
      ],
      [
        "1.9'dan sonra 2.0 gelmek zorunda sanmak.",
        "Sayılar ondalık değildir.",
        "1.10.0 geçerli bir sonraki sürümdür.",
      ],
    ],
    gercek: [
      "Paket yöneticileri bu söze güvenir: package.json içindeki ^1.4.0, “1.x içindeki yenileri al ama 2.0.0'a geçme” demektir.",
    ],
    kavram: [
      kv(
        "Sürüm 2.3.1. Yalnız bir yazım hatası düzelttin. Sonraki sürüm nedir?",
        "2.3.2",
        {
          "2.4.0": "Yeni özellik eklenmedi.",
          "3.0.0": "Eski kullanım bozulmadı.",
          "2.3.1.1": "Kuralda dördüncü sayı yoktur.",
        },
        "Düzeltme yama sayısını artırır.",
        "Hangi sayı “hata düzeltildi” demekti?",
      ),
      kv(
        "Sürüm 1.4.3. Eskiler bozulmadan yeni bir düğme eklendi. Sonraki sürüm?",
        "1.5.0",
        {
          "1.5.3": "Ara sayı artınca yama sıfırlanır.",
          "1.4.4": "Bu, yalnız düzeltme demektir.",
          "2.0.0": "Eski kullanım bozulmadı.",
        },
        "Ara sayı artar, yama sıfırlanır.",
        "Sağdaki sayıya ne olur?",
      ),
      kv(
        "Hangisi daha yenidir?",
        "1.10.0",
        {
          "1.9.0": "9, 10'dan küçüktür.",
          "1.2.9": "Ara sayı 2, 10'dan küçüktür.",
          "1.1.10": "Ara sayı 1, 10'dan küçüktür.",
        },
        "Sayılar soldan sağa tek tek karşılaştırılır.",
        "Ortadaki sayıları karşılaştır.",
      ),
    ],
    olcu: [
      {
        s: "Üç sürüm yayımlandı. Sonunda kaç etiket vardır?",
        once: [...ILK, "git tag v1.0.0"],
        b: [
          "echo 'a' >> sayfa.txt",
          "git commit -am 'Hata düzelt'",
          "git tag v1.0.1",
          "echo 'b' >> sayfa.txt",
          "git commit -am 'Arama ekle'",
          "git tag v1.1.0",
        ],
        a: "Etiket",
        o: "etiket",
        n: "v1.0.0, v1.0.1 ve v1.1.0: 3.",
        i: "Baştaki etiketi de say.",
        t: [[2, "v1.0.0 hâlâ duruyor."]],
      },
      {
        s: "Aynı etiketi ikinci kez koymayı denedin. Sonunda kaç etiket vardır?",
        once: ILK,
        b: ["git tag v1.0.0", "git tag v1.0.0"],
        a: "Etiket",
        o: "etiket",
        n: "İkinci komut hata verir: 1.",
        i: "Aynı adda iki etiket olabilir mi?",
        t: [[2, "“already exists” hatası çıkar."]],
      },
      {
        s: "Yanlış commit'e konan etiketi silip doğru yerde yeniden koydun. Sonunda kaç etiket vardır?",
        once: [...ILK, "git tag v2.0.0"],
        b: [
          "echo 'son' >> sayfa.txt",
          "git commit -am 'Son düzeltme'",
          "git tag -d v2.0.0",
          "git tag v2.0.0",
        ],
        a: "Etiket",
        o: "etiket",
        n: "Eski etiket silindi, aynı ad son commit'e kondu: 1.",
        i: "Silinen etiketin adı yeniden kullanılabilir mi?",
        t: [
          [2, "İlk v2.0.0 silindi."],
          [0, "Son komut etiketi yeniden koydu."],
        ],
      },
    ],
    bosluk: [
      {
        s: "v1.0.0'dan sonra yalnız hata düzelttin. Etiketi koy.",
        k: ["git tag ___"],
        a: [["v1.0.1"]],
        once: [
          ...ILK,
          "git tag v1.0.0",
          "echo 'x' >> sayfa.txt",
          "git commit -am 'Düzelt'",
        ],
        n: "Yama sayısı bir artar.",
        i: "En sağdaki sayı artar.",
        t: [
          [0, ["v1.1.0"], "Ara sayı yeni özellik içindir."],
          [0, ["v2.0.0"], "Ana sayı, eski kullanım bozulunca artar."],
        ],
      },
      {
        s: "v1.4.3'ten sonra eskiyi bozmayan bir özellik ekledin.",
        k: ["git tag ___"],
        a: [["v1.5.0"]],
        once: [...ILK, "git tag v1.4.3"],
        n: "Ara sayı artar, yama sıfırlanır.",
        i: "Ortadaki sayı artınca sağdaki ne olur?",
        t: [[0, ["v1.5.3"], "Yama sayısı sıfırlanmalı."]],
      },
      {
        s: "v1.5.0'dan sonra eski dosya biçimini açamayan bir sürüm çıkardın.",
        k: ["git tag ___"],
        a: [["v2.0.0"]],
        once: [...ILK, "git tag v1.5.0"],
        n: "Eski kullanım bozulduğu için ana sayı artar.",
        i: "Soldaki sayı artar, ötekiler sıfırlanır.",
        t: [[0, ["v1.6.0"], "Bu, “eskiler çalışıyor” demektir."]],
      },
    ],
    kaynaklar: [
      {
        title: "Semantic Versioning 2.0.0",
        where: "semver.org",
        url: "https://semver.org/",
      },
      git("git-tag", "git tag"),
    ],
  }),
  ders("g06-release", {
    neden:
      "Programını, kod okumayan birinin de indirip deneyebileceği bir sayfayla paylaşırsın.",
    nerede: "GitHub deposunun Releases bölümü.",
    hedefler: [
      "Etiket ile release'in farkını söyler.",
      "Bir sürümü hazırlamanın adımlarını sıralar.",
    ],
    on: ["g06-surum-numarasi"],
    sure: 20,
    zorluk: 3,
    giris: [
      bolum(
        "Etiket ve release",
        "Release, bir etiketin üzerine kurulan GitHub sayfasıdır. Etiket Git'indir; release GitHub'ındır.",
        tablo(
          ["", "Etiket", "Release"],
          ["Nerede", "Git deposunda", "GitHub'da"],
          ["Ne içerir", "Bir commit'in adı", "Notlar ve indirilecek dosyalar"],
          ["Kim için", "Geliştiriciler", "Kullanıcılar da"],
        ),
      ),
      ornek(
        "Sürümü hazırla",
        "Son düzeltmeyi birleştir, değişiklik günlüğünü yaz, etiketle ve gönder. Release sayfasını sonra GitHub'da bu etiketi seçerek açarsın.",
        [
          "echo '1.1.0: Arama eklendi' > CHANGELOG.md",
          "git add CHANGELOG.md",
          "git commit -m '1.1.0 sürüm notunu yaz'",
          "git tag -a v1.1.0 -m 'Arama eklendi'",
          "git push",
          "git push origin v1.1.0",
        ],
        BAGLI,
      ),
      metin(
        "İyi bir sürüm notu",
        "Kullanıcının diliyle yaz: ne yapabilecek, ne düzeldi, neye dikkat etmeli?",
        [
          "v1.1.0",
          "",
          "Yeni",
          "- Listede arama yapabilirsin.",
          "",
          "Düzeltildi",
          "- Boş ad girilince program kapanmıyor.",
          "",
          "Bilinen sorun",
          "- 10.000'den uzun listede arama yavaş.",
        ],
      ),
    ],
    ayrinti: [
      bolum("Dosya eklerken", [
        "Release'e derlenmiş program ekleyebilirsin; depoya koymazsın. Derlenen dosya büyüktür ve her sürümde geçmişi şişirir. GitHub kaynak kodun zip dosyasını kendisi ekler.",
        "İndirenler dosyanın değişmediğini denetleyebilsin diye SHA-256 özetini de yazabilirsin. İmzasız Windows programlarında SmartScreen uyarısı çıkabilir; bunu notta belirt.",
      ]),
      bolum("Yayından önce denetim listesi", [
        "1. Program temiz bir klasörde çalışıyor mu? 2. Sürüm numarası programda ve notlarda aynı mı? 3. Depoda parola ya da kişisel veri var mı? 4. Lisans ve README güncel mi? 5. Etiket doğru commit'te mi?",
        "Hazır değilse GitHub'da “pre-release” seçeneğini işaretle; kullanıcı bunun deneme sürümü olduğunu görür.",
      ]),
    ],
    terimler: [
      [
        "yayın",
        "release",
        "Bir etiket üzerine kurulan, notları ve dosyaları olan GitHub sayfası.",
      ],
      [
        "ön sürüm",
        "pre-release",
        "Henüz kararlı sayılmayan, denenmesi için paylaşılan sürüm.",
      ],
    ],
    hatalar: [
      [
        "Derlenmiş programı depoya commit etmek.",
        "Her sürümde geçmiş büyür ve silsen de geçmişte kalır.",
        "Dosyayı release'e ekle, klasörünü .gitignore'a yaz.",
      ],
      [
        "Notlara yalnız “hatalar düzeltildi” yazmak.",
        "Kullanıcı güncellemesi gerekip gerekmediğini bilemez.",
        "Hangi hatanın düzeldiğini yaz.",
      ],
    ],
    gercek: [
      "Birçok kullanıcı deponun kod bölümünü hiç açmaz; doğrudan Releases sayfasına gider.",
    ],
    kavram: [
      kv(
        "Derlenmiş .exe dosyası nereye konur?",
        "Release sayfasına ek olarak",
        {
          "main dalına commit olarak": "Geçmişi kalıcı olarak büyütür.",
          "Commit iletisine": "İleti yalnız metindir.",
          "Issue başlığına": "İndirme yeri değildir.",
        },
        "Release, kullanıcıya verilen dosyalar içindir.",
        "Kullanıcı programı nerede arar?",
      ),
      kv(
        "Release açmak için depoda önce ne olmalıdır?",
        "Sürümün commit'ini gösteren bir etiket",
        {
          "En az on dal": "Dal sayısının önemi yoktur.",
          "Kapalı bir issue": "Zorunlu değildir.",
          "İkinci bir uzak depo": "Gerekmez.",
        },
        "Release bir etikete dayanır; GitHub sayfasında yeni etiket de oluşturabilirsin.",
        "Release neyin üstüne kurulur?",
      ),
      kv(
        "Sürüm notunu kim için yazarsın?",
        "Programı kullanan kişi için",
        {
          "Yalnız Git için": "Git notu okumaz.",
          "Derleyici için": "Derleyici notla ilgilenmez.",
          "Yalnız kendin için": "Okuyanların çoğu başkalarıdır.",
        },
        "Bu yüzden teknik ayrıntı değil, görünen etki yazılır.",
        "Güncelleme kararını kim veriyor?",
      ),
    ],
    olcu: [
      {
        s: "Sürüm hazırlığından sonra uzaktaki main'de kaç commit vardır?",
        once: BAGLI,
        b: [
          "echo '1.1.0' > CHANGELOG.md",
          "git add .",
          "git commit -m 'Sürüm notu'",
          "git tag v1.1.0",
          "git push origin v1.1.0",
        ],
        a: "main'deki commit",
        o: "uzak",
        n: "Yalnız etiket gönderildi; main dalı gönderilmedi: 1.",
        i: "Son komut dalı da gönderdi mi?",
        t: [[2, "Dal için ayrıca git push gerekir."]],
      },
      {
        s: "Sonunda uzak daldan kaç commit öndesin?",
        once: BAGLI,
        b: [
          "echo '1.1.0' > CHANGELOG.md",
          "git add .",
          "git commit -m 'Sürüm notu'",
          "git tag v1.1.0",
          "git push",
          "git push origin v1.1.0",
        ],
        a: "Öndeki commit",
        o: "ileri",
        n: "Dal da etiket de gönderildi: 0.",
        i: "git push hangi commit'i götürdü?",
        t: [[1, "git push dalı gönderdi."]],
      },
      {
        s: "Sürüm notunda yazım yanlışı buldun; push'tan önce amend yaptın. Uzaktaki main'de kaç commit vardır?",
        once: [...BAGLI],
        b: [
          "echo '1.2.0 yenlikler' > CHANGELOG.md",
          "git add .",
          "git commit -m 'Sürüm notu'",
          "echo '1.2.0 yenilikler' > CHANGELOG.md",
          "git add .",
          "git commit --amend -m 'Sürüm notu'",
          "git push",
        ],
        a: "main'deki commit",
        o: "uzak",
        n: "amend eski kaydın yerine geçti, tek sürüm notu gönderildi: İlk sayfa ve Sürüm notu, 2.",
        i: "Düzeltmeden önceki commit uzağa gitti mi?",
        t: [[3, "Düzeltilen commit hiç gönderilmedi."]],
      },
    ],
    bosluk: [
      {
        s: "Sürüm etiketini gönder.",
        k: ["git push", "git push origin ___"],
        a: [["v1.1.0", "--tags"]],
        once: [
          ...BAGLI,
          "echo 'x' > CHANGELOG.md",
          "git add .",
          "git commit -m 'Not'",
          "git tag -a v1.1.0 -m 'Arama'",
        ],
        n: "Dal ve etiket ayrı ayrı gönderilir.",
        i: "Etiketin adı: v1.1.0.",
        t: [[0, ["main"], "main zaten gönderildi; etiket kaldı."]],
      },
      {
        s: "Derleme çıktısı klasörünün depoya girmesini önle.",
        k: ["echo 'cikti/' > ___", "git add ."],
        a: [[".gitignore"]],
        once: [...ILK, "echo 'program' > cikti/program.exe"],
        n: "Program release'e eklenir, depoya girmez.",
        i: "Yok sayma kurallarının dosyası.",
        t: [[0, ["README.md"], "README kural dosyası değildir."]],
      },
      {
        s: "Sürüm commit'ini etiketle.",
        k: ["git commit -m '1.1.0 notu'", "git ___ -a v1.1.0 -m 'Arama'"],
        a: [["tag"]],
        once: [...ILK, "echo 'x' > CHANGELOG.md", "git add ."],
        n: "Etiket, son commit'e konur.",
        i: "“Etiket” sözcüğünün İngilizcesi.",
        t: [[0, ["branch"], "Dal ilerler; sürüm işareti yerinde kalmalı."]],
      },
    ],
    kaynaklar: [
      github(
        "repositories/releasing-projects-on-github/about-releases",
        "About releases",
      ),
    ],
  }),
  ders("g06-readme", {
    neden:
      "Projeni ilk kez gören kişi, bir dakikada ne işe yaradığını ve nasıl çalıştırılacağını anlar.",
    nerede: "Her deponun ana sayfası.",
    hedefler: [
      "README'de bulunması gereken bölümleri sıralar.",
      "Temel Markdown işaretlerini kullanır.",
    ],
    on: ["g04-clone-ve-push"],
    sure: 25,
    zorluk: 2,
    giris: [
      metin(
        "Kısa ama yeterli bir README",
        "GitHub, README.md dosyasını deponun ana sayfasında gösterir. Beş sorunun yanıtı çoğu öğrenci projesine yeter: Ne yapar? Nasıl görünür? Nasıl çalıştırılır? Nasıl kullanılır? Kim yaptı?",
        [
          "# Stok Takip",
          "",
          "Küçük bir dükkânın ürünlerini kaydeden konsol programı.",
          "",
          "## Çalıştırma",
          "",
          "Python 3.12 ya da sonrası gerekir.",
          "",
          "    python stok.py",
          "",
          "## Kullanım",
          "",
          "1. `ekle` yaz, ürün adını ve adedini gir.",
          "2. `liste` ile ürünleri gör.",
          "",
          "## Lisans",
          "",
          "MIT",
        ],
      ),
      bolum(
        "Markdown işaretleri",
        "README düz metindir; birkaç işaret biçim verir.",
        tablo(
          ["Yazdığın", "Görünen"],
          ["# Başlık", "Büyük başlık"],
          ["## Alt başlık", "Bölüm başlığı"],
          ["- madde", "Madde imi"],
          ["`kod`", "Kod yazı tipi"],
          ["[metin](adres)", "Bağlantı"],
          ["![açıklama](resim.png)", "Resim ve ekran okuyucu metni"],
        ),
      ),
      ornek(
        "Depoya ekle",
        "README de öteki dosyalar gibi commit edilir ve gönderilir.",
        [
          "echo '# Stok Takip' > README.md",
          "git add README.md",
          "git commit -m 'README ekle'",
          "git push",
        ],
        BAGLI,
      ),
    ],
    ayrinti: [
      bolum("Çalıştırma adımlarını dene", [
        "En sık sorun, yazarın bilgisayarında olup okuyanda olmayan bir programdır. README'yi yazdıktan sonra depoyu boş bir klasöre kopyala ve yalnız README'yi izleyerek çalıştırmayı dene.",
        "Sürüm numarası ver: “Python gerekir” yerine “Python 3.12 ya da sonrası gerekir”.",
      ]),
      bolum("Neyi yazmamalı?", [
        "Parola, API anahtarı, gerçek kişi bilgisi ve telefon numarası README'ye girmez; dosya herkese açık olabilir.",
        "Henüz yapmadığın özelliği varmış gibi yazma. “Planlananlar” diye ayrı bir bölüm açabilirsin.",
      ]),
    ],
    terimler: [
      [
        "beni oku dosyası",
        "README",
        "Projeyi tanıtan ve nasıl çalıştırılacağını anlatan ilk belge.",
      ],
      [
        "Markdown",
        "Markdown",
        "Düz metne birkaç işaretle başlık, liste ve bağlantı katan yazım biçimi.",
      ],
    ],
    hatalar: [
      [
        "Yalnız proje adını yazmak.",
        "Okuyan, ne yaptığını anlamak için kodu açmak zorunda kalır.",
        "Tek cümlelik açıklama ve çalıştırma adımını ekle.",
      ],
      [
        "Resme açıklama yazmamak.",
        "Resim yüklenmezse ya da ekran okuyucu kullanılırsa bilgi kaybolur.",
        "Köşeli ayraç içine resmin ne gösterdiğini yaz.",
      ],
    ],
    gercek: [
      "İşe alımda projene bakan kişi çoğu zaman yalnız README'yi okur; kodu ancak ilgisini çekerse açar.",
    ],
    kavram: [
      kv(
        "README'nin ilk cümlesi neyi söylemeli?",
        "Projenin ne işe yaradığını",
        {
          "Kaç satır kod olduğunu": "Okuyana ne yapacağını söylemez.",
          "Yazarın bütün özgeçmişini": "Konu projedir.",
          "Commit sayısını": "GitHub zaten gösterir.",
        },
        "Okuyan önce “bana yarar mı?” diye bakar.",
        "Yabancı biri ilk ne sorar?",
      ),
      kv(
        "Markdown'da ikinci düzey başlık nasıl yazılır?",
        "## Kullanım",
        {
          "// Kullanım": "Bu, kod yorumudur.",
          "**Kullanım**": "Kalın yazı yapar, başlık yapmaz.",
          "- Kullanım": "Madde imi yapar.",
        },
        "# sayısı başlığın düzeyini belirler.",
        "Birinci düzey başlıkta kaç # vardı?",
      ),
      kv(
        "Çalıştırma adımlarının doğru olduğunu nasıl anlarsın?",
        "Boş bir klasörde yalnız README'yi izleyerek denerim",
        {
          "Kendi klasörümde çalıştırırım":
            "Orada eksikler zaten kurulu olabilir.",
          "Uzun yazarım": "Uzunluk doğruluk göstermez.",
          "Çok # koyarım": "Başlık sayısı doğruluğu etkilemez.",
        },
        "Okuyanın bilgisayarını taklit edersin.",
        "Eksik kurulum nerede ortaya çıkar?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda klasörde kaç dosya görünür?",
        once: ILK,
        b: [
          "echo '# Proje' > README.md",
          "echo 'Açıklama' >> README.md",
          "git add README.md",
        ],
        a: "Dosya",
        o: "dosya",
        n: "sayfa.txt ve README.md: 2.",
        i: "İkinci echo yeni dosya mı açıyor?",
        t: [[3, "İkinci satır aynı README.md dosyasına ekler."]],
      },
      {
        s: "Uzaktaki main'de kaç commit vardır?",
        once: BAGLI,
        b: [
          "echo '# Proje' > README.md",
          "git add README.md",
          "git commit -m 'README ekle'",
          "git push",
        ],
        a: "Uzaktaki commit",
        o: "uzak",
        n: "İlk sayfa ve README: 2.",
        i: "Gönderilen commit'i de say.",
        t: [[1, "git push yeni commit'i de götürdü."]],
      },
      {
        s: "README'yi hazırladın, sonra hazırlıktan çıkardın. Sonunda kaç hazır dosya vardır?",
        once: [...ILK],
        b: [
          "echo '# Proje' > README.md",
          "echo 'Kurulum' > KURULUM.md",
          "git add .",
          "git restore --staged README.md",
        ],
        a: "Hazır dosya",
        o: "hazir",
        n: "restore --staged dosyayı silmez, yalnız hazırlık alanından çıkarır. KURULUM.md hazır kalır: 1.",
        i: "Son komut hangi alanı değiştirdi: çalışma klasörünü mü, hazırlık alanını mı?",
        t: [
          [2, "README.md hazırlıktan çıktı."],
          [0, "Yalnız adı yazılan dosya çıktı."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Birinci düzey başlık yaz.",
        k: ["echo '___ Stok Takip' > README.md"],
        a: [["#"]],
        n: "Tek # en büyük başlıktır.",
        i: "Markdown'da başlık işareti.",
        t: [[0, ["##"], "İki tane yazarsan ikinci düzey olur."]],
      },
      {
        s: "README'nin sonuna satır ekle, eskisi kalsın.",
        k: ["echo 'Python 3.12 gerekir' ___ README.md"],
        a: [[">>"]],
        once: ["echo '# Proje' > README.md"],
        n: ">> sona ekler, > üzerine yazar.",
        i: "Tek > eskisini siler.",
        t: [[0, [">"], "Bu, başlığı siler."]],
      },
      {
        s: "README'yi commit'e seç.",
        k: ["git add ___", "git commit -m 'README ekle'"],
        a: [["README.md", ".", "-A"]],
        once: [...ILK, "echo '# Proje' > README.md"],
        n: "Dosya adında büyük-küçük harf önemlidir.",
        i: "Dosyanın tam adı.",
        t: [[0, ["readme.txt"], "Böyle bir dosya yok."]],
      },
    ],
    kaynaklar: [
      github(
        "repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes",
        "About READMEs",
      ),
      github(
        "get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax",
        "Basic writing and formatting syntax",
      ),
    ],
  }),
  ders("g06-lisans", {
    neden:
      "Başkasının kodunu hangi koşulla kullanabileceğini ve kendi kodunu nasıl paylaşacağını bilirsin.",
    nerede: "Herkese açık her depoda.",
    hedefler: [
      "Lisanssız kodun neden serbest olmadığını açıklar.",
      "Yaygın lisansların temel farkını söyler.",
    ],
    on: ["g06-readme"],
    sure: 20,
    zorluk: 2,
    giris: [
      bolum("Açık olması serbest olduğu anlamına gelmez", [
        "Kodu yazan kişi onun hak sahibidir. GitHub'da herkese açık bir depoda lisans yoksa kodu okuyabilirsin ama kopyalayıp kendi projende kullanma izni verilmiş sayılmaz.",
        "Lisans, “kodumu şu koşullarla kullanabilirsin” diyen kısa bir belgedir. Deponun kökündeki LICENSE dosyasına yazılır.",
      ]),
      bolum(
        "Sık görülen üç lisans",
        "Bu tablo ilk fikir içindir; ayrıntı lisans metninin kendisindedir. Bu ders hukuki danışmanlık değildir.",
        tablo(
          ["Lisans", "Kullanan kişi ne yapabilir?", "Temel koşul"],
          ["MIT", "Kapalı projede de kullanabilir", "Lisans metnini korumak"],
          [
            "Apache-2.0",
            "Kapalı projede de kullanabilir",
            "Metni ve bildirimleri korumak; patent izni de içerir",
          ],
          [
            "GPL-3.0",
            "Kullanabilir ve değiştirebilir",
            "Dağıtırsa kaynağı aynı lisansla açmak",
          ],
        ),
      ),
      ornek(
        "Lisansı ekle",
        "GitHub, LICENSE dosyasını tanır ve deponun ana sayfasında gösterir. Gerçek projede tam lisans metnini koyarsın; GitHub yeni dosya eklerken hazır şablon da sunar.",
        [
          "echo 'MIT License' > LICENSE",
          "git add LICENSE",
          "git commit -m 'MIT lisansı ekle'",
          "ls",
        ],
        ILK,
      ),
    ],
    ayrinti: [
      bolum("Başkasının kodunu kullanırken", [
        "1. LICENSE dosyasını oku. 2. Koşulunu yerine getir: çoğunlukla lisans metnini ve hak sahibi satırını korumak gerekir. 3. Nereden aldığını yaz.",
        "Bu kural resim, simge, yazı tipi ve ses için de geçerlidir. İnternette bulunan resim “herkesin” değildir.",
      ]),
      bolum("Okul ve iş", [
        "Ödevinde başkasından aldığın parçayı kaynak göstererek belirt; lisans izin verse bile okulun kuralı farklı olabilir.",
        "İşyerinde yazdığın kodun hakkı çoğu zaman sözleşmeye bağlıdır. Paylaşmadan önce sor.",
      ]),
    ],
    terimler: [
      [
        "lisans",
        "license",
        "Kodun hangi koşullarla kullanılabileceğini söyleyen belge.",
      ],
      [
        "açık kaynak",
        "open source",
        "Kaynağı görülebilen ve lisansı kullanmaya, değiştirmeye, paylaşmaya izin veren yazılım.",
      ],
    ],
    hatalar: [
      [
        "GitHub'da görünen her kodu serbest sanmak.",
        "Lisans yoksa kullanım izni verilmemiştir.",
        "LICENSE dosyasına bak; yoksa yazardan izin iste.",
      ],
      [
        "Lisans metnini silip kodu kullanmak.",
        "MIT gibi en rahat lisansın bile koşulu budur.",
        "Metni ve hak sahibi satırını koru.",
      ],
    ],
    gercek: [
      "Şirketler, kullandıkları açık kaynak parçaların listesini ve lisanslarını “üçüncü taraf bildirimleri” diye ayrı bir dosyada tutar.",
    ],
    kavram: [
      kv(
        "Herkese açık bir depoda lisans yok. Kodu projende kullanabilir misin?",
        "Yazarın izni olmadan kullanamam",
        {
          "Evet, herkese açık": "Görmek, kullanma izni değildir.",
          "Evet, adımı yazarsam": "Ad yazmak izin yerine geçmez.",
          "Evet, 10 satırdan kısaysa": "Böyle genel bir kural yoktur.",
        },
        "Lisans yoksa haklar yazarda kalır.",
        "İzni veren belge hangisiydi?",
      ),
      kv(
        "MIT lisanslı bir kütüphaneyi kullanıyorsun. Ne yapmalısın?",
        "Lisans metnini korumalıyım",
        {
          "Projemi ücretsiz vermeliyim": "MIT böyle bir koşul koymaz.",
          "Kendi kodumu açmalıyım": "Bu koşul GPL türü lisanslarda vardır.",
          "Hiçbir şey": "Metni korumak koşuldur.",
        },
        "MIT'in temel koşulu bildirimi korumaktır.",
        "Tablodaki “temel koşul” sütununu hatırla.",
      ),
      kv(
        "Lisans dosyası çoğunlukla nerede durur?",
        "Deponun kökünde, LICENSE adıyla",
        {
          "Commit iletisinde": "İletiyi kimse lisans diye aramaz.",
          ".gitignore içinde": "Orası yok sayma kuralları içindir.",
          "Yalnız yazarın bilgisayarında": "Okuyan göremez.",
        },
        "GitHub bu dosyayı tanıyıp ana sayfada gösterir.",
        "Tanınması için adı ne olmalı?",
      ),
    ],
    olcu: [
      {
        s: "Sonunda kaç hazır dosya vardır?",
        once: ILK,
        b: [
          "echo 'MIT License' > LICENSE",
          "echo '# Proje' > README.md",
          "git add LICENSE",
        ],
        a: "Hazır dosya",
        o: "hazir",
        n: "Yalnız LICENSE seçildi: 1.",
        i: "README.md için git add yazıldı mı?",
        t: [[2, "README.md henüz seçilmedi."]],
      },
      {
        s: "Sonunda izlenmeyen kaç dosya vardır?",
        once: ILK,
        b: [
          "echo 'MIT License' > LICENSE",
          "echo '# Proje' > README.md",
          "git add LICENSE",
          "git commit -m 'Lisans'",
        ],
        a: "İzlenmeyen dosya",
        o: "izlenmeyen",
        n: "README.md bekliyor: 1.",
        i: "Git'e tanıtılmayan dosya hangisi?",
        t: [[0, "README.md hiç eklenmedi."]],
      },
      {
        s: "Lisans dosyasını yanlışlıkla sildin, sonra geri getirdin. Sonunda klasörde kaç dosya vardır?",
        once: [
          ...ILK,
          "echo 'MIT License' > LICENSE",
          "git add .",
          "git commit -m 'Lisans'",
        ],
        b: ["rm LICENSE", "git restore LICENSE"],
        a: "Dosya",
        o: "dosya",
        n: "restore, dosyayı hazırlık alanındaki kayıtlı hâlinden geri getirir: sayfa.txt ve LICENSE, 2.",
        i: "Dosya kaydedilmişti; restore onu nereden bulur?",
        t: [[1, "LICENSE geri geldi."]],
      },
    ],
    bosluk: [
      {
        s: "Lisansı GitHub'ın tanıdığı adla kaydet.",
        k: ["echo 'MIT License' > ___"],
        a: [["LICENSE", "LICENSE.txt", "LICENSE.md"]],
        n: "Bu adların hepsi tanınır.",
        i: "“Lisans” sözcüğünün İngilizcesi, büyük harflerle.",
        t: [[0, ["LISANS"], "GitHub Türkçe adı tanımaz."]],
      },
      {
        s: "Lisans dosyasını seç ve kaydet.",
        k: ["git ___ LICENSE", "git commit -m 'Lisans ekle'"],
        a: [["add"]],
        once: [...ILK, "echo 'MIT License' > LICENSE"],
        n: "Lisans da izlenen bir dosyadır.",
        i: "Seçme komutu.",
        t: [[0, ["license"], "Git'te böyle bir komut yoktur."]],
      },
      {
        s: "Lisansın hangi commit'te geldiğine bak.",
        k: ["git ___ --oneline"],
        a: [["log"]],
        once: [
          ...ILK,
          "echo 'MIT License' > LICENSE",
          "git add .",
          "git commit -m 'Lisans ekle'",
        ],
        n: "İyi ileti, aradığını hemen buldurur.",
        i: "Geçmişi listeleyen komut.",
        t: [[0, ["status"], "status geçmişi göstermez."]],
      },
    ],
    kaynaklar: [
      github(
        "repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository",
        "Licensing a repository",
      ),
      {
        title: "Choose a License",
        where: "choosealicense.com",
        url: "https://choosealicense.com/",
      },
    ],
  }),
  ders("g06-proje-sunumu", {
    neden:
      "Staj ya da iş görüşmesinde projeni göstermek için düzenli, güvenli ve çalıştırılabilir bir depo hazırlarsın.",
    nerede: "GitHub profilin, okul sunumun ve iş başvurun.",
    hedefler: [
      "Bir depoyu paylaşmadan önce denetler.",
      "Projeni üç dakikada anlatacak bir sıra kurar.",
    ],
    on: ["g06-readme", "g06-lisans", "g05-sizan-bilgi"],
    sure: 25,
    zorluk: 3,
    giris: [
      ornek(
        "Son denetim",
        "Paylaşmadan önce çalışma klasörünün temiz, geçmişin okunur ve gereksiz dosyaların dışarıda olduğuna bak.",
        ["git status", "git log --oneline", "ls -a"],
        [
          ...BAGLI,
          "echo 'cikti/' > .gitignore",
          "echo '# Sayfa' > README.md",
          "git add .",
          "git commit -m 'README ve yok sayma kuralı ekle'",
        ],
      ),
      bolum(
        "Bakan kişi neyi görür?",
        "Çoğu kişi bir depoya birkaç dakika ayırır. En üstte duran bilgiler belirleyicidir.",
        tablo(
          ["Yer", "Olması gereken"],
          ["Depo adı", "İşi anlatan, kısa: stok-takip"],
          ["Açıklama satırı", "Tek cümle: ne yapar, neyle yazıldı"],
          ["README", "Ekran görüntüsü ve çalıştırma adımı"],
          ["Commit listesi", "Anlamlı iletiler"],
          ["Releases", "Denenebilecek bir sürüm"],
        ),
      ),
      bolum("Üç dakikalık anlatım", [
        "1. Sorun: Kimin hangi işini kolaylaştırıyor? 2. Gösteri: Programı aç, en önemli tek işi yap. 3. Teknik karar: Neyi neden seçtin? 4. Zorluk: Hangi hatayla karşılaştın, nasıl çözdün? 5. Sonraki adım: Ne eklemek istersin?",
        "En çok ilgi çeken bölüm dördüncüsüdür; commit geçmişin bunun kanıtıdır.",
      ]),
    ],
    ayrinti: [
      bolum("Paylaşmadan önce güvenlik", [
        "Parola, anahtar, gerçek kişi bilgisi ve başkasının dosyası var mı diye bak. Dosyayı şimdi silmek yetmez; geçmişte duruyorsa herkes görebilir.",
        "Geçmişte gizli bilgi varsa önce o parolayı değiştir, sonra depoyu açmayı düşün.",
      ]),
      bolum("Takım projesinde payını göster", [
        "Neyi senin yaptığını README'de açıkça yaz: “Arama ve kayıt bölümünü ben yazdım.” Commit geçmişi ve pull request'ler bunu destekler.",
        "Hazır aldığın parçayı kendin yazmış gibi sunma. Kaynağını söylemek güven verir.",
      ]),
    ],
    terimler: [
      [
        "portfolyo",
        "portfolio",
        "Yapabildiklerini gösteren seçilmiş projeler.",
      ],
      [
        "sabitlenmiş depo",
        "pinned repository",
        "GitHub profilinin en üstünde gösterilmesini seçtiğin depo.",
      ],
    ],
    hatalar: [
      [
        "Yarım kalmış on projeyi birden göstermek.",
        "Bakan kişi hangisine bakacağını bilemez.",
        "En iyi iki ya da üç projeyi öne çıkar.",
      ],
      [
        "Sunumda kodu satır satır okumak.",
        "Dinleyen, programın ne yaptığını göremez.",
        "Önce programı çalıştır, sonra tek bir önemli bölümü göster.",
      ],
    ],
    gercek: [
      "Bitirme projelerindeki “Teslim notu” bölümü bu anlatımın taslağıdır; oradaki cümleleri README'ye taşıyabilirsin.",
    ],
    kavram: [
      kv(
        "Sunuma nasıl başlarsın?",
        "Programın çözdüğü sorunu söyleyip çalıştırarak",
        {
          "İlk dosyanın ilk satırını okuyarak":
            "Dinleyen neye baktığını bilmez.",
          "Kaç saat harcadığını anlatarak": "Programın değerini göstermez.",
          "Bütün commit'leri tek tek açarak": "Zaman yetmez, konu dağılır.",
        },
        "Önce ne işe yaradığı anlaşılmalı.",
        "Dinleyen ilk neyi merak eder?",
      ),
      kv(
        "Deponda eskiden commit edilmiş bir parola var. Dosyayı sildin. Paylaşabilir misin?",
        "Hayır, geçmişte duruyor; önce parolayı değiştiririm",
        {
          "Evet, dosya artık yok": "Eski commit'te hâlâ okunur.",
          "Evet, kimse bakmaz": "Otomatik tarayıcılar bakar.",
          "Evet, README yazarsam": "README geçmişi gizlemez.",
        },
        "Silmek yalnız son hâli değiştirir.",
        "git show eski commit'i gösterir mi?",
      ),
      kv(
        "Takım projesinde kendi payını en iyi ne gösterir?",
        "README'deki açık bir cümle ve commit geçmişi",
        {
          "Depoyu kendi adına kopyalamak": "Başkalarının emeğini gizler.",
          "Öteki adları silmek": "Yanıltıcıdır.",
          "Hiç söylememek": "Bakan kişi bilemez.",
        },
        "Açıkça söylenen ve kanıtlanan pay güven verir.",
        "Hangisi hem dürüst hem denetlenebilir?",
      ),
    ],
    olcu: [
      {
        s: "Paylaşmadan önce gönderilmemiş kaç commit'in var?",
        once: BAGLI,
        b: [
          "echo '# Sayfa' > README.md",
          "git add .",
          "git commit -m 'README ekle'",
          "echo 'MIT License' > LICENSE",
          "git add .",
          "git commit -m 'Lisans ekle'",
        ],
        a: "Gönderilmemiş commit",
        o: "ileri",
        n: "README ve lisans commit'leri bekliyor: 2.",
        i: "Hiç git push yazıldı mı?",
        t: [[0, "Commit yapmak göndermek değildir."]],
      },
      {
        s: "Kaç dosya izlenmeyen olarak görünür?",
        once: ILK,
        b: [
          "echo 'cikti/' > .gitignore",
          "echo 'x' > cikti/program.exe",
          "echo '# Sayfa' > README.md",
        ],
        a: "İzlenmeyen dosya",
        o: "izlenmeyen",
        n: ".gitignore ve README.md görünür, cikti/ yok sayılır: 2.",
        i: ".gitignore dosyasının kendisi de yeni bir dosyadır.",
        t: [
          [3, "cikti/ klasörü yok sayılıyor."],
          [1, ".gitignore da henüz izlenmiyor."],
        ],
      },
      {
        s: "Sunumdan önce son iki deneme commit'ini tek commit'te topladın. Gönderilmemiş kaç commit'in var?",
        once: [
          ...BAGLI,
          "echo 'a' > giris.txt",
          "git add .",
          "git commit -m 'deneme'",
          "echo 'b' >> giris.txt",
          "git commit -am 'deneme 2'",
        ],
        b: ["git reset --soft HEAD~2", "git commit -m 'Giriş bölümünü ekle'"],
        a: "Gönderilmemiş commit",
        o: "ileri",
        n: "reset --soft dalın ucunu iki geri aldı, içerik hazırlık alanında kaldı ve tek commit oldu: 1.",
        i: "reset --soft sonrasında değişiklikler nerede bekler?",
        t: [
          [2, "İki deneme commit'inin yerine tek commit geldi."],
          [0, "Yeni commit henüz gönderilmedi."],
        ],
      },
    ],
    bosluk: [
      {
        s: "Çalışma klasörünün temiz olduğunu denetle.",
        k: ["git ___"],
        a: [["status"]],
        once: BAGLI,
        n: "“working tree clean” görmek istersin.",
        i: "“Durum” sözcüğünün İngilizcesi.",
        t: [[0, ["log"], "log geçmişi gösterir."]],
      },
      {
        s: "Sunacağın sürümü işaretle.",
        k: ["git tag -a ___ -m 'Sunum sürümü'"],
        a: [["v1.0.0", "sunum"]],
        once: ILK,
        n: "Sunumdan sonra çalışmayı sürdürsen de gösterdiğin hâl bellidir.",
        i: "İlk kararlı sürümün numarası; v ile başlar.",
        t: [[0, ["yeni sürüm"], "Etiket adında boşluk olamaz."]],
      },
      {
        s: "Hazırladıklarını gönder.",
        k: ["git commit -m 'README ekle'", "git ___"],
        a: [["push", "push origin main"]],
        once: [...BAGLI, "echo '# Sayfa' > README.md", "git add ."],
        n: "Göndermediğin commit'i bakan kişi göremez.",
        i: "Uzak depoya götüren komut.",
        t: [[0, ["pull"], "pull getirir."]],
      },
    ],
    kaynaklar: [
      github(
        "account-and-profile/tutorials/personalize-your-profile",
        "Personalize your profile",
      ),
      github(
        "repositories/creating-and-managing-repositories/best-practices-for-repositories",
        "Best practices for repositories",
      ),
    ],
  }),
);
