/** Web laboratuvarında birden çok sayfası olan site (0.9.6). CSS ve JavaScript bütün sayfalarda ortaktır. */
export interface EkSayfa {
  ad: string;
  html: string;
}
export const ANA_SAYFA = "index.html";
export const EK_SAYFA_EN_COK = 9;

const LATIN: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
};
/** Yazılan adı güvenli bir dosya adına çevirir: "Hakkımızda" → "hakkimizda.html". Ad çıkmazsa null. */
export function sayfaAdi(yazi: string): string | null {
  const govde = yazi
    .trim()
    .toLocaleLowerCase("tr")
    .replace(/\.html?$/, "")
    .replace(/[çğıöşü]/g, (c) => LATIN[c] ?? c)
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return govde ? `${govde}.html` : null;
}

/** Bağlantı sitenin kendi sayfasına mı gidiyor? "./hakkimizda.html#ekip" → ad ve çapa. */
export function hedefSayfa(href: string): { ad: string; capa: string } | null {
  const m = /^(?:\.\/)?([\w-]+\.html?)(?:\?[^#]*)?(?:#([\w-]*))?$/i.exec(
    href.trim(),
  );
  return m ? { ad: m[1] ?? "", capa: m[2] ?? "" } : null;
}

export const sayfaHtml = (
  d: { html: string; sayfalar?: EkSayfa[] },
  ad: string,
): string | undefined =>
  ad === ANA_SAYFA ? d.html : d.sayfalar?.find((s) => s.ad === ad)?.html;

/** Bir sayfanın HTML'sini değiştirir; başka alana dokunmaz. */
export function sayfayiYaz<T extends { html: string; sayfalar?: EkSayfa[] }>(
  d: T,
  ad: string,
  html: string,
): T {
  if (ad === ANA_SAYFA) return { ...d, html };
  return {
    ...d,
    sayfalar: (d.sayfalar ?? []).map((s) => (s.ad === ad ? { ad, html } : s)),
  };
}

/** Hiçbir sayfaya gitmeyen iç bağlantılar. Harf büyüklüğü sunucuda önemlidir; farkı ayrıca söylenir. */
export function kirikBaglantilar(
  html: string,
  adlar: readonly string[],
): { href: string; satir: number; benzer?: string }[] {
  const l: { href: string; satir: number; benzer?: string }[] = [];
  const temiz = html.replace(/<!--[\s\S]*?-->/g, (y) =>
    y.replace(/[^\n]/g, " "),
  );
  for (const m of temiz.matchAll(
    /<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
  )) {
    const href = m[1] ?? m[2] ?? "";
    const h = hedefSayfa(href);
    if (!h || adlar.includes(h.ad)) continue;
    const benzer = adlar.find((a) => a.toLowerCase() === h.ad.toLowerCase());
    l.push({
      href,
      satir: temiz.slice(0, m.index).split("\n").length,
      ...(benzer ? { benzer } : {}),
    });
  }
  return l;
}

const iskelet = (baslik: string, secili: string, ic: string) => {
  const menu = [
    [ANA_SAYFA, "Ana sayfa"],
    ["hakkimizda.html", "Hakkımızda"],
    ["iletisim.html", "İletişim"],
  ]
    .map(
      ([h, a]) =>
        `        <a href="${h}"${h === secili ? ' aria-current="page"' : ""}>${a}</a>`,
    )
    .join("\n");
  return `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${baslik} | Çınar Kütüphanesi</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" defer></script>
  </head>
  <body>
    <header>
      <nav aria-label="Ana menü">
${menu}
      </nav>
    </header>
    <main>
${ic}
    </main>
    <footer>
      <p id="saat"></p>
    </footer>
  </body>
</html>
`;
};
/** Yeni sayfa, ortak menüyü ve dosya bağlantılarını hazır taşır. */
export const bosSayfa = (ad: string) => `<!doctype html>
<html lang="tr">
  <head>
    <meta charset="utf-8">
    <title>${ad.replace(/\.html$/, "")}</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" defer></script>
  </head>
  <body>
    <nav aria-label="Ana menü">
      <a href="index.html">Ana sayfa</a>
    </nav>
    <main>
      <h1>${ad.replace(/\.html$/, "")}</h1>
    </main>
  </body>
</html>
`;
/** Üç sayfalık başlangıç sitesi. */
export const SITE = {
  html: iskelet(
    "Ana sayfa",
    ANA_SAYFA,
    '      <h1>Mahallenin okuma odası</h1>\n      <p>12.000 kitap, sessiz salon, ücretsiz üyelik.</p>\n      <p><a href="iletisim.html#adres">Bize nasıl gelinir?</a></p>',
  ),
  sayfalar: [
    {
      ad: "hakkimizda.html",
      html: iskelet(
        "Hakkımızda",
        "hakkimizda.html",
        "      <h1>Hakkımızda</h1>\n      <p>Kütüphane 1998'de iki raf kitapla açıldı.</p>",
      ),
    },
    {
      ad: "iletisim.html",
      html: iskelet(
        "İletişim",
        "iletisim.html",
        '      <h1>İletişim</h1>\n      <h2 id="adres">Adres</h2>\n      <address>Lale Sokak 4</address>',
      ),
    },
  ],
  css: `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px;
  background-color: #17531b;
}

nav a {
  color: white;
}

nav a[aria-current="page"] {
  font-weight: 700;
  text-decoration: none;
}

main,
footer {
  max-width: 60ch;
  padding: 16px;
}
`,
  js: `// Bu dosya bütün sayfalarda çalışır. Sayı localStorage'da durduğu için sayfa değişince korunur.
const ziyaret = Number(localStorage.getItem('ziyaret') ?? 0) + 1;
localStorage.setItem('ziyaret', ziyaret);
document.querySelector('#saat').textContent = 'Bu sitede açtığın sayfa sayısı: ' + ziyaret;
`,
};
