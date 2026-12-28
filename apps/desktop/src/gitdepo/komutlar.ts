/** Komutların tek cümlelik açıklaması (0.9.6): laboratuvardaki `git help` ve ders yardımcısı kullanır. */
import { cev } from "../dil/index.ts";

type Aciklama = [
  kalip: RegExp,
  metin: (m: RegExpMatchArray) => string,
  ders: string,
];

/** `git help` listesi. */
export const YARDIM: [komut: string, anlam: string][] = [
  ["git init", cev("Bu klasörde depo başlatır")],
  ["git clone adres", cev("Uzak depoyu geçmişiyle kopyalar")],
  ["git status", cev("Durumu ve sıradaki adımı söyler")],
  ["git add dosya", cev("Değişikliği sonraki commit için seçer")],
  ["git commit -m 'ileti'", cev("Seçilenleri kaydeder")],
  ["git log --oneline", cev("Geçmişi kısa listeler")],
  ["git show commit", cev("Bir commit'in iletisini ve farkını gösterir")],
  ["git diff [--staged]", cev("Farkı satır satır gösterir")],
  ["git restore [--staged] dosya", cev("Değişikliği geri alır")],
  ["git revert commit", cev("Commit'in tersini yeni commit olarak ekler")],
  ["git reset [--soft|--hard] commit", cev("Dalı eski bir commit'e taşır")],
  ["git stash", cev("Yarım işi kenara koyar")],
  ["git stash pop", cev("Kenardaki işi geri getirir")],
  ["git branch [-d] ad", cev("Dalları listeler, açar, siler")],
  ["git switch [-c] ad", cev("Dala geçer; -c yeni dal açar")],
  ["git merge ad", cev("Dalı bulunduğun dala birleştirir")],
  ["git cherry-pick commit", cev("Tek bir commit'i bu dala da ekler")],
  ["git rebase dal", cev("Commit'lerini dalın ucuna yeniden yazar")],
  ["git tag -a ad -m 'ileti'", cev("Commit'e sürüm etiketi koyar")],
  ["git remote -v", cev("Uzak depoları gösterir")],
  ["git push", cev("Commit'leri uzak depoya gönderir")],
  ["git fetch", cev("Uzaktaki yenilikleri indirir, dosyalara dokunmaz")],
  ["git pull", cev("Uzaktaki yenilikleri indirip birleştirir")],
  ["git rm --cached dosya", cev("Dosyayı izlemeden çıkarır")],
  [
    "pwd, ls, cat, echo, touch, cp, mv, rm, clear",
    cev("Dosya komutları ve ekranı temizleme"),
  ],
];
export const yardimMetni = (): string[] => {
  const en = Math.max(...YARDIM.map(([k]) => k.length));
  return YARDIM.map(([k, a]) => `${k.padEnd(en + 2)}${a}`);
};

const ACIKLAMALAR: Aciklama[] = [
  [
    /^git show\b/,
    () =>
      "Tek bir commit'in yazarını, tarihini, iletisini ve değiştirdiği satırları gösterir. Hiçbir şeyi değiştirmez.",
    "g01-farki-oku",
  ],
  [
    /^git stash (pop|apply)\b/,
    (m) =>
      `Kenara koyduğun değişikliği dosyalarına geri getirir.${m[1] === "pop" ? " Başarılı olursa kenardaki kopyayı siler." : " Kenardaki kopya durur."}`,
    "g02-stash",
  ],
  [
    /^git stash drop\b/,
    () =>
      "Kenardaki bir kaydı siler. İçindeki değişiklik dosyalara dönmez; önce gerekmediğinden emin ol.",
    "g02-stash",
  ],
  [
    /^git stash list\b/,
    () => "Kenara koyduğun işleri listeler; en yenisi stash@{0} olur.",
    "g02-stash",
  ],
  [
    /^git stash\b/,
    () =>
      "Kaydedilmemiş değişikliği kenara koyar ve dosyaları son commit'in hâline getirir. İzlenmeyen yeni dosyayı almaz.",
    "g02-stash",
  ],
  [
    /^git cherry-pick (\S+)/,
    (m) =>
      `${m[1]} commit'inin değişikliğini bulunduğun dala yeni bir commit olarak ekler. Kaynak dal değişmez; yeni commit'in kimliği farklıdır.`,
    "g03-rebase",
  ],
  [
    /^git pull\b.*(?:--rebase|-r)\b/,
    () =>
      "Uzaktaki yenilikleri indirir, senin gönderilmemiş commit'lerini onların üstüne yeniden yazar. Birleştirme commit'i oluşmaz.",
    "g04-reddedilen-push",
  ],
  [
    /^git rebase (\S+)/,
    (m) =>
      `Dalındaki commit'leri ${m[1]} dalının ucuna yeniden yazar; kimlikleri değişir. Paylaştığın commit'lerde kullanma.`,
    "g03-rebase",
  ],
  [
    /^git tag -d (\S+)/,
    (m) => `${m[1]} etiketini bu depodan siler; commit durur.`,
    "g06-etiket",
  ],
  [
    /^git tag (?:-a )?([^-\s]\S*)/,
    (m) => `Commit'e ${m[1]} adında, yerinden oynamayan bir etiket koyar.`,
    "g06-etiket",
  ],
  [/^git tag\b/, () => "Depodaki etiketleri listeler.", "g06-etiket"],
  [
    /^git push\b.*(?:--tags|\sv\d\S*)/,
    () => "Etiketi uzak depoya gönderir. Düz git push etiketleri göndermez.",
    "g06-etiket",
  ],
  [/^pwd\b/, () => "Bulunduğun klasörün yolunu yazar.", "g00-terminal-mantigi"],
  [
    /^git init\b/,
    () =>
      "Bulunduğun klasörde boş bir depo başlatır. Geçmiş, gizli .git klasöründe saklanır; dosyalarına dokunulmaz.",
    "g01-depo-ve-durum",
  ],
  [
    /^git clone (\S+)/,
    (m) =>
      `${m[1]} adresindeki depoyu bütün geçmişiyle indirir ve adresi origin adıyla kaydeder.`,
    "g04-clone-ve-push",
  ],
  [
    /^git status\b/,
    () =>
      "Hangi dalda olduğunu, hangi dosyaların değiştiğini, hazırlandığını ya da izlenmediğini gösterir. Hiçbir şeyi değiştirmez.",
    "g01-depo-ve-durum",
  ],
  [
    /^git add (\.|-A|--all)$/,
    () =>
      "Klasördeki bütün yeni ve değişmiş dosyaları sonraki commit için hazırlar. .gitignore'daki dosyaları almaz.",
    "g01-hazirla-ve-kaydet",
  ],
  [
    /^git add (.+)/,
    (m) =>
      `${m[1]} dosyasının şu andaki hâlini sonraki commit için hazırlar. Henüz kaydetmez.`,
    "g01-hazirla-ve-kaydet",
  ],
  [
    /^git commit\b.*--amend/,
    () =>
      "Son commit'i, hazırlık alanındaki değişikliklerle ve yeni iletiyle yeniler. Gönderilmiş commit'te kullanma; kimliği değişir.",
    "g02-commiti-geri-al",
  ],
  [
    /^git commit\b.*Co-authored-by/i,
    () =>
      "Değişikliği kaydeder ve iletinin son paragrafına ortak yazarı ekler. GitHub o kişiyi de yazar olarak gösterir.",
    "g05-ortak-calisma",
  ],
  [
    /^git commit\b.*\s-am\b/,
    () =>
      "İzlenen bütün değişmiş dosyaları hazırlayıp iletiyle kaydeder. Yeni dosyaları almaz; onlara önce git add gerekir.",
    "g01-hazirla-ve-kaydet",
  ],
  [
    /^git commit\b/,
    () =>
      "Hazırlık alanındaki değişiklikleri iletisiyle birlikte geçmişe kaydeder.",
    "g01-hazirla-ve-kaydet",
  ],
  [
    /^git log\b(.*)/,
    (m) =>
      `Geçmişi en yeni commit üstte olacak biçimde listeler.${/--oneline/.test(m[1] ?? "") ? " --oneline her commit'i tek satıra indirir." : ""}`,
    "g01-gecmisi-oku",
  ],
  [
    /^git diff\b.*(--staged|--cached)/,
    () =>
      "Hazırladığın, yani sonraki commit'e girecek değişiklikleri satır satır gösterir.",
    "g01-gecmisi-oku",
  ],
  [
    /^git diff\b/,
    () =>
      "Değişen satırları gösterir: − silinen, + eklenen satırdır. Hazırlanmış değişiklikler düz git diff'te görünmez.",
    "g01-gecmisi-oku",
  ],
  [
    /^git restore\b.*--staged/,
    () => "Dosyayı hazırlıktan çıkarır. İçindeki değişiklik dosyada kalır.",
    "g02-degisikligi-geri-al",
  ],
  [
    /^git restore\b/,
    () =>
      "Dosyayı kayıtlı hâline döndürür. Hazırlanmamış değişiklik silinir ve Git'ten geri gelmez.",
    "g02-degisikligi-geri-al",
  ],
  [
    /^git revert\b/,
    () =>
      "Yazılan commit'in tersini yapan yeni bir commit ekler. Geçmişi silmediği için paylaşılmış commit'lerde güvenlidir.",
    "g02-commiti-geri-al",
  ],
  [
    /^git reset\b.*--hard/,
    () =>
      "Dalı yazılan commit'e taşır ve dosyaları da o hâle getirir. Kaydedilmemiş değişiklikler sorulmadan silinir.",
    "g02-commiti-geri-al",
  ],
  [
    /^git reset\b.*--soft/,
    () =>
      "Dalı eski commit'e taşır; aradaki değişiklikler hazırlık alanında durur.",
    "g02-commiti-geri-al",
  ],
  [
    /^git reset\b/,
    () =>
      "Dalı yazılan commit'e taşır ve hazırlık alanını boşaltır. Dosyalarındaki değişiklikler durur.",
    "g02-commiti-geri-al",
  ],
  [
    /^git (?:switch -c|checkout -b) (\S+)/,
    (m) => `${m[1]} adlı yeni bir dal açar ve ona geçer.`,
    "g03-dal-acma",
  ],
  [
    /^git (?:switch|checkout) (\S+)$/,
    (m) => `${m[1]} dalına geçer; klasördeki dosyalar o dalın hâline gelir.`,
    "g03-dal-acma",
  ],
  [
    /^git branch (-d|-D) (\S+)/,
    (m) =>
      `${m[2]} dalının adını siler.${m[1] === "-d" ? " Birleştirilmemiş dalı silmez, uyarır." : " Birleştirilmemiş olsa da silinir."}`,
    "g03-birlestirme",
  ],
  [
    /^git branch (\w\S*)/,
    (m) => `${m[1]} adlı dalı açar ama ona geçmez.`,
    "g03-dal-acma",
  ],
  [
    /^git branch\b/,
    () => "Dalları listeler; yıldız bulunduğun dalı gösterir.",
    "g03-dal-acma",
  ],
  [
    /^git merge --abort/,
    () => "Süren birleştirmeden vazgeçer ve önceki hâle döner.",
    "g03-cakisma",
  ],
  [
    /^git merge\b(?: --no-ff)? ?(\S*)/,
    (m) => `${m[1] || "Eşleşen uzak"} dalını bulunduğun dala birleştirir.`,
    "g03-birlestirme",
  ],
  [
    /^git remote add (\S+) (\S+)/,
    (m) =>
      `${m[2]} adresini ${m[1]} adıyla kaydeder. Henüz hiçbir şey göndermez.`,
    "g04-clone-ve-push",
  ],
  [
    /^git remote\b/,
    () => "Tanımlı uzak depoları ve adreslerini gösterir.",
    "g00-github-nedir",
  ],
  [
    /^git push\b.*(--force|-f)\b/,
    () =>
      "Uzak dalı senin geçmişinle değiştirir. Başkasının commit'lerini silebilir; ortak dalda kullanma. Önce git pull dene.",
    "g04-fetch-ve-pull",
  ],
  [
    /^git push\b(.*)/,
    (m) =>
      `Uzakta olmayan commit'lerini gönderir.${/-u\b|--set-upstream/.test(m[1] ?? "") ? " -u iki dalı eşleştirir; sonra yalnız git push yeter." : ""}`,
    "g04-clone-ve-push",
  ],
  [
    /^git fetch\b/,
    () => "Uzaktaki yeni commit'leri indirir. Dosyaların ve dalın değişmez.",
    "g04-fetch-ve-pull",
  ],
  [
    /^git pull\b/,
    () =>
      "Uzaktaki yeni commit'leri indirip bulunduğun dala katar: fetch ile merge birlikte.",
    "g04-fetch-ve-pull",
  ],
  [
    /^git rm --cached (.+)/,
    (m) => `${m[1]} dosyasını izlemeden çıkarır; diskteki dosya durur.`,
    "g01-yok-sayma",
  ],
  [
    /^git rm (.+)/,
    (m) => `${m[1]} dosyasını siler ve silinmeyi sonraki commit için hazırlar.`,
    "g05-sizan-bilgi",
  ],
  [
    /^git config\b.*user\.(name|email)/,
    (m) =>
      `Commit'lere yazılacak ${m[1] === "name" ? "yazar adını" : "e-postayı"} ayarlar ya da gösterir.`,
    "g00-git-bash",
  ],
  [
    /^echo .*>>\s*(\S+)/,
    (m) => `Metni ${m[1]} dosyasının sonuna ekler.`,
    "g00-git-bash",
  ],
  [
    /^echo .*>\s*(\S+)/,
    (m) => `Metni ${m[1]} dosyasına yazar; eski içerik silinir.`,
    "g00-git-bash",
  ],
  [/^ls\b/, () => "Klasördeki dosyaları listeler.", "g00-git-bash"],
  [/^cat (\S+)/, (m) => `${m[1]} dosyasını ekrana yazar.`, "g00-git-bash"],
];
export function komutAcikla(
  satir: string,
): { metin: string; ders: string } | null {
  const s = satir.trim().replace(/^\$\s*/, "");
  for (const [k, f, ders] of ACIKLAMALAR) {
    const m = k.exec(s);
    if (m) return { metin: f(m), ders: `git.${ders}` };
  }
  return null;
}
