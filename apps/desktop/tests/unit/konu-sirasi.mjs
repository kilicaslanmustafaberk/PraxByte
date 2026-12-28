// Koddaki yapıdan onu anlatan derse. Bir çalışma ya da örnek, dayandığı derslerden ileride
// anlatılan bir yapıyı haber vermeden kullanmasın diye ortak denetimdir.
import { CATALOG } from "../../src/lessons/catalog.ts";

export const YAPILAR = {
  cpp: [
    [/\bif\b/, "c04-if-else"],
    [/\bwhile\b/, "c05-while-dowhile"],
    [/\bfor\s*\([^:]*;/, "c05-for-dongusu"],
    [/\bfor\s*\([^;]*:[^;]*\)/, "c06-diziler"],
    // switch içindeki break'i c04-switch-case öğretir.
    [
      /^(?![\s\S]*\bswitch\b)[\s\S]*\bbreak\b|\bcontinue\b/,
      "c05-break-continue",
    ],
    [/std::string\b/, "c06-string-temel"],
    [/getline/, "c06-getline"],
    // Parametresiz void fonksiyonu c07-fonksiyon-temel öğretir.
    [
      /^(?!int main|void \w+\(\))[\w:<>&, ]+ \w+\([^;]*\)\s*\{/m,
      "c07-parametre-donus",
    ],
    [/&\s*\w+[,)]/, "c09-referanslar"],
    [/\bstruct\b/, "c11-struct"],
    [/\benum\b/, "c11-enum"],
    [/(?<!enum )\bclass\b/, "c12-sinif-nesne"],
    [/vector/, "c16-vector"],
    [/std::(unordered_)?map/, "c16-map"],
    [/std::set\b/, "c16-set"],
    [
      /std::(sort|count|find|accumulate|max_element|count_if|find_if|any_of|all_of)\b/,
      "c17-algoritmalar",
    ],
    [/\[[&=\w, ]*\]\s*\(/, "c17-lambda"],
    [/auto\s*&?\s*\[/, "c20-structured-binding"],
    [/ranges/, "c17-ranges"],
    [/optional/, "c15-hata-stratejileri"],
    [/std::array/, "c16-array-deque-list"],
    [/\w+\[\w+\]\[/, "c06-cok-boyutlu-diziler"],
    [/\?[^:"']*:/, "c04-kosul-ifadesi"],
    [/\bswitch\b/, "c04-switch-case"],
    [/static_cast/, "c03-tur-donusumleri"],
    [/string_view|span/, "c20-span-string-view"],
  ],
  tsql: [
    [/\bJOIN\b/i, "t06-inner-join"],
    [/LEFT JOIN/i, "t06-left-join"],
    [/GROUP BY/i, "t05-group-by"],
    [/HAVING/i, "t05-having"],
    [/\bWITH\b/i, "t07-with-ile-cte"],
    [/\b(SUM|COUNT|AVG)\([^)]*\)\s*OVER/i, "t08-over-ile-ara-toplam"],
    [/ROW_NUMBER|RANK/i, "t08-row-number-ve-rank"],
    [/EXISTS/i, "t07-exists-ve-not-exists"],
    [/\bCASE\b|COALESCE/i, "t04-coalesce-ve-case"],
    [/DATEDIFF|DATEADD|YEAR\(|MONTH\(/i, "t04-tarih-fonksiyonlari"],
    [/CAST\(|CONVERT\(/i, "t04-cast-ve-convert"],
    [/\(\s*SELECT/i, "t07-alt-sorgular"],
    [/UNION|EXCEPT/i, "t07-kume-islemleri"],
    [/\bTOP\b/i, "t03-top"],
    [/DECLARE/i, "t12-degisken-ve-if"],
    [/\bSUM\(|COUNT\(|AVG\(/i, "t05-count-sum-ve-avg"],
    [/LAG\(|LEAD\(/i, "t08-over-ile-ara-toplam"],
  ],
  asm8086: [
    [/\bloop\b/i, "a09-loop"],
    [/\bcall\b/i, "a14-call-ret"],
    [/\bpush|pop\b/i, "a14-yigin"],
    [/\bmul\b/i, "a13-carpma"],
    [/\bdiv\b/i, "a13-bolme"],
    [/\b(shl|shr|sar)\b/i, "a12-kaydirma"],
    [/\b(rol|ror|rcl|rcr)\b/i, "a12-dondurme"],
    [/\b(and|or|xor|not)\b\s+[a-d]/i, "a12-mantik"],
    [/\b(in|out)\b\s/i, "a16-port"],
    [/\b(movs|lods|stos)[bw]/i, "a15-movs-lods-stos"],
    [/\brep\b/i, "a15-yon-ve-rep"],
    [/xlat/i, "a11-xlat"],
    [/\badc|sbb\b/i, "a13-adc-sbb"],
    [/xchg/i, "a11-xchg"],
    [/\[(si|di|bx)/i, "a11-dizi-erisimi"],
    [/\bcmp\b/i, "a08-cmp-test"],
    [/\bj[a-z]+\b/i, "a08-atlamalar"],
    [/jcxz/i, "a09-jcxz-loopx"],
    [/\blea\b/i, "a11-lea"],
    [/\bdb|dw\b/i, "a10-veri-tanimi"],
  ],
  javascript: [
    [/\bclass\b/, "j10-siniflar"],
    [/\bextends\b/, "j10-kalitim"],
    [/\bawait\b/, "j09-async-await"],
    [/\.then\(/, "j09-promise"],
    [/\bsetTimeout\b/, "j09-asenkron"],
    [/JSON\./, "j07-json"],
    [/\btry\b/, "j07-hata-yonetimi"],
    [/\.(map|filter|reduce)\(/, "j05-map-filter-reduce"],
    [/\.sort\(/, "j05-siralama"],
    [/=>/, "j04-ok-fonksiyonlari"],
    [/\bfunction\b/, "j04-fonksiyonlar"],
    [/\bswitch\b/, "j03-switch"],
    [/\bwhile\b/, "j03-while"],
    [/\bfor\b/, "j03-for"],
    [/\bif\b/, "j03-if-else"],
  ],
  web: [
    [/addEventListener/, "w07-uc-dil-birlikte"],
    [/transition:|(?<!-)transform:/, "w06-gecis-ve-hareket"],
    [/@media/, "w06-duyarli-tasarim"],
    [/position:/, "w05-konumlandirma"],
    [/display: grid/, "w05-grid"],
    [/display: flex/, "w05-flexbox"],
    [/display: (inline|block)/, "w04-blok-ve-satirici"],
    [/box-sizing|padding:/, "w04-kutu-modeli"],
    [/<label|<input/, "w02-formlar"],
    [/<table|<ul|<ol/, "w01-listeler-ve-tablolar"],
  ],
  python: [
    [/\bclass \w+(?!\w|\(\w*(Error|Exception)\))/, "p08-sinif-ve-nesne"],
    [/\byield\b/, "p09-uretec"],
    [/\blambda\b/, "p05-siralama-ve-lambda"],
    [/\bopen\(/, "p07-dosya-okuma-yazma"],
    [/\bimport\b/, "p06-modul-ve-import"],
    [/\b(try|except|raise)\b/, "p04-hata-yakalama"],
    [/\b(def|return)\b/, "p04-def-ve-return"],
    [/\bset\(|\{\d/, "p03-demet-ve-kume"],
    [/\.get\(|\{['"]\w+['"]:/, "p03-sozlukler"],
    [/\.append\(|\.pop\(/, "p03-listeler"],
    [/\bfor\b/, "p02-for-ve-range"],
    [/\bwhile\b/, "p02-while"],
    [/\bif\b/, "p02-if-elif-else"],
    [/\binput\(/, "p01-girdi-ve-donusum"],
  ],
  c: [
    [/\bgoto\b|\berrno\b/, "k10-hata-yonetimi"],
    [/#(define|if|ifdef|ifndef)\b/, "k09-onislemci"],
    [/\bfopen\(/, "k09-dosya"],
    [/\brealloc\(/, "k08-buyuyen-dizi"],
    [/\b(malloc|calloc|free)\(/, "k08-malloc-ve-free"],
    [/ (<<|>>|\^|~|&|\|) /, "k07-bitler"],
    [/\b(enum|typedef)\b/, "k07-enum-ve-typedef"],
    [/\bstruct\b|->/, "k07-struct"],
    [/\bint \*\w/, "k06-adres-ve-isaretci"],
    [/\bstr(cmp|chr|str)\(|\bsnprintf\(/, "k05-string-h"],
    [/\bchar \w+\[/, "k05-metinler"],
    [/\bint \w+\[/, "k05-diziler"],
    [/\bstatic\b/, "k04-kapsam-ve-static"],
    [/\bfor\b/, "k03-for"],
    [/\bwhile\b/, "k03-while"],
    [/\bswitch\b/, "k03-switch"],
    [/\bif\b/, "k03-if"],
    [/\bscanf\(/, "k02-scanf"],
  ],
  /** Parça listelerinde sonraki derslerin sözcükleri. */
  donanim: [
    [/soket|güç kaynağı/i, "d04-uyum"],
    [/uefi|güvenli önyükleme/i, "d05-acilis"],
  ],
  elektronik: [
    [/\bServo\b/, "e06-servo"],
    [/\bmillis\(/, "e06-millis"],
    [/\bfor\b|\bint \w+\[/, "e06-sirali-led"],
    [/\btone\(/, "e06-trafik-lambasi"],
    [/\banalogWrite\(/, "e05-pwm"],
    [/\b(analogRead|map|constrain)\(/, "e05-analog-giris"],
    [/\bdigitalRead\(/, "e05-dijital-giris"],
    [/\b(pinMode|digitalWrite)\(/, "e05-dijital-cikis"],
  ],
  git: [
    [/git tag/, "g06-etiket"],
    [/git rebase/, "g03-rebase"],
    [/git stash/, "g02-stash"],
    [/git reset --(soft|mixed)/, "g02-reset-kipleri"],
    [/git show/, "g01-farki-oku"],
    [/Co-authored-by: \w+ </, "g05-ortak-calisma"],
    [/git (fetch|pull)/, "g04-fetch-ve-pull"],
    [/git (push|clone|remote add)/, "g04-clone-ve-push"],
    [/git merge/, "g03-birlestirme"],
    [/git (switch|branch)/, "g03-dal-acma"],
    [/git (reset|revert)/, "g02-commiti-geri-al"],
    [/git restore/, "g02-degisikligi-geri-al"],
    [/git rm|\.gitignore/, "g01-yok-sayma"],
    [/git (log|diff)/, "g01-gecmisi-oku"],
    [/git (add|commit)/, "g01-hazirla-ve-kaydet"],
  ],
};

const YORUM = {
  cpp: /\/\/.*$/gm,
  tsql: /--.*$/gm,
  asm8086: /;.*$/gm,
  javascript: /\/\/.*$/gm,
  git: /^\s*#.*$/gm,
  python: /#.*$/gm,
  donanim: /(?!)/g,
  elektronik: /\/\/.*$|\/\*[\s\S]*?\*\//gm,
  c: /\/\/.*$|\/\*[\s\S]*?\*\//gm,
  web: /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g,
};

/** Kodda geçen, `sonDers` dersinden sonra anlatılan yapıların dersleri. */
export function ileriYapilar(egitim, satirlar, sonDers) {
  const sira = CATALOG.filter((l) => l.id.startsWith(`${egitim}.`)).map(
    (l) => l.id,
  );
  const son = sira.indexOf(sonDers);
  const kod = satirlar
    .join("\n")
    .replace(YORUM[egitim], "")
    .replace(/"[^"\n]*"/g, '""');
  return YAPILAR[egitim]
    .filter(([r]) => r.test(kod))
    .map(([, id]) => `${egitim}.${id}`)
    .filter((id) => {
      if (!sira.includes(id)) throw new Error(`ders yok: ${id}`);
      return sira.indexOf(id) > son;
    });
}
