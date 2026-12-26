/**
 * Git soruları (0.9.6). Komutlar sanal depoda yürütülür ve her seçeneğin sonucu denetlenir
 * (tools/egitim/git-sorular.mjs, tests/unit/git.test.mjs); aynı komutlar gerçek Git ile de karşılaştırılır
 * (tools/egitim/git-dogrula.mjs). “#” ile başlayan ilk satır, komutlardan önceki durumu anlatır.
 */
import {
  type HataSorusu,
  hataKur,
  type TahminSorusu,
  tahminKur,
} from "./tip.ts";

const h = hataKur("git");
const t = tahminKur("git", "Komutlardan sonra durum ne olur?");

export const HATALAR: HataSorusu[] = [
  h(
    "add-unutuldu",
    "g01-hazirla-ve-kaydet",
    "Kolay",
    "calisma",
    "Yeni liste.txt dosyası geçmişe kaydedilsin.",
    `
git init
echo 'Süt' > liste.txt
git status
git commit -m 'Listeyi ekle'`,
    3,
    "liste.txt ilk commit'te kayıtlı.",
    ["git add liste.txt", "git log", "git diff liste.txt"],
    [
      "Dosya hiç seçilmedi; git commit yalnız hazırlık alanındakini kaydeder.",
      "git status yeni dosyayı siler.",
      "İlk commit'ten önce dal açmak gerekir.",
    ],
    "Yeni dosya önce git add ile seçilir. git status, git log ve git diff yalnız bilgi gösterir.",
  ),
  h(
    "eski-hal-kaydi",
    "g01-hazirla-ve-kaydet",
    "Orta",
    "mantik",
    "Commit'te menünün iki satırı da bulunsun.",
    `
# menu.txt kayıtlı; içinde “Çay” yazıyor.
echo 'Kahve' > menu.txt
git add menu.txt
echo 'Latte' >> menu.txt
git status
git commit -m 'Kahveleri ekle'`,
    5,
    "Commit'teki menüde Kahve ve Latte var.",
    ["git add menu.txt", "git diff menu.txt", "git restore --staged menu.txt"],
    [
      "git add dosyanın o andaki hâlini alır; Latte sonradan yazıldı ve hazırlanmadı.",
      "Bir commit yalnız bir satır alabilir.",
      ">> işareti Git'in izlemediği bir dosya oluşturur.",
    ],
    "Hazırlık alanı, git add çalıştığı andaki kopyayı tutar. Dosya sonra değişirse yeniden eklenir.",
  ),
  h(
    "gizli-dosya",
    "g01-yok-sayma",
    "Kolay",
    "mantik",
    "Parola dosyası .env geçmişe girmesin; öteki dosyalar kaydedilsin.",
    `
# Klasörde sayfa.txt ve .env var; depo başlatıldı.
echo '.txt' > .gitignore
git add .
git commit -m 'İlk sürüm'`,
    2,
    "Geçmişte sayfa.txt ve .gitignore var, .env yok.",
    [
      "echo '.env' > .gitignore",
      "echo 'env' > .gitignore",
      "echo '*.txt' > .gitignore",
    ],
    [
      "Kural .env adına uymuyor; git add . dosyayı seçiyor.",
      ".gitignore ancak commit'ten sonra yazılabilir.",
      "Nokta ile başlayan dosyalar hiçbir zaman yok sayılamaz.",
    ],
    "Yok sayma kuralı dosyanın tam adına uymalıdır. “env” kuralı, başında nokta olan .env dosyasına uymaz.",
  ),
  h(
    "izlenen-dosya",
    "g01-yok-sayma",
    "Zor",
    "mantik",
    "Daha önce kaydedilmiş gunluk.log artık izlenmesin ama diskte kalsın.",
    `
# gunluk.log bir önceki commit'te kayıtlı.
echo '*.log' > .gitignore
git status
git add .gitignore
git commit -m 'Günlük dosyasını izleme'`,
    3,
    "gunluk.log son commit'te yok, klasörde duruyor.",
    [
      "git rm --cached gunluk.log",
      "git rm gunluk.log",
      "git restore gunluk.log",
    ],
    [
      ".gitignore, zaten izlenen dosyayı bırakmaz; önce izlemeden çıkarmak gerekir.",
      ".gitignore'daki yıldız işareti kullanılamaz.",
      ".gitignore'un kendisi commit edilemez.",
    ],
    "Yok sayma kuralı yalnız izlenmeyen dosyalara işler. --cached dosyayı izlemeden çıkarır, diskten silmez.",
  ),
  h(
    "hazirliktan-cikar",
    "g02-degisikligi-geri-al",
    "Orta",
    "mantik",
    "Hazırlanan not.txt'yi commit'ten çıkar; içindeki yeni yazı kaybolmasın.",
    `
# not.txt ve menu.txt kayıtlı.
echo 'yarın bak' > not.txt
echo 'Kahve' > menu.txt
git add .
git restore not.txt
git commit -m 'Menüyü güncelle'`,
    5,
    "Commit'te yalnız menu.txt değişti; not.txt'nin yeni yazısı klasörde duruyor.",
    [
      "git restore --staged not.txt",
      "git rm --cached not.txt",
      "git rm -f not.txt",
    ],
    [
      "git restore tek başına hazırlık alanına dokunmaz; not.txt commit'e girer.",
      "git restore yalnız silinen dosyalarda çalışır.",
      "git add . yalnız ilk dosyayı hazırlar.",
    ],
    "--staged, dosyayı hazırlıktan çıkarır ve içindeki değişikliği klasörde bırakır.",
  ),
  h(
    "gonderilmis-commit",
    "g04-clone-ve-push",
    "Zor",
    "calisma",
    "Gönderilmiş hatalı commit'in etkisini kaldır ve sonucu uzak depoya gönder.",
    `
# Son commit fiyat.txt'yi bozdu ve gönderildi.
git log --oneline
git reset --hard HEAD~1
git push`,
    3,
    "Uzak depoda fiyat eski hâlinde; geçmiş silinmedi.",
    [
      "git revert --no-edit HEAD",
      "git reset --soft HEAD~1",
      "git restore fiyat.txt",
    ],
    [
      "reset dalı geriye alıyor; uzak depo ileride kaldığı için push reddediliyor.",
      "git log geçmişi kilitler.",
      "git push yalnız yeni bir daldan çalışır.",
    ],
    "revert, commit'in tersini yeni bir commit olarak ekler. Geçmiş ileri gittiği için push kabul edilir.",
  ),
  h(
    "dal-olusturma",
    "g03-dal-acma",
    "Kolay",
    "calisma",
    "“arama” adlı yeni bir dal açılsın ve commit orada yapılsın.",
    `
# Depoda yalnız main dalı var.
git switch arama
echo 'Arama kutusu' > arama.txt
git add arama.txt
git commit -m 'Arama kutusunu ekle'`,
    2,
    "arama dalı main'den bir commit ileride.",
    ["git switch -c arama", "git branch arama", "git merge arama"],
    [
      "Dal henüz yok; yeni dal açmak için -c gerekir.",
      "Dal adı küçük harfle başlayamaz.",
      "Dal açmadan önce dosya oluşturulmalıdır.",
    ],
    "git branch dalı açar ama ona geçmez; commit yine main'e eklenirdi. git switch -c ikisini birden yapar.",
  ),
  h(
    "yanlis-yon",
    "g03-birlestirme",
    "Orta",
    "mantik",
    "tatli dalındaki commit main dalına alınsın.",
    `
# tatli dalındasın ve main'den bir commit ileridesin.
git status
git merge tatli`,
    2,
    "main dalı da tatli.txt dosyasını içeriyor.",
    ["git switch main", "git switch tatli", "git merge main"],
    [
      "Birleştirme bulunduğun dala yapılır; main'e geçilmemiş.",
      "Birleştirmeden önce tatli dalı silinmelidir.",
      "git merge yalnız uzak dallarla çalışır.",
    ],
    "Komutta gelen dalın adı yazılır. Önce değişecek dala, yani main'e geçilir; sonra tatli birleştirilir.",
  ),
  h(
    "isaret-kaldi",
    "g03-cakisma",
    "Orta",
    "mantik",
    "Çakışma çözülsün: fiyat.txt'de yalnız “Çay: 30” kalsın.",
    `
# main'de “Çay: 25”, zam dalında “Çay: 30” yazıyor.
git merge zam
cat fiyat.txt
git add fiyat.txt
git commit -m 'zam dalını birleştir'`,
    3,
    "Birleştirme bitti, dosyada tek satır var: Çay: 30",
    [
      "echo 'Çay: 30' > fiyat.txt",
      "echo 'Çay: 30' >> fiyat.txt",
      "git merge --abort",
    ],
    [
      "Dosya düzeltilmeden eklendi; <<<<<<< işaretleri commit'e girer.",
      "git add çakışan dosyayı siler.",
      "Birleştirme commit'ine ileti yazılamaz.",
    ],
    "Git, git add görünce çakışmayı çözülmüş sayar; içeriğe bakmaz. Son hâli önce sen yazarsın.",
  ),
  h(
    "ilk-gonderim",
    "g04-clone-ve-push",
    "Kolay",
    "calisma",
    "main dalı uzak depoya ilk kez gönderilsin; sonra yalnız git push yetsin.",
    `
# Depoda bir commit var, uzak depo tanımlı değil.
git remote add origin https://github.com/ornek/proje.git
git push`,
    3,
    "main uzak depoda ve yerel dalla eşleşiyor.",
    ["git push -u origin main", "git push origin main", "git fetch origin"],
    [
      "Yeni dalın uzaktaki eşi belli değil; -u ile bir kez belirtilir.",
      "Uzak deponun adı origin olamaz.",
      "Göndermeden önce git clone gerekir.",
    ],
    "git push origin main da gönderir ama dalı eşleştirmez; sonraki düz git push yine hata verir.",
  ),
  h(
    "push-red",
    "g04-fetch-ve-pull",
    "Orta",
    "calisma",
    "Hem Deniz'in hem senin commit'in uzak depoda bulunsun.",
    `
# Sen commit yaptın; Deniz de bu arada gönderdi.
git status
git fetch
git push`,
    3,
    "Uzak depoda iki commit de var.",
    [
      "git pull --no-rebase",
      "git reset --hard origin/main",
      "git push --force",
    ],
    [
      "git fetch yalnız indirir; yenilikler dalına katılmadığı için push reddedilir.",
      "git status çalıştıktan sonra push yapılamaz.",
      "Aynı depoya yalnız bir kişi gönderebilir.",
    ],
    "pull, indirip birleştirir. reset --hard senin commit'ini, push --force ise Deniz'inkini kaybettirir.",
  ),
  h(
    "yeni-dosya-am",
    "g01-hazirla-ve-kaydet",
    "Orta",
    "mantik",
    "Hem değişen sayfa.txt hem yeni stil.txt aynı commit'te olsun.",
    `
# sayfa.txt kayıtlı.
echo 'Merhaba' > sayfa.txt
echo 'mavi' > stil.txt
git status
git commit -am 'Sayfayı biçimlendir'`,
    4,
    "Son commit'te iki dosya var ve klasör temiz.",
    ["git add stil.txt", "git diff stil.txt", "git restore sayfa.txt"],
    [
      "-a yalnız izlenen dosyaları alır; yeni stil.txt'yi almaz.",
      "-a ile -m birlikte yazılamaz.",
      "Bir commit iki dosya içeremez.",
    ],
    "Git'in hiç tanımadığı dosya için önce git add gerekir. Tanıdığı dosyalarda -a yeterlidir.",
  ),
  h(
    "ortak-yazar-satiri",
    "g05-ortak-calisma",
    "Zor",
    "mantik",
    "Deniz ortak yazar olarak görünsün.",
    `
# Hazırlık alanında sayfa.txt var.
git status
git commit -m 'Sayfayı ekle' -m 'Co-authored: Deniz'
git log -1`,
    3,
    "İletinin son paragrafı geçerli bir Co-authored-by satırı.",
    [
      "git commit -m 'Sayfayı ekle' -m 'Co-authored-by: Deniz <deniz@ornek.com>'",
      "git commit -m 'Sayfayı ekle Co-authored-by: Deniz <deniz@ornek.com>'",
      "git commit -m 'Sayfayı ekle' -m 'Co-authored-by: Deniz'",
    ],
    [
      "Satır Co-authored-by: Ad <e-posta> biçiminde değil; GitHub tanımaz.",
      "İkinci -m yazılamaz.",
      "Ortak yazar yalnız git push sırasında belirtilir.",
    ],
    "GitHub, iletinin sonunda ayrı bir paragrafta tam “Co-authored-by: Ad <e-posta>” satırını arar.",
  ),
  h(
    "uzerine-yazma",
    "g00-git-bash",
    "Kolay",
    "mantik",
    "Dosyanın eski satırı kalsın, yeni satır altına eklensin.",
    `
echo 'Süt' > liste.txt
echo 'Ekmek' > liste.txt
cat liste.txt`,
    2,
    "Süt\nEkmek",
    [
      "echo 'Ekmek' >> liste.txt",
      "echo 'Ekmek' liste.txt",
      "cat 'Ekmek' > liste.txt",
    ],
    [
      "Tek > işareti dosyayı baştan yazar; eski satır silinir.",
      "echo aynı dosyada iki kez kullanılamaz.",
      "Dosya adının tırnak içinde olması gerekir.",
    ],
    "> dosyayı baştan yazar, >> sona ekler. Kaydedilmemiş bir dosyada > ile silinen satır geri gelmez.",
  ),
  h(
    "uzaktan-silinen-sir",
    "g05-sizan-bilgi",
    "Zor",
    "mantik",
    "Kaydedilmiş .env izlemeden çıksın, bilgisayarda kalsın ve bir daha eklenmesin.",
    `
# .env önceki commit'te kayıtlı.
echo '.env' > .gitignore
git rm .env
git add .gitignore
git commit -m '.env dosyasını izleme'`,
    3,
    ".env klasörde duruyor, son commit'te yok.",
    ["git rm --cached .env", "git restore --staged .env", "rm .env"],
    [
      "git rm, --cached olmadan dosyayı diskten de siler.",
      ".gitignore yazıldıktan sonra git rm çalışmaz.",
      "Nokta ile başlayan dosya izlemeden çıkarılamaz.",
    ],
    "Dosya eski commit'te hâlâ okunur. Paylaşılmış bir parola bu yüzden ayrıca değiştirilir.",
  ),
  h(
    "yanlis-pr-dali",
    "g05-fork-ve-pull-request",
    "Orta",
    "mantik",
    "Pull request için yalnız duzeltme dalı uzak depoya gönderilsin; uzaktaki main değişmesin.",
    `
# duzeltme dalında bir commit'in var; main uzakta güncel.
git status
git push -u origin main`,
    3,
    "Uzak depoda duzeltme dalı var, main değişmedi.",
    [
      "git push -u origin duzeltme",
      "git push origin duzeltme:main",
      "git switch main",
    ],
    [
      "Komut main'i gönderiyor; yeni commit duzeltme dalında kaldı.",
      "-u yalnız git pull ile kullanılır.",
      "Pull request için commit gerekmez.",
    ],
    "Pull request iki dalı karşılaştırır. Bunun için çalıştığın dal kendi adıyla uzak depoda bulunmalıdır.",
  ),
  h(
    "etiket-gitmedi",
    "g06-etiket",
    "Orta",
    "calisma",
    "v1.0.0 etiketi uzak depoda da bulunsun.",
    `
# Depo uzak depoya bağlı; bütün commit'ler gönderildi.
git tag -a v1.0.0 -m 'İlk sürüm'
git push`,
    3,
    "Uzak depoda v1.0.0 etiketi görünür.",
    ["git push origin v1.0.0", "git push --force", "git fetch"],
    [
      "git push yalnız dalı gönderir; etiket adıyla ayrıca gönderilir.",
      "Açıklamalı etiket uzak depoya gönderilemez.",
      "Etiket koymadan önce yeni bir commit gerekir.",
    ],
    "Etiketler dalla birlikte gitmez. git push origin v1.0.0 tek etiketi, git push --tags hepsini gönderir.",
  ),
  h(
    "yanlis-surum",
    "g06-surum-numarasi",
    "Orta",
    "mantik",
    "Yalnız bir hata düzeltildi. Yeni sürüm buna uygun numarayla etiketlensin.",
    `
# Son etiket v1.4.2.
echo 'Düzeltme' >> menu.txt
git commit -am 'Boş ad hatasını düzelt'
git tag v1.5.0`,
    4,
    "Son commit v1.4.3 etiketini taşır.",
    ["git tag v1.4.3", "git tag v2.0.0", "git tag v1.4.2"],
    [
      "Ara sayı yeni özellik demektir; düzeltmede yalnız son sayı artar.",
      "Etiket commit'ten önce konmalıdır.",
      "Sürüm numarası yalnız ana sayıdan oluşmalıdır.",
    ],
    "ANA.ARA.YAMA sıralamasında hata düzeltmesi yama sayısını artırır: 1.4.2'den sonra 1.4.3 gelir. Yeni özellik eklenseydi 1.5.0 olurdu.",
  ),
  h(
    "kenarda-kopya",
    "g02-stash",
    "Orta",
    "mantik",
    "Yarım iş geri gelsin ve kenarda eski kopyası kalmasın.",
    `
# menu.txt kayıtlı.
echo 'Çay' >> menu.txt
git stash
git stash apply`,
    4,
    "Çay satırı menu.txt'de; git stash list boş.",
    ["git stash pop", "git stash drop", "git stash list"],
    [
      "apply işi geri getirir ama kenardaki kaydı silmez.",
      "git stash yarım işi kalıcı olarak siler.",
      "Kenardaki iş yalnız başka bir dalda geri alınabilir.",
    ],
    "pop, apply ile drop'u birlikte yapar. drop tek başına yarım işi siler.",
  ),
  h(
    "reset-kipi",
    "g02-reset-kipleri",
    "Zor",
    "mantik",
    "Gönderilmemiş son commit geri alınsın ama Kahve satırı menu.txt'de kalsın.",
    `
# menu.txt kayıtlı; içinde “Çay” yazıyor.
echo 'Kahve' >> menu.txt
git commit -am 'Kahveyi ekle'
git reset --hard HEAD~1`,
    4,
    "Bir commit var; Kahve satırı kaydedilmemiş değişiklik olarak duruyor.",
    ["git reset HEAD~1", "git revert --no-edit HEAD", "git reset --hard HEAD"],
    [
      "--hard dalla birlikte dosyayı da eski hâline getirir.",
      "HEAD~1 iki commit geriye gider.",
      "git reset yalnız gönderilmiş commit'te çalışır.",
    ],
    "Kip yazılmazsa --mixed geçerlidir: dal taşınır, dosyadaki değişiklik kalır.",
  ),
];

export const TAHMINLER: TahminSorusu[] = [
  t(
    "bos-depo",
    "g01-depo-ve-durum",
    "Kolay",
    `
git init
echo 'Merhaba' > sayfa.txt
git status`,
    [
      "sayfa.txt izlenmiyor; depoda commit yok.",
      "sayfa.txt ilk commit'e girdi.",
      "sayfa.txt sonraki commit için hazırlandı.",
      "Git dosyayı göremez.",
    ],
    "Yeni dosya, git add yazılana kadar “untracked”, yani izlenmeyen dosyadır.",
  ),
  t(
    "iki-kez-add",
    "g01-hazirla-ve-kaydet",
    "Orta",
    `
# menu.txt kayıtlı; içinde “Çay” yazıyor.
echo 'Kahve' > menu.txt
git add menu.txt
echo 'Latte' > menu.txt
git commit -m 'Menü'`,
    ["Kahve", "Latte", "Çay", "Kahve ve Latte"],
    "Commit, hazırlık alanındaki kopyayı alır. git add çalıştığında dosyada Kahve vardı.",
    "Commit'teki menu.txt ne içerir?",
  ),
  t(
    "commit-sayisi",
    "g01-gecmisi-oku",
    "Kolay",
    `
git init
echo 'a' > a.txt
git add a.txt
git commit -m 'Bir'
echo 'b' > b.txt
echo 'c' > c.txt
git add .
git commit -m 'İki'
git log --oneline`,
    ["2", "3", "1", "8"],
    "Commit sayısı dosya sayısına bağlı değildir. b.txt ve c.txt aynı commit'e girdi.",
    "git log --oneline kaç satır yazar?",
  ),
  t(
    "diff-bos",
    "g01-gecmisi-oku",
    "Orta",
    `
# menu.txt kayıtlı.
echo 'Kahve' > menu.txt
git add menu.txt
git diff`,
    [
      "Hiçbir şey yazmaz.",
      "Kahve satırını + işaretiyle gösterir.",
      "Bütün geçmişi listeler.",
      "Hata verir.",
    ],
    "Düz git diff henüz hazırlanmamış farkı gösterir. Hazırlanan farkı git diff --staged gösterir.",
    "git diff ne yazar?",
  ),
  t(
    "restore",
    "g02-degisikligi-geri-al",
    "Kolay",
    `
# menu.txt kayıtlı; içinde “Çay” yazıyor.
echo 'Kahve' > menu.txt
git restore menu.txt
cat menu.txt`,
    ["Çay", "Kahve", "Çay ve Kahve", "Dosya bulunamadı"],
    "Değişiklik hazırlanmadığı için dosya kayıtlı hâline döner. Kahve yazısı Git'te hiç saklanmadı.",
    "cat ne yazar?",
  ),
  t(
    "revert-sayisi",
    "g02-commiti-geri-al",
    "Orta",
    `
# Geçmişte iki commit var; ikincisi fiyat.txt'yi değiştirdi.
git revert --no-edit HEAD
git log --oneline`,
    ["3", "1", "2", "4"],
    "revert hiçbir commit'i silmez; ters değişikliği üçüncü commit olarak ekler.",
    "Geçmişte kaç commit görünür?",
  ),
  t(
    "soft-reset",
    "g02-reset-kipleri",
    "Zor",
    `
# İki commit var; ikincisi tatli.txt dosyasını ekledi.
git reset --soft HEAD~1
git status`,
    [
      "tatli.txt duruyor ve sonraki commit için hazır.",
      "tatli.txt diskten silindi.",
      "tatli.txt izlenmiyor.",
      "Hiçbir şey değişmedi; iki commit de duruyor.",
    ],
    "--soft yalnız dalı geri taşır. Commit'teki değişiklik hazırlık alanında kalır.",
  ),
  t(
    "hard-reset",
    "g02-commiti-geri-al",
    "Zor",
    `
# İki commit var; ikincisi menu.txt'yi “Çay”dan “Kahve”ye çevirdi.
echo 'Latte' > menu.txt
git reset --hard HEAD~1
cat menu.txt`,
    ["Çay", "Kahve", "Latte", "Dosya bulunamadı"],
    "--hard dosyaları da eski commit'e döndürür. Latte hiç kaydedilmediği için geri getirilemez.",
    "cat ne yazar?",
  ),
  t(
    "dal-degistir",
    "g03-dal-acma",
    "Kolay",
    `
# main dalında bir commit var.
git switch -c tatli
echo 'Sütlaç' > tatli.txt
git add tatli.txt
git commit -m 'Tatlı'
git switch main
ls`,
    [
      "tatli.txt listede yok.",
      "tatli.txt listede var.",
      "Klasör boş görünür.",
      "git switch hata verir.",
    ],
    "Dosya yalnız tatli dalının commit'inde var. main'e geçince klasör main'in hâline döner; dosya kaybolmaz.",
    "ls sonunda ne görülür?",
  ),
  t(
    "tasinan-degisiklik",
    "g03-dal-acma",
    "Zor",
    `
# main'de menu.txt kayıtlı.
echo 'Kahve' > menu.txt
git switch -c deneme
git status`,
    [
      "deneme dalındasın; menu.txt hâlâ değişmiş görünüyor.",
      "Değişiklik main'de kaldı, deneme temiz.",
      "Değişiklik kendiliğinden commit edildi.",
      "Git dal açmayı reddetti.",
    ],
    "Commit edilmemiş değişiklik dala ait değildir. Üstüne yazılacak bir şey yoksa seninle birlikte yeni dala gelir.",
  ),
  t(
    "ileri-sarma",
    "g03-birlestirme",
    "Orta",
    `
# main'de bir commit var; tatli dalı ondan bir commit ileride.
git switch main
git merge tatli
git log --oneline`,
    ["2", "3", "1", "4"],
    "main'de yeni commit olmadığı için dal yalnız ileri taşınır (fast-forward); ek commit oluşmaz.",
    "main'in geçmişinde kaç commit var?",
  ),
  t(
    "birlestirme-commiti",
    "g03-birlestirme",
    "Zor",
    `
# İlk commit'ten sonra main ve tatli dallarında birer commit var;
# iki dal farklı dosyaları değiştirdi. main dalındasın.
git merge --no-edit tatli
git log --oneline`,
    ["4", "3", "2", "5"],
    "Ortak commit, iki dalın birer commit'i ve onları bağlayan birleştirme commit'i: toplam 4.",
    "main'in geçmişinde kaç commit var?",
  ),
  t(
    "cakisma-durumu",
    "g03-cakisma",
    "Orta",
    `
# main'de “Çay: 25”, zam dalında “Çay: 30” yazıyor.
git merge zam
git status`,
    [
      "Birleştirme durdu; fiyat.txt'yi senin düzeltmen gerekiyor.",
      "Çay: 30 kazandı, birleştirme bitti.",
      "Çay: 25 kazandı, birleştirme bitti.",
      "zam dalı silindi.",
    ],
    "Aynı satır iki dalda farklı değişince Git seçim yapmaz. Dosyaya iki hâli de işaretleyerek yazar ve bekler.",
  ),
  t(
    "fetch-dosya",
    "g04-fetch-ve-pull",
    "Orta",
    `
# Deniz uzak depoya tatli.txt ekledi; sende yeni commit yok.
git fetch
ls`,
    [
      "tatli.txt henüz klasörde yok.",
      "tatli.txt klasöre geldi.",
      "Klasördeki bütün dosyalar silindi.",
      "git fetch çakışma bildirdi.",
    ],
    "fetch yalnız origin/main'i günceller. Dosyanın klasöre gelmesi için git pull ya da git merge gerekir.",
    "ls sonunda ne görülür?",
  ),
  t(
    "commit-gonderilmedi",
    "g04-clone-ve-push",
    "Kolay",
    `
# main uzak depoyla aynı.
echo 'Latte' >> menu.txt
git commit -am 'Latte ekle'
git status`,
    [
      "Commit yalnız bu bilgisayarda; dal uzaktan 1 commit ileride.",
      "Commit GitHub'a da gönderildi.",
      "Değişiklik hazırlık alanında bekliyor.",
      "Uzak depo yerelden 1 commit ileride.",
    ],
    "commit yerel geçmişe yazar. Uzak depoya gitmesi için ayrıca git push gerekir.",
  ),
  t(
    "pull-iki-tarafli",
    "g04-fetch-ve-pull",
    "Zor",
    `
# Ortak bir commit'ten sonra sen de Deniz de farklı dosyada birer commit yaptınız.
git pull --no-rebase
git status`,
    [
      "Dalın uzaktan 2 commit ileride.",
      "Dalın uzaktan 1 commit ileride.",
      "Dalın uzakla aynı.",
      "Dalın uzaktan 1 commit geride.",
    ],
    "Uzakta bulunmayan iki commit var: seninki ve pull'un oluşturduğu birleştirme commit'i.",
  ),
  t(
    "clone-gecmis",
    "g04-clone-ve-push",
    "Kolay",
    `
# Uzak depoda 3 commit var; klasörün boş.
git clone https://github.com/ornek/proje.git
cd proje
git log --oneline`,
    ["3", "1", "0", "Yalnız dosyalar gelir, geçmiş gelmez."],
    "clone, dosyalarla birlikte bütün geçmişi de indirir. Her kopya tam bir depodur.",
    "Kaç commit listelenir?",
  ),
  t(
    "silinen-dosya",
    "g05-sizan-bilgi",
    "Zor",
    `
# İlk commit'te parola.txt var; içinde “1234” yazıyor.
git rm parola.txt
git commit -m 'Parolayı sil'
git reset --hard HEAD~1
cat parola.txt`,
    ["1234", "Hiçbir şey yazmaz.", "Dosya silindi iletisi", "Parolayı sil"],
    "Dosyayı silen commit eskisini değiştirmez. Önceki commit'e dönen herkes parolayı okur; bu yüzden parola değiştirilir.",
    "Son komut ne yazar?",
  ),
  t(
    "baskasinin-deposu",
    "g05-fork-ve-pull-request",
    "Orta",
    `
# Uzakta yalnız main var. duzeltme dalında bir commit'in var.
git push -u origin duzeltme
git branch -a`,
    [
      "Uzakta duzeltme dalı oluştu; main değişmedi.",
      "Commit uzaktaki main dalına eklendi.",
      "Yerel duzeltme dalı silindi.",
      "Uzak depo yeni dalı reddetti.",
    ],
    "Dalı göndermek main'i değiştirmez. main'e alınması için pull request açılır ve incelenir.",
  ),
  t(
    "revert-dosya",
    "g02-commiti-geri-al",
    "Kolay",
    `
# menu.txt kayıtlı; içinde “Çay” yazıyor.
echo 'Kahve' > menu.txt
git commit -am 'Kahve yaz'
git revert --no-edit HEAD
cat menu.txt`,
    ["Çay", "Kahve", "Çay ve Kahve", "Eski hâl silindiği için hata verir."],
    "Git kaydedilen her hâli saklar. revert, son commit'in tersini uygulayınca dosya önceki hâline döner.",
    "Son komut ne yazar?",
  ),
  t(
    "ortak-yazar",
    "g05-ortak-calisma",
    "Orta",
    `
# Hazırlık alanında sayfa.txt var.
git commit -m 'Sayfa' -m 'Co-authored-by: Deniz <deniz@ornek.com>'
git log --oneline`,
    ["1", "2", "0", "3"],
    "Ortak yazar satırı aynı commit'in iletisine eklenir; ikinci bir commit oluşturmaz.",
    "Bu depoda kaç commit oldu?",
  ),
  t(
    "terminal-yazma",
    "g00-terminal-mantigi",
    "Kolay",
    `
echo 'Süt' > liste.txt
echo 'Ekmek' >> liste.txt
echo 'Su' > liste.txt
cat liste.txt`,
    ["Su", "Süt", "Süt Ekmek Su", "Ekmek Su"],
    "> dosyanın içini siler ve baştan yazar, >> sona ekler. Son satırdaki > önceki iki satırı sildi.",
    "Son komut ne yazar?",
  ),
  t(
    "kaydedilmeyen",
    "g01-gecmisi-oku",
    "Kolay",
    `
git init
echo 'Çay' > menu.txt
git add menu.txt
git commit -m 'Menü'
echo 'Kahve' > menu.txt
git log --oneline`,
    ["1", "2", "0", "3"],
    "Git yalnız commit edilen hâli geçmişe alır. Kahve satırı dosyada durur ama henüz kaydedilmedi.",
    "Geçmişte kaç commit görünür?",
  ),
  t(
    "etiketin-yeri",
    "g06-etiket",
    "Orta",
    `
# Bir commit var; menu.txt içinde “Çay” yazıyor.
git tag v1.0.0
echo 'Kahve' > menu.txt
git commit -am 'Kahve yaz'
git tag`,
    [
      "v1.0.0 ilk commit'te kaldı.",
      "v1.0.0 yeni commit'e taşındı.",
      "Yeni commit için v1.0.1 oluştu.",
      "v1.0.0 silindi.",
    ],
    "Etiket, dalın aksine yeni commit ile ilerlemez; yayımlanan sürümün yerini hep aynı commit gösterir.",
  ),
];
