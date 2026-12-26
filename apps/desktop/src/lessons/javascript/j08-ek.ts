/** J08 ek dersi: verinin nerede ve ne kadar süre saklanacağını seçmek. */
import { api, bolum, ders, int, pick } from "./ortak.ts";

export const EK = [
  ders("j08-oturum-kaydi", {
    neden:
      "Yarım kalmış bir form sekme kapanınca silinsin mi, yarın da dursun mu? Yanıta göre değişken, SessionStorage ya da LocalStorage seçilir.",
    nerede: "Çok adımlı form, süzgeç seçimi, tema ayarı, geçici sepet.",
    hedefler: [
      "Değişken, SessionStorage ve LocalStorage'ın ömrünü ayırır.",
      "Bir bilgi için doğru yeri gerekçesiyle seçer.",
    ],
    on: ["j08-yerel-kayit"],
    sure: 25,
    zorluk: 2,
    giris: [
      bolum(
        "Üç yer, üç ömür",
        "Değişken sayfa yenilenince kaybolur. SessionStorage aynı sekmede yenilemeye dayanır, sekme kapanınca silinir. LocalStorage tarayıcı kapansa da durur.",
        undefined,
        undefined,
        {
          table: {
            head: [
              "Yer",
              "Sayfa yenilenince",
              "Sekme kapanınca",
              "Başka sekmede",
            ],
            rows: [
              ["Değişken", "silinir", "silinir", "görünmez"],
              ["SessionStorage", "durur", "silinir", "görünmez"],
              ["LocalStorage", "durur", "durur", "aynı sitede görünür"],
            ],
          },
        },
      ),
      bolum(
        "Kullanımı aynıdır",
        "SessionStorage da setItem, getItem ve removeItem ile çalışır ve yalnız metin saklar.",
        `
        sessionStorage.setItem('adim', 2);
        const adim = Number(sessionStorage.getItem('adim'));
        console.log(adim + 1);
        console.log(sessionStorage.getItem('yok'));
        `,
        `
        3
        null
        `,
      ),
      bolum(
        "İki kayıt birbirine karışmaz",
        "Aynı adı iki yerde de kullanabilirsin; değerler ayrı durur.",
        `
        sessionStorage.setItem('tema', 'koyu');
        localStorage.setItem('tema', 'açık');
        console.log(sessionStorage.getItem('tema'));
        console.log(localStorage.getItem('tema'));
        `,
        `
        koyu
        açık
        `,
      ),
    ],
    ayrinti: [
      bolum(
        "Yarım kalan formu geri getirmek",
        "Kullanıcı yazdıkça taslağı sakla, sayfa açılınca geri koy, gönderince sil. Böylece yanlışlıkla yenilemek yazılanları yok etmez.",
        `
        const alan = document.querySelector('input');
        alan.value = sessionStorage.getItem('taslak') ?? '';
        alan.addEventListener('input', () => {
            sessionStorage.setItem('taslak', alan.value);
            console.log('saklandı:', alan.value);
        });
        `,
        "saklandı: Merhaba",
        {
          html: "<label>Not <input></label>",
          olaylar: ["yaz input=Merhaba"],
        },
      ),
      bolum("Seçerken sorulacak üç soru", [
        "Yarın da gerekli mi? Evetse LocalStorage. Yalnız bu iş bitene kadarsa SessionStorage. Yenilenince kaybolması sorun değilse değişken yeter.",
        "Başka bir aygıtta da görünmesi gerekiyorsa hiçbiri yetmez; veri sunucuda durmalıdır.",
      ]),
      bolum(
        "Gizli bilgi için uygun değildir",
        "Sayfada çalışan her betik iki kaydı da okuyabilir. Parola ve erişim anahtarı buraya yazılmaz.",
      ),
      bolum(
        "Bu laboratuvarda",
        "PraxByte laboratuvarında localStorage içeriği dosyanla birlikte saklanır. sessionStorage ise her çalıştırmada boş başlar; bu, sekmeyi kapatıp yeniden açmaya benzer.",
      ),
      bolum(
        "C++ ile farkı",
        "Masaüstü programında geçici veri bellekte, kalıcı veri dosyada durur; ikisini de sen yönetirsin. Tarayıcı dosya açtırmaz, yerine ömrü belli bu iki kaydı verir.",
      ),
    ],
    terimler: [
      [
        "oturum kaydı",
        "SessionStorage",
        "Sekme açık kaldığı sürece duran, metin saklayan tarayıcı kaydı.",
      ],
      [
        "ömür",
        "lifetime",
        "Bir verinin oluşmasından silinmesine kadar geçen süre.",
      ],
    ],
    hatalar: [
      [
        "Kalıcı ayarı SessionStorage'a yazmak",
        "Sekme kapanınca ayar kaybolur.",
        "LocalStorage kullan.",
      ],
      [
        "Yarım formu LocalStorage'a yazıp silmemek",
        "Haftalar sonra eski taslak geri gelir.",
        "SessionStorage kullan ya da gönderince sil.",
      ],
      [
        "Nesneyi doğrudan saklamak",
        "Metne çevrilir ve [object Object] olur.",
        "JSON.stringify ile yaz, JSON.parse ile oku.",
      ],
    ],
    gercek: [
      "Çok adımlı ödeme ekranında bulunduğun adım oturum kaydında durur.",
      "Tema seçimi kalıcıdır; LocalStorage'da saklanır.",
    ],
    kavram: [
      {
        s: "Kullanıcı sayfayı yeniledi ama sekmeyi kapatmadı. Hangisi kaybolur?",
        d: "Değişkenler",
        y: {
          SessionStorage: "Yenilemeye dayanır.",
          LocalStorage: "Tarayıcı kapansa da durur.",
        },
        n: "Yenileme programı baştan başlatır; değişkenler yeniden kurulur.",
        i: "Programın kendi belleğinde ne var?",
      },
      {
        s: "Tema seçimi yarın da geçerli olsun. Nereye yazılır?",
        d: "LocalStorage",
        y: {
          SessionStorage: "Sekme kapanınca silinir.",
          "Bir let değişkeni": "Yenileyince silinir.",
        },
        n: "Kalıcı ve gizli olmayan küçük ayar için uygundur.",
        i: "En uzun ömürlü olan.",
      },
      {
        s: "İki sekmede aynı site açık. Birinci sekmenin SessionStorage'ı ikincide görünür mü?",
        d: "Hayır, her sekmenin kendi kaydı vardır",
        y: {
          "Evet, aynı sitedir": "Bu, LocalStorage için doğrudur.",
          "Yalnız yenileyince": "Yenilemek kayıtları birleştirmez.",
        },
        n: "Oturum kaydı sekmeye aittir.",
        i: "“Oturum” burada sekme demektir.",
      },
    ],
    cikti: [
      (r) => {
        const [a, b] = [int(r, 1, 9), int(r, 1, 9)];
        return {
          k: `
          sessionStorage.setItem('n', ${a});
          localStorage.setItem('n', ${b});
          sessionStorage.removeItem('n');
          console.log(sessionStorage.getItem('n'), localStorage.getItem('n'));
          `,
          c: `null ${b}`,
          n: "Yalnız oturum kaydındaki silindi.",
          i: "Hangi kayıttan siliniyor?",
          t: [["null null", "İki kayıt ayrıdır; diğeri durur."]],
        };
      },
      (r) => {
        const v = int(r, 1, 9);
        return {
          k: `
          sessionStorage.setItem('n', ${v});
          const n = sessionStorage.getItem('n');
          console.log(typeof n, n + 1);
          `,
          c: `string ${v}1`,
          n: "Kayıttan metin gelir; + metinleri birleştirir.",
          i: "Kayıt yalnız ne saklar?",
          t: [[`number ${v + 1}`, "Sayı yazsan da metin olarak saklanır."]],
        };
      },
      (r) => {
        const v = pick(r, ["b", "ev", "çay"]);
        return {
          k: `
        sessionStorage.setItem('l', JSON.stringify(['a', '${v}']));
        const l = JSON.parse(sessionStorage.getItem('l'));
        console.log(l.length, l[1]);
        `,
          c: `2 ${v}`,
          n: "Dizi JSON metni olarak yazılıp geri okundu.",
          i: "parse ne üretir?",
        };
      },
    ],
    bosluk: [
      {
        s: "Kayıt yoksa 1. adımdan başla.",
        k: `
        const adim = Number(sessionStorage.getItem('adim') ___ 1);
        console.log(adim);
        `,
        a: [["??", "||"]],
        c: "1",
        n: "Olmayan kayıt null verir; ?? varsayılana geçer.",
        i: "null için sağdakini veren işleç.",
        t: [[0, ["&&"], "null && 1 sonucu null'dur; Number(null) 0 verir."]],
      },
      (r) => {
        const v = pick(r, ["koyu", "açık"]);
        return {
          s: "Yalnız bu sekmede dursun.",
          k: `
          ___.setItem('tema', '${v}');
          console.log(sessionStorage.getItem('tema'));
          `,
          a: [["sessionStorage", "window.sessionStorage"]],
          c: v,
          n: "Oturum kaydı sekmeyle birlikte silinir.",
          i: "“Session” oturum demektir.",
          t: [[0, ["localStorage"], "O kayıt kalıcıdır ve ayrı durur."]],
        };
      },
      {
        s: "Form gönderilince yalnız taslağı sil.",
        k: `
        sessionStorage.setItem('taslak', 'x');
        sessionStorage.setItem('adim', 2);
        sessionStorage.___('taslak');
        console.log(sessionStorage.getItem('taslak'), sessionStorage.getItem('adim'));
        `,
        a: [["removeItem"]],
        c: "null 2",
        n: "removeItem tek kaydı siler.",
        i: "Kaldırmak.",
        t: [
          [
            0,
            ["clear"],
            "clear her şeyi siler; tek kayıt için fazla geniştir.",
          ],
        ],
      },
    ],
    kaynaklar: [
      api("Window/sessionStorage", "Window: sessionStorage"),
      api("Web_Storage_API", "Web Storage API"),
    ],
  }),
];
