/**
 * Git laboratuvarının görevleri (0.9.6). Görev, komutun yazılışına değil deponun son hâline bakar; doğru sonuca
 * götüren her yol kabul edilir. `cozum` birim testinde çalıştırılır ve bütün koşulları sağlamalıdır.
 */
import { cev } from "../dil/index.ts";
import {
  type Adim,
  agacAl,
  atalar,
  basCommit,
  basDali,
  type Depo,
  durum,
} from "./depo.ts";

export interface GitGorevi {
  id: string;
  ad: string;
  hikaye: string;
  ders: string;
  once: Adim[];
  kosullar: [metin: string, oldu: (d: Depo) => boolean][];
  ipuclari: string[];
  cozum: string[];
}
const ILK: Adim[] = [
  "git init",
  "echo 'Kahve listesi' > menu.txt",
  "git add menu.txt",
  "git commit -m 'Menüyü başlat'",
];
const say = (d: Depo) => atalar(d, basCommit(d)).size;
const son = (d: Depo) => d.commitler[basCommit(d) ?? ""];
const temiz = (d: Depo) => {
  const s = durum(d);
  return !s.hazir.length && !s.degisen.length && !d.birlesme;
};

export const GOREVLER: GitGorevi[] = [
  {
    id: "ilk-commit",
    ad: cev("İlk commit"),
    hikaye: cev(
      "Klasörde bir alışveriş listesi var. Onu bir depoya koy ve ilk kez kaydet.",
    ),
    ders: "git.g01-hazirla-ve-kaydet",
    once: ["echo 'Süt' > liste.txt"],
    kosullar: [
      [cev("Klasör bir Git deposu"), (d) => d.kurulu],
      [
        cev("liste.txt commit edildi"),
        (d) => agacAl(d, basCommit(d))["liste.txt"] !== undefined,
      ],
      [cev("Bekleyen değişiklik yok"), (d) => d.kurulu && temiz(d)],
    ],
    ipuclari: [
      cev("Üç adım var: depoyu başlat, dosyayı seç, kaydet."),
      cev("git init, git add liste.txt, sonra -m ile iletili bir commit."),
    ],
    cozum: ["git init", "git add liste.txt", "git commit -m 'Listeyi ekle'"],
  },
  {
    id: "secerek-kaydet",
    ad: cev("Yalnız doğru dosya"),
    hikaye: cev(
      "Menüyü ve kişisel notunu değiştirdin. Yalnız menüyü kaydet; notun commit'e girmesin.",
    ),
    ders: "git.g01-hazirla-ve-kaydet",
    once: [...ILK, "echo 'Latte' >> menu.txt", "echo 'Pastayı al' > notum.txt"],
    kosullar: [
      [cev("Yeni bir commit var"), (d) => say(d) === 2],
      [
        cev("menu.txt'nin yeni hâli kaydedildi"),
        (d) => (agacAl(d, basCommit(d))["menu.txt"] ?? "").includes("Latte"),
      ],
      [
        cev("notum.txt geçmişe girmedi ama klasörde duruyor"),
        (d) =>
          agacAl(d, basCommit(d))["notum.txt"] === undefined &&
          d.dosyalar["notum.txt"] !== undefined,
      ],
    ],
    ipuclari: [
      cev("git add . bütün dosyaları seçer. Burada dosya adını yaz."),
      cev("git add menu.txt, ardından git commit."),
    ],
    cozum: ["git add menu.txt", "git commit -m 'Latte ekle'"],
  },
  {
    id: "gizli-dosya",
    ad: cev("Parolayı dışarıda tut"),
    hikaye: cev(
      "Klasörde parola içeren .env dosyası var. Git'in onu hiç görmemesini sağla ve kuralı kaydet.",
    ),
    ders: "git.g01-yok-sayma",
    once: [...ILK, "echo 'PAROLA=ornek' > .env"],
    kosullar: [
      [
        cev(".env artık izlenmeyenlerde görünmüyor"),
        (d) => !durum(d).izlenmeyen.includes(".env"),
      ],
      [
        cev(".env hiçbir commit'te yok"),
        (d) => Object.values(d.commitler).every((c) => !(".env" in c.agac)),
      ],
      [
        cev(".gitignore commit edildi"),
        (d) => agacAl(d, basCommit(d))[".gitignore"] !== undefined,
      ],
    ],
    ipuclari: [
      cev("Kurallar .gitignore adlı dosyaya yazılır."),
      cev("echo '.env' > .gitignore ile dosyayı oluştur, sonra onu kaydet."),
    ],
    cozum: [
      "echo '.env' > .gitignore",
      "git add .gitignore",
      "git commit -m 'Parola dosyasını yok say'",
    ],
  },
  {
    id: "bozulan-dosya",
    ad: cev("Bozulan dosya"),
    hikaye: cev(
      "Menünün üstüne yanlışlıkla başka bir şey yazdın. Dosyayı son kaydedilen hâline döndür.",
    ),
    ders: "git.g02-degisikligi-geri-al",
    once: [...ILK, "echo 'asdf' > menu.txt"],
    kosullar: [
      [
        cev("menu.txt yine “Kahve listesi” diyor"),
        (d) => d.dosyalar["menu.txt"] === "Kahve listesi\n",
      ],
      [cev("Yeni commit eklenmedi"), (d) => say(d) === 1 && temiz(d)],
    ],
    ipuclari: [
      cev("Değişiklik kaydedilmedi; dosyayı son commit'ten geri alabilirsin."),
      cev("git restore ve dosyanın adı."),
    ],
    cozum: ["git restore menu.txt"],
  },
  {
    id: "yayindaki-hata",
    ad: cev("Yayındaki hatalı commit"),
    hikaye: cev(
      "Son commit fiyatları bozdu ve herkese gönderildi. Geçmişi silmeden etkisini geri al.",
    ),
    ders: "git.g02-commiti-geri-al",
    once: [
      ...ILK,
      "echo 'Çay: 20' > fiyat.txt",
      "git add .",
      "git commit -m 'Fiyatları ekle'",
      "echo 'Çay: 2000' > fiyat.txt",
      "git commit -am 'Fiyatları güncelle'",
      "git remote add origin https://github.com/ornek/proje.git",
      "git push -u origin main",
    ],
    kosullar: [
      [
        cev("fiyat.txt yine “Çay: 20” diyor"),
        (d) => agacAl(d, basCommit(d))["fiyat.txt"] === "Çay: 20\n",
      ],
      [cev("Eski commit'ler geçmişte duruyor"), (d) => say(d) === 4],
      [
        cev("Düzeltme uzak depoya gönderildi"),
        (d) => d.sunucu?.dallar.main === basCommit(d) && say(d) === 4,
      ],
    ],
    ipuclari: [
      cev("Paylaşılmış commit'te reset yerine tersini ekleyen komutu kullan."),
      cev("git revert --no-edit HEAD, ardından git push."),
    ],
    cozum: ["git revert --no-edit HEAD", "git push"],
  },
  {
    id: "ayri-dal",
    ad: cev("Kendi dalında çalış"),
    hikaye: cev(
      "Tatlı menüsünü main'i bozmadan hazırla: “tatli” adlı bir dal aç, tatli.txt dosyasını orada kaydet, sonra main'e al.",
    ),
    ders: "git.g03-birlestirme",
    once: ILK,
    kosullar: [
      [
        cev("tatli.txt main dalında kayıtlı"),
        (d) => agacAl(d, d.dallar.main ?? null)["tatli.txt"] !== undefined,
      ],
      [
        cev("Commit “tatli” adlı dalda yapıldı"),
        (d) => {
          const t = d.dallar.tatli;
          return !!t && agacAl(d, t)["tatli.txt"] !== undefined;
        },
      ],
      [cev("Şu an main dalındasın"), (d) => basDali(d) === "main"],
    ],
    ipuclari: [
      cev("git switch -c tatli ile başla. Birleştirmeden önce main'e dön."),
      cev(
        "Dosyayı oluştur, git add ve git commit yap; git switch main, git merge tatli.",
      ),
    ],
    cozum: [
      "git switch -c tatli",
      "echo 'Sütlaç' > tatli.txt",
      "git add tatli.txt",
      "git commit -m 'Tatlı menüsü'",
      "git switch main",
      "git merge tatli",
    ],
  },
  {
    id: "cakisma",
    ad: cev("İki farklı fiyat"),
    hikaye: cev(
      "main'de çay 25, zam dalında 30 lira. zam dalını birleştir, çakışmayı çözüp çayı 30 lira yap.",
    ),
    ders: "git.g03-cakisma",
    once: [
      "git init",
      "echo 'Çay: 20' > fiyat.txt",
      "git add .",
      "git commit -m 'Fiyatlar'",
      "git switch -c zam",
      "echo 'Çay: 30' > fiyat.txt",
      "git commit -am 'Çay 30 lira'",
      "git switch main",
      "echo 'Çay: 25' > fiyat.txt",
      "git commit -am 'Çay 25 lira'",
    ],
    kosullar: [
      [
        cev("Birleştirme tamamlandı"),
        (d) => !d.birlesme && son(d)?.ebeveyn.length === 2,
      ],
      [
        cev("fiyat.txt yalnız “Çay: 30” diyor"),
        (d) => agacAl(d, basCommit(d))["fiyat.txt"]?.trim() === "Çay: 30",
      ],
    ],
    ipuclari: [
      cev("git merge zam yaz, sonra dosyayı aç ve üç işaret satırını kaldır."),
      cev(
        "Dosyayı düzelttikten sonra git add ve git commit birleştirmeyi bitirir.",
      ),
    ],
    cozum: [
      "git merge zam",
      "echo 'Çay: 30' > fiyat.txt",
      "git add fiyat.txt",
      "git commit -m 'zam dalını birleştir'",
    ],
  },
  {
    id: "reddedilen-push",
    ad: cev("Reddedilen push"),
    hikaye: cev(
      "Sen çalışırken Deniz de uzak depoya bir commit gönderdi. İkinizin işi de kaybolmadan kendi commit'ini gönder.",
    ),
    ders: "git.g04-fetch-ve-pull",
    once: [
      ...ILK,
      "git remote add origin https://github.com/ornek/proje.git",
      "git push -u origin main",
      { arkadas: ["tatli.txt", "Sütlaç\n", "Tatlıları ekle"] },
      "echo 'Latte' >> menu.txt",
      "git commit -am 'Latte ekle'",
    ],
    kosullar: [
      [
        cev("Deniz'in tatli.txt dosyası sende de var"),
        (d) => agacAl(d, basCommit(d))["tatli.txt"] !== undefined,
      ],
      [
        cev("Uzak depoda iki commit de var"),
        (d) => {
          const a = agacAl(d, d.sunucu?.dallar.main ?? null);
          return (
            a["tatli.txt"] !== undefined &&
            (a["menu.txt"] ?? "").includes("Latte")
          );
        },
      ],
    ],
    ipuclari: [
      cev("git push dene ve iletiyi oku: önce almalısın."),
      cev("git pull --no-rebase, ardından git push. --force kullanma."),
    ],
    cozum: ["git pull --no-rebase", "git push"],
  },
  {
    id: "yarim-is",
    ad: cev("Yarım kalan iş"),
    hikaye: cev(
      "Çay listesini yazarken acil bir düzeltme istendi. Yarım işi kenara koy, fiyat.txt dosyasındaki sıfırı 45 yapıp kaydet, sonra yarım işine dön.",
    ),
    ders: "git.g02-stash",
    once: [
      ...ILK,
      "echo 'Kahve: 0' > fiyat.txt",
      "git add fiyat.txt",
      "git commit -m 'Fiyatı ekle'",
      "echo 'Çay (yarım)' >> menu.txt",
    ],
    kosullar: [
      [
        cev("Son commit fiyatı 45 yapıyor"),
        (d) => agacAl(d, basCommit(d))["fiyat.txt"]?.trim() === "Kahve: 45",
      ],
      [
        cev("Yarım iş hiçbir commit'e girmedi"),
        (d) => !(agacAl(d, basCommit(d))["menu.txt"] ?? "").includes("yarım"),
      ],
      [
        cev("Yarım iş menu.txt dosyasında duruyor"),
        (d) => (d.dosyalar["menu.txt"] ?? "").includes("yarım"),
      ],
      [cev("Kenarda unutulmuş iş yok"), (d) => d.zula.length === 0],
    ],
    ipuclari: [
      cev("git stash yarım işi kenara koyar; git status ile denetle."),
      cev("Düzeltmeyi commit ettikten sonra git stash pop yaz."),
    ],
    cozum: [
      "git stash",
      "echo 'Kahve: 45' > fiyat.txt",
      "git commit -am 'Kahve fiyatını düzelt'",
      "git stash pop",
    ],
  },
  {
    id: "arkadas-katkisi",
    ad: cev("Arkadaşının katkısını birleştir"),
    hikaye: cev(
      "Deniz tatlı listesini kendi dalında hazırlayıp gönderdi. Dalı getir, ne eklediğine bak, main'e birleştir ve sonucu uzak depoya gönder.",
    ),
    ders: "git.g05-kod-inceleme",
    once: [
      ...ILK,
      "git remote add origin https://github.com/ornek/proje.git",
      "git push -u origin main",
      { arkadas: ["tatli.txt", "Sütlaç\n", "Tatlıları ekle", "tatli"] },
    ],
    kosullar: [
      [
        cev("tatli.txt main dalında"),
        (d) => agacAl(d, d.dallar.main ?? null)["tatli.txt"] !== undefined,
      ],
      [
        cev("Uzak depodaki main de tatli.txt dosyasını içeriyor"),
        (d) =>
          agacAl(d, d.sunucu?.dallar.main ?? null)["tatli.txt"] !== undefined,
      ],
      [cev("Bekleyen değişiklik yok"), temiz],
    ],
    ipuclari: [
      cev("git fetch dalı getirir; git diff main origin/tatli farkı gösterir."),
      cev("main dalındayken git merge origin/tatli, ardından git push."),
    ],
    cozum: [
      "git fetch",
      "git diff main origin/tatli",
      "git merge origin/tatli",
      "git push",
    ],
  },
  {
    id: "surum-hazirla",
    ad: cev("Sürüm hazırla"),
    hikaye: cev(
      "v1.0.0 sürümünden sonra yalnız bir hata düzeltildi. CHANGELOG.md dosyasına sürüm notu yaz, commit et, doğru sürüm numarasıyla etiketle ve hepsini gönder.",
    ),
    ders: "git.g06-surum-numarasi",
    once: [
      ...ILK,
      "git tag -a v1.0.0 -m 'İlk sürüm'",
      "git remote add origin https://github.com/ornek/proje.git",
      "git push -u origin main",
      "git push origin v1.0.0",
      "echo 'Filtre kahve' >> menu.txt",
      "git commit -am 'Eksik satırı düzelt'",
    ],
    kosullar: [
      [
        cev("CHANGELOG.md commit edildi ve 1.0.1'den söz ediyor"),
        (d) =>
          (agacAl(d, basCommit(d))["CHANGELOG.md"] ?? "").includes("1.0.1"),
      ],
      [
        cev("v1.0.1 etiketi son commit'i gösteriyor"),
        (d) => d.etiketler["v1.0.1"]?.commit === basCommit(d),
      ],
      [
        cev("Dal ve etiket uzak depoda"),
        (d) =>
          d.sunucu?.dallar.main === basCommit(d) &&
          d.sunucu?.etiketler?.["v1.0.1"] !== undefined,
      ],
    ],
    ipuclari: [
      cev("Yalnız hata düzeltildiyse üç sayıdan sonuncusu artar."),
      cev(
        "Önce notu commit et, sonra etiketle. git push dalı, git push origin v1.0.1 etiketi gönderir.",
      ),
    ],
    cozum: [
      "echo '1.0.1: Eksik satır düzeltildi' > CHANGELOG.md",
      "git add CHANGELOG.md",
      "git commit -m '1.0.1 sürüm notu'",
      "git tag -a v1.0.1 -m 'Hata düzeltmesi'",
      "git push",
      "git push origin v1.0.1",
    ],
  },
  {
    id: "temiz-gecmis",
    ad: cev("Dalını güncelle"),
    hikaye: cev(
      "arama dalın yalnız sende. Bu sırada main ilerledi. Birleştirme commit'i oluşturmadan dalını main'in ucuna taşı.",
    ),
    ders: "git.g03-rebase",
    once: [
      ...ILK,
      "git switch -c arama",
      "echo 'Ara' > arama.txt",
      "git add arama.txt",
      "git commit -m 'Arama ekle'",
      "git switch main",
      "echo 'Çay' >> menu.txt",
      "git commit -am 'Çay ekle'",
      "git switch arama",
    ],
    kosullar: [
      [
        cev("arama dalı main'deki son commit'i içeriyor"),
        (d) =>
          !!d.dallar.arama &&
          atalar(d, d.dallar.arama).has(d.dallar.main ?? ""),
      ],
      [
        cev("Birleştirme commit'i yok, senin işin duruyor"),
        (d) => {
          const c = d.commitler[d.dallar.arama ?? ""];
          return (
            c?.ebeveyn.length === 1 &&
            agacAl(d, c.kimlik)["arama.txt"] !== undefined
          );
        },
      ],
    ],
    ipuclari: [
      cev("arama dalındayken main'i yeni taban yap."),
      cev("git rebase main yaz, sonra git log --oneline ile sıraya bak."),
    ],
    cozum: ["git rebase main"],
  },
];
