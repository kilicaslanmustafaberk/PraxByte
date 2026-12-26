import type { CompletionEntry } from "./completion.ts";

/** HTML ve CSS'in Türkçe açıklamalı önerileri (0.9.5). Yalnız yazım iskeleti verir. */
const e = (
  label: string,
  kind: CompletionEntry["kind"],
  detail: string,
  info: string,
  template?: string,
): CompletionEntry => ({ label, kind, detail, info, template });
const oge = (ad: string, detail: string, info: string, template: string) =>
  e(ad, "type", detail, info, template);

export const HTML_EDUCATION: CompletionEntry[] = [
  e(
    "!doctype",
    "snippet",
    "boş sayfa",
    "Türkçe bir sayfanın iskeleti.",
    '<!doctype html>\n<html lang="tr">\n  <head>\n    <meta charset="utf-8">\n    <title>#{Başlık}</title>\n  </head>\n  <body>\n    #{}\n  </body>\n</html>',
  ),
  oge(
    "h1",
    "sayfa başlığı",
    "Sayfanın ana başlığı. Bir sayfada bir tane olması anlaşılır bir yapı verir.",
    "<h1>#{Başlık}</h1>",
  ),
  oge(
    "h2",
    "bölüm başlığı",
    "h1 başlığının altındaki bölümün başlığı.",
    "<h2>#{Başlık}</h2>",
  ),
  oge(
    "h3",
    "alt başlık",
    "h2 bölümünün içindeki alt başlık.",
    "<h3>#{Başlık}</h3>",
  ),
  oge("p", "paragraf", "Bir metin paragrafı (paragraph).", "<p>#{Metin}</p>"),
  oge(
    "a",
    "bağlantı",
    "Başka bir sayfaya ya da aynı sayfadaki bir bölüme götürür. Adres href niteliğindedir.",
    '<a href="#{#bolum}">#{Metin}</a>',
  ),
  oge(
    "img",
    "resim",
    "Resim gösterir. alt niteliği, resmi göremeyen kişiye ne olduğunu anlatır.",
    '<img src="#{deniz.svg}" alt="#{Açıklama}">',
  ),
  oge(
    "ul",
    "sırasız liste",
    "Sırası önemli olmayan öğeler (unordered list).",
    "<ul>\n  <li>#{}</li>\n</ul>",
  ),
  oge(
    "ol",
    "sıralı liste",
    "Adımlar gibi sırası önemli öğeler (ordered list).",
    "<ol>\n  <li>#{}</li>\n</ol>",
  ),
  oge("li", "liste öğesi", "ul ya da ol içindeki bir madde.", "<li>#{}</li>"),
  oge(
    "table",
    "tablo",
    "Satır ve sütunlu veri. Sayfa düzeni kurmak için kullanılmaz.",
    '<table>\n  <thead>\n    <tr><th scope="col">#{Başlık}</th></tr>\n  </thead>\n  <tbody>\n    <tr><td>#{}</td></tr>\n  </tbody>\n</table>',
  ),
  oge(
    "form",
    "form",
    "Kullanıcıdan bilgi alan alanları bir araya getirir.",
    "<form>\n  #{}\n</form>",
  ),
  oge(
    "label",
    "alan etiketi",
    "Bir giriş alanının adı. for değeri, alanın id değeriyle aynı olmalıdır.",
    '<label for="#{ad}">#{Ad}</label>',
  ),
  oge(
    "input",
    "giriş alanı",
    "Tek satırlık giriş. type niteliği türünü belirler: text, email, number, checkbox.",
    '<input id="#{ad}" name="#{ad}" type="#{text}">',
  ),
  oge(
    "textarea",
    "çok satırlı alan",
    "Uzun metin girişi.",
    '<textarea id="#{ad}" name="#{ad}" rows="4"></textarea>',
  ),
  oge(
    "select",
    "açılır liste",
    "Seçeneklerden birini seçtirir.",
    '<select id="#{ad}" name="#{ad}">\n  <option value="#{deger}">#{Seçenek}</option>\n</select>',
  ),
  oge(
    "button",
    "düğme",
    "Tıklanınca iş yapar. Form içinde türü yazılmazsa formu gönderir.",
    '<button type="#{button}">#{Metin}</button>',
  ),
  oge(
    "header",
    "üst bölüm",
    "Sayfanın ya da bir bölümün giriş kısmı.",
    "<header>\n  #{}\n</header>",
  ),
  oge(
    "nav",
    "gezinme",
    "Ana bağlantıların bulunduğu bölüm (navigation).",
    "<nav>\n  #{}\n</nav>",
  ),
  oge(
    "main",
    "ana içerik",
    "Sayfanın asıl içeriği. Bir sayfada bir tane olur.",
    "<main>\n  #{}\n</main>",
  ),
  oge(
    "section",
    "bölüm",
    "Kendi başlığı olan bir konu bölümü.",
    "<section>\n  <h2>#{Başlık}</h2>\n  #{}\n</section>",
  ),
  oge(
    "article",
    "bağımsız içerik",
    "Tek başına anlamlı içerik: haber, ürün, yorum.",
    "<article>\n  #{}\n</article>",
  ),
  oge(
    "footer",
    "alt bölüm",
    "Sayfanın ya da bölümün kapanış bilgileri.",
    "<footer>\n  #{}\n</footer>",
  ),
  oge(
    "div",
    "genel kutu",
    "Anlamı olmayan kapsayıcı. Yalnız düzen için, daha uygun öğe yoksa kullanılır.",
    '<div class="#{kutu}">\n  #{}\n</div>',
  ),
  oge(
    "span",
    "satır içi parça",
    "Metnin bir parçasını işaretlemek için anlamı olmayan öğe.",
    "<span>#{}</span>",
  ),
  oge(
    "strong",
    "önemli metin",
    "Metnin önemli olduğunu söyler; genellikle kalın görünür.",
    "<strong>#{}</strong>",
  ),
  oge(
    "em",
    "vurgu",
    "Vurgulanan söz (emphasis); genellikle eğik görünür.",
    "<em>#{}</em>",
  ),
  e(
    "class",
    "directive",
    "sınıf adı",
    "Birden çok öğeye verilebilen ad. CSS'te .ad ile seçilir.",
    'class="#{ad}"',
  ),
  e(
    "id",
    "directive",
    "kimlik",
    "Sayfada yalnız bir öğeye verilen ad. CSS'te #ad ile seçilir.",
    'id="#{ad}"',
  ),
  e(
    "alt",
    "directive",
    "alt metin",
    "Resmin sözlü karşılığı.",
    'alt="#{Açıklama}"',
  ),
  e(
    "aria-label",
    "directive",
    "erişilebilir ad",
    "Görünen metni olmayan öğenin ekran okuyucuya söylenen adı.",
    'aria-label="#{Ad}"',
  ),
];

const oz = (ad: string, detail: string, info: string, deger = "") =>
  e(ad, "function", detail, info, `${ad}: #{${deger}};`);
export const CSS_EDUCATION: CompletionEntry[] = [
  oz("color", "yazı rengi", "Metnin rengini belirler.", "#1c211c"),
  oz(
    "background-color",
    "zemin rengi",
    "Öğenin arkasındaki rengi belirler.",
    "#eef1ee",
  ),
  oz(
    "font-size",
    "yazı boyutu",
    "Yazının büyüklüğü. rem, kök yazı boyutunun katıdır.",
    "1rem",
  ),
  oz("font-weight", "yazı kalınlığı", "400 olağan, 700 kalın yazıdır.", "700"),
  oz(
    "font-family",
    "yazı tipi",
    "Sırayla denenen yazı tipleri; sona genel bir aile yazılır.",
    "system-ui, sans-serif",
  ),
  oz(
    "line-height",
    "satır yüksekliği",
    "Satırlar arasındaki açıklık; birimsiz sayı yazı boyutunun katıdır.",
    "1.5",
  ),
  oz(
    "text-align",
    "metin hizası",
    "Metni satır içinde hizalar: start, center, end.",
    "center",
  ),
  oz(
    "width",
    "genişlik",
    "Öğenin genişliği. box-sizing değerine göre içerik ya da bütün kutu ölçülür.",
    "300px",
  ),
  oz(
    "max-width",
    "en büyük genişlik",
    "Öğe bundan geniş olamaz; dar ekranda küçülebilir.",
    "60ch",
  ),
  oz(
    "height",
    "yükseklik",
    "Öğenin yüksekliği. Metin taşabileceği için çoğu zaman min-height daha güvenlidir.",
    "100px",
  ),
  oz("padding", "iç boşluk", "İçerik ile kenarlık arasındaki boşluk.", "16px"),
  oz(
    "margin",
    "dış boşluk",
    "Kenarlığın dışında, komşu öğelerle arada kalan boşluk.",
    "16px",
  ),
  oz(
    "border",
    "kenarlık",
    "Kalınlık, çizgi türü ve renk birlikte yazılır.",
    "1px solid #767f76",
  ),
  oz(
    "border-radius",
    "köşe yuvarlaklığı",
    "Kutunun köşelerini yuvarlatır.",
    "8px",
  ),
  oz(
    "box-sizing",
    "ölçü kuralı",
    "border-box: width değeri iç boşluk ve kenarlığı da kapsar.",
    "border-box",
  ),
  oz(
    "display",
    "yerleşim türü",
    "block, inline, flex, grid ya da none.",
    "flex",
  ),
  oz(
    "gap",
    "öğeler arası boşluk",
    "Flex ve grid öğeleri arasındaki boşluk.",
    "12px",
  ),
  oz(
    "flex-direction",
    "flex yönü",
    "row öğeleri yan yana, column alt alta dizer.",
    "column",
  ),
  oz(
    "flex-wrap",
    "satıra taşma",
    "wrap: sığmayan öğeler alt satıra geçer.",
    "wrap",
  ),
  oz(
    "justify-content",
    "ana eksende dağıtım",
    "Boş alanı ana eksende paylaştırır.",
    "space-between",
  ),
  oz(
    "align-items",
    "çapraz eksende hiza",
    "Öğeleri ana eksene dik yönde hizalar.",
    "center",
  ),
  oz("flex", "esneme", "1 yazılan öğeler boş alanı eşit paylaşır.", "1"),
  oz(
    "grid-template-columns",
    "ızgara sütunları",
    "Sütun genişlikleri. fr, kalan alanın payıdır.",
    "repeat(3, 1fr)",
  ),
  oz(
    "position",
    "konumlandırma",
    "static, relative, absolute, fixed ya da sticky.",
    "relative",
  ),
  oz(
    "top",
    "üstten uzaklık",
    "position verilmiş öğeyi üst kenardan uzaklaştırır.",
    "0",
  ),
  oz(
    "z-index",
    "üst üste sıra",
    "Üst üste gelen konumlanmış öğelerden büyük değerli olan önde durur.",
    "1",
  ),
  oz(
    "overflow",
    "taşan içerik",
    "Kutuya sığmayan içeriğin nasıl gösterileceği.",
    "auto",
  ),
  oz(
    "transition",
    "geçiş",
    "Değer değişince yeni görünüme ne kadar sürede geçileceği.",
    "background-color 200ms",
  ),
  e(
    "@media",
    "snippet",
    "ekran koşulu",
    "Kurallar yalnız koşul doğruyken uygulanır.",
    "@media (min-width: #{700px}) {\n  #{}\n}",
  ),
  e(
    ":hover",
    "directive",
    "üstüne gelince",
    "İşaretçi öğenin üstündeyken uygulanır.",
    ":hover",
  ),
  e(
    ":focus-visible",
    "directive",
    "klavye odağı",
    "Öğe klavyeyle odaklanınca uygulanır.",
    ":focus-visible",
  ),
];
export const HTML_OGELERI = HTML_EDUCATION.filter((x) => x.kind === "type").map(
  (x) => x.label,
);
export const CSS_OZELLIKLERI = CSS_EDUCATION.filter(
  (x) => x.kind === "function",
).map((x) => x.label);
