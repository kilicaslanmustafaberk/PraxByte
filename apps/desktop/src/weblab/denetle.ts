/**
 * HTML ve CSS denetimi (0.9.5). Tarayıcı yanlış yazımı sessizce düzeltir ya da atlar; bu denetim neyin
 * düzeltildiğini satırıyla söyler. CSS özellik ve değerlerinde kararı tarayıcının kendisi verir (CSS.supports).
 */
export interface Bulgu {
  dil: "html" | "css";
  satir: number;
  onem: "hata" | "uyari";
  metin: string;
}
const BOS = new Set(
  "area base br col embed hr img input link meta source track wbr".split(" "),
);
/** Bitiş etiketi yazılmayabilen öğeler: yeni kardeşi ya da kapsayıcısının sonu onu kapatır. */
const SERBEST = new Set(
  "li dt dd p option optgroup tr td th thead tbody tfoot html head body colgroup".split(
    " ",
  ),
);
const BILINEN = new Set(
  "html head body title script style link meta base iframe object embed noscript template source track svg path a abbr address article aside audio b bdi bdo blockquote br button canvas caption cite code col colgroup data datalist dd del details dfn dialog div dl dt em fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr i img input ins kbd label legend li main map mark menu meter nav ol optgroup option output p picture pre progress q rp rt ruby s samp search section select small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul var video wbr area".split(
    " ",
  ),
);
/** Sık kullanılan nitelikler. Yalnız bunlardan birine çok benzeyen yanlış ad bildirilir; tanınmayan ad tek başına kusur sayılmaz. */
const NITELIKLER =
  "href src alt class id style title type name value placeholder required disabled checked selected readonly multiple for action method target rel lang width height colspan rowspan scope controls autoplay loop muted poster maxlength minlength min max step pattern autocomplete autofocus tabindex role hidden open charset content media sizes srcset loading download novalidate start reversed datetime label span list form cols rows wrap defer async kind default".split(
    " ",
  );
/** SVG öğelerinin nitelik adları kısadır (d, cx, x1); benzerlik denetimine girmez. */
const CIZIM = new Set(
  "svg path g rect circle ellipse line polyline polygon text tspan defs use symbol marker".split(
    " ",
  ),
);
/** Tek harf eksik, fazla, farklı ya da yan yana iki harf yer değiştirmiş mi? */
function benzer(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i);
  const y = b.slice(i);
  return (
    x.slice(1) === y ||
    x === y.slice(1) ||
    x.slice(1) === y.slice(1) ||
    (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  );
}
interface Etiket {
  ad: string;
  satir: number;
  o: Map<string, string>;
  metin: string;
}
const ETIKET =
  /<!--[\s\S]*?(?:-->|$)|<!doctype[^>]*>|<(script|style|textarea|title)\b([^>]*)>([\s\S]*?)(?:<\/\1\s*>|$)|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)(>|$)/gi;

/** Konumun satır numarasını verir. Satır başları bir kez çıkarılır; her öğede baştan saymak uzun sayfayı takardı. */
function satirBulucu(metin: string): (i: number) => number {
  const baslar = [0];
  for (let i = metin.indexOf("\n"); i >= 0; i = metin.indexOf("\n", i + 1))
    baslar.push(i + 1);
  return (i) => {
    let a = 0;
    let b = baslar.length;
    while (b - a > 1) {
      const o = (a + b) >> 1;
      if ((baslar[o] as number) <= i) a = o;
      else b = o;
    }
    return a + 1;
  };
}

export function htmlDenetle(html: string): Bulgu[] {
  const l: Bulgu[] = [];
  const satir = satirBulucu(html);
  const ekle = (s: number, onem: Bulgu["onem"], metin: string) =>
    l.push({ dil: "html", satir: s, onem, metin });
  const acik: Etiket[] = [];
  const hepsi: Etiket[] = [];
  let son = 0;
  const metinEkle = (t: string) => {
    for (const a of acik) a.metin += t;
  };
  const nitelikler = (s: string) =>
    new Map(
      [
        ...s.matchAll(
          /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g,
        ),
      ].map((m) => [
        (m[1] as string).toLowerCase(),
        m[2] ?? m[3] ?? m[4] ?? "",
      ]),
    );
  for (const m of html.matchAll(ETIKET)) {
    const s = satir(m.index);
    metinEkle(html.slice(son, m.index));
    son = m.index + m[0].length;
    if (m[0].startsWith("<!--")) {
      if (!m[0].endsWith("-->"))
        ekle(s, "hata", "Açıklama --> ile kapatılmamış; sonrası görünmez.");
      continue;
    }
    if (m[0].startsWith("<!")) continue;
    if (m[1]) {
      const ad = m[1].toLowerCase();
      if (!new RegExp(`</${ad}\\s*>$`, "i").test(m[0]))
        ekle(
          s,
          "hata",
          `<${ad}> kapatılmamış; sayfanın kalanı onun içinde sayılır.`,
        );
      hepsi.push({
        ad,
        satir: s,
        o: nitelikler(m[2] ?? ""),
        metin: m[3] ?? "",
      });
      continue;
    }
    const ad = (m[5] as string).toLowerCase();
    if (m[7] !== ">") {
      ekle(s, "hata", `<${m[4]}${ad}> etiketinin sonundaki > eksik.`);
      continue;
    }
    if (m[4]) {
      if (BOS.has(ad)) {
        ekle(s, "uyari", `<${ad}> öğesinin bitiş etiketi olmaz.`);
        continue;
      }
      const i = acik.map((a) => a.ad).lastIndexOf(ad);
      if (i < 0) {
        ekle(s, "hata", `</${ad}> var ama açık bir <${ad}> yok.`);
        continue;
      }
      for (const a of acik.splice(i).slice(1))
        if (!SERBEST.has(a.ad))
          ekle(
            a.satir,
            "hata",
            `<${a.ad}> kapatılmadan </${ad}> yazılmış (${s}. satır). İçteki öğe önce kapanır.`,
          );
      continue;
    }
    if (!BILINEN.has(ad) && !CIZIM.has(ad) && !ad.includes("-"))
      ekle(s, "uyari", `<${ad}> bilinen bir HTML öğesi değil.`);
    const ham = m[6] ?? "";
    if (/=\s*[“”‘’]/.test(ham))
      ekle(
        s,
        "hata",
        'Kıvrık tırnak (“ ”) kullanılmış; tarayıcı onu değerin parçası sayar. Düz tırnak yaz: "',
      );
    // Tırnak içindeki metin nitelik adı sanılmasın diye önce değerler atılır.
    const gorulen = new Set<string>();
    for (const [n] of ham
      .replace(/=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+)/g, " ")
      .toLowerCase()
      .matchAll(/[a-z][a-z0-9-]*/g)) {
      if (gorulen.has(n))
        ekle(
          s,
          "hata",
          `"${n}" niteliği aynı etikette iki kez yazılmış; tarayıcı yalnız ilkini okur.`,
        );
      gorulen.add(n);
      if (n.length < 3 || n.includes("-") || NITELIKLER.includes(n)) continue;
      const y = CIZIM.has(ad)
        ? null
        : NITELIKLER.find((x) => x.length > 2 && benzer(n, x));
      if (y)
        ekle(
          s,
          "hata",
          `"${n}" bilinen bir nitelik değil; "${y}" yazmak istemiş olabilirsin.`,
        );
    }
    const ust = acik.at(-1)?.ad;
    if (
      (ust === "ul" || ust === "ol") &&
      !/^(li|script|template)$/.test(ad) &&
      BILINEN.has(ad)
    )
      ekle(
        s,
        "uyari",
        `<${ust}> içinde doğrudan <${ad}> yazılmış. Listenin her parçası <li> içinde durur.`,
      );
    const e: Etiket = { ad, satir: s, o: nitelikler(ham), metin: "" };
    hepsi.push(e);
    // SVG öğeleri kendi içinde /> ile kapanabilir; HTML öğelerinde / işareti etkisizdir.
    if (!BOS.has(ad) && !(CIZIM.has(ad) && ham.endsWith("/"))) acik.push(e);
  }
  for (const a of acik)
    if (!SERBEST.has(a.ad)) ekle(a.satir, "hata", `<${a.ad}> kapatılmamış.`);

  const kimlik = new Map<string, number>();
  const etiketli = new Set(
    hepsi.filter((e) => e.ad === "label").map((e) => e.o.get("for")),
  );
  for (const e of hepsi) {
    const id = e.o.get("id");
    if (id) {
      const ilk = kimlik.get(id);
      if (ilk)
        ekle(
          e.satir,
          "hata",
          `id="${id}" ${ilk}. satırda da var. Kimlik sayfada bir kez kullanılır.`,
        );
      else kimlik.set(id, e.satir);
    }
    if (e.ad === "img" && !e.o.has("alt"))
      ekle(
        e.satir,
        "uyari",
        "Resmin alt metni yok. Resmi göremeyen kişi ne olduğunu alt metninden öğrenir.",
      );
    if (
      /^(input|select|textarea)$/.test(e.ad) &&
      !/^(hidden|submit|reset|button)$/.test(e.o.get("type") ?? "") &&
      !(id && etiketli.has(id)) &&
      !e.o.has("aria-label") &&
      !e.o.has("aria-labelledby") &&
      !icinde(html, e.satir)
    )
      ekle(
        e.satir,
        "uyari",
        `<${e.ad}> alanının etiketi yok. <label for="..."> ile alanın id değerini bağla.`,
      );
    if (
      (e.ad === "button" || e.ad === "a") &&
      !e.metin.trim() &&
      !e.o.has("aria-label")
    )
      ekle(
        e.satir,
        "uyari",
        `<${e.ad}> öğesinin adı yok; ekran okuyucu ne işe yaradığını söyleyemez.`,
      );
  }
  const html0 = hepsi.find((e) => e.ad === "html");
  if (html0 && !html0.o.get("lang"))
    ekle(
      html0.satir,
      "uyari",
      'Sayfanın dili belirtilmemiş: <html lang="tr">.',
    );
  const basliklar = hepsi.filter((e) => /^h[1-6]$/.test(e.ad));
  basliklar.forEach((b, i) => {
    const once = basliklar[i - 1];
    if (once && Number(b.ad[1]) > Number(once.ad[1]) + 1)
      ekle(
        b.satir,
        "uyari",
        `<${once.ad}> başlığından <${b.ad}> başlığına atlanmış. Düzeyler sırayla ilerler.`,
      );
  });
  return l.sort((a, b) => a.satir - b.satir);
}
/** Alan bir label öğesinin içinde mi: alandan önce açılan son label henüz kapanmamıştır. */
function icinde(html: string, satir: number): boolean {
  const once = html.split("\n").slice(0, satir).join("\n");
  const alan = once.search(
    /<(?:input|select|textarea)\b(?![\s\S]*<(?:input|select|textarea)\b)/i,
  );
  const k = once.slice(0, alan < 0 ? undefined : alan);
  return (
    k.toLowerCase().lastIndexOf("<label") >
    k.toLowerCase().lastIndexOf("</label")
  );
}

export type Destek = (ozellik: string, deger?: string) => boolean;
export const tarayiciDestegi: Destek = (o, d) =>
  o.startsWith("--") || CSS.supports(o, d ?? "initial");

export function cssDenetle(css: string, destek: Destek): Bulgu[] {
  const l: Bulgu[] = [];
  // Açıklamalar satır sayısı bozulmadan boşluğa çevrilir.
  const ortulu = css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, (t) =>
    t.replace(/[^\n]/g, " "),
  );
  const satir = satirBulucu(ortulu);
  const ekle = (i: number, onem: Bulgu["onem"], metin: string) =>
    l.push({ dil: "css", satir: satir(i), onem, metin });
  // Satır başında ya da ";", "{", "}" işaretinden sonra gelen // başka dillerin açıklamasıdır.
  const k = ortulu.replace(
    /(^|[;{}])([^\S\n]*)(\/\/[^\n]*)/gm,
    (_, a: string, b: string, y: string, i: number) => {
      ekle(
        i + a.length + b.length,
        "hata",
        "CSS'te // açıklama başlatmaz; ardından gelen kural ya da satır atlanır.",
      );
      return a + b + " ".repeat(y.length);
    },
  );
  let bas = 0;
  const yigin: { i: number; kural: boolean; kare?: boolean }[] = [];
  const secici = (i: number, s: string) => {
    if (
      /^,|,\s*,|[,.#:]$|[^\s:]:\s|[.#]\s|\.\d|[“”‘’]/.test(
        s.replace(/\[[^\]]*\]/g, ""),
      )
    ) {
      ekle(i, "hata", `"${kisa(s)}" seçicisi bozuk; tarayıcı bu kuralı atlar.`);
      return;
    }
    const adlar = s
      .replace(/\[[^\]]*\]|\([^)]*\)/g, "")
      .matchAll(/(?:^|[\s,>+~])([a-z][\w-]*)/gi);
    for (const [, a = ""] of adlar) {
      const ad = a.toLowerCase();
      if (!BILINEN.has(ad) && !CIZIM.has(ad) && !ad.includes("-"))
        ekle(
          i,
          "uyari",
          `"${a}" adında bir HTML öğesi yok. Sınıf seçiyorsan başına nokta koy: .${a}`,
        );
    }
  };
  const bildirim = (a: number, z: number) => {
    const t = k.slice(a, z);
    if (!t.trim()) return;
    const i = a + (t.length - t.trimStart().length);
    const m = /^\s*([\w-]+)\s*:\s*([\s\S]*)$/.exec(t);
    if (!m) {
      ekle(
        i,
        "hata",
        `"${kisa(t)}" okunamadı. Bildirim "özellik: değer;" biçiminde yazılır.`,
      );
      return;
    }
    const [, o = "", d = ""] = m;
    const deger = d.replace(/!\s*important\s*$/i, "").trim();
    if (/\n\s*[\w-]+\s*:/.test(d)) {
      ekle(
        i,
        "hata",
        `"${o}" satırının sonunda noktalı virgül eksik; sonraki satır da yok sayılır.`,
      );
      return;
    }
    if (!deger) ekle(i, "hata", `"${o}" özelliğinin değeri yazılmamış.`);
    else if (!destek(o))
      ekle(i, "hata", `"${o}" bilinen bir CSS özelliği değil.`);
    else if (!/var\(/.test(deger) && !destek(o, deger))
      ekle(
        i,
        "hata",
        /^-?\d+(\.\d+)?$/.test(deger) && deger !== "0"
          ? `"${o}: ${deger}" geçersiz: sayının birimi eksik. Örneğin ${deger}px.`
          : `"${o}" özelliği "${kisa(deger)}" değerini kabul etmez.`,
      );
  };
  for (let i = 0; i < k.length; i++) {
    const c = k[i];
    if (c === '"' || c === "'") {
      const z = k.indexOf(c, i + 1);
      if (z < 0 || k.slice(i, z).includes("\n")) {
        ekle(i, "hata", "Tırnak kapatılmamış.");
        break;
      }
      i = z;
    } else if (c === "(") {
      const z = k.indexOf(")", i);
      if (z > 0 && /url$/i.test(k.slice(0, i))) i = z;
    } else if (c === "{") {
      const s = k.slice(bas, i).trim();
      const ilk =
        bas + (k.slice(bas, i).length - k.slice(bas, i).trimStart().length);
      if (!s) ekle(i, "hata", "{ işaretinden önce seçici yok.");
      else if (s.includes(";") || (yigin.length && /^[\w-]+\s*:\s/.test(s)))
        ekle(ilk, "hata", "Bir önceki kural } ile kapatılmamış olabilir.");
      const at = /^@(media|supports|container|layer|keyframes)\b/i.test(s);
      const eksik = at && /\(\s*((?:min|max)-(?:width|height))\s+\d/i.exec(s);
      if (eksik)
        ekle(ilk, "hata", `"${eksik[1]}" ile değeri arasında : eksik.`);
      if (s && !s.startsWith("@") && !s.includes(";") && !yigin.at(-1)?.kare)
        secici(ilk, s);
      yigin.push({ i, kural: !at, kare: /^@keyframes/i.test(s) });
      bas = i + 1;
    } else if (c === "}") {
      const y = yigin.pop();
      if (!y) ekle(i, "hata", "Fazladan } var.");
      else if (y.kural) bildirim(bas, i);
      bas = i + 1;
    } else if (c === ";") {
      if (yigin.at(-1)?.kural) bildirim(bas, i);
      bas = i + 1;
    }
  }
  for (const y of yigin) ekle(y.i, "hata", "Bu { işareti kapatılmamış.");
  return l.sort((a, b) => a.satir - b.satir);
}
const kisa = (s: string) => {
  const t = s.trim().replace(/\s+/g, " ");
  return t.length > 40 ? `${t.slice(0, 39)}…` : t;
};
