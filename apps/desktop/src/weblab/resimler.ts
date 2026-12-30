/**
 * Web laboratuvarının örnek resimleri (0.9.5). Önizleme internete bağlanmaz; bu yüzden `img` ve
 * `background-image` yalnız buradaki adları ve `data:image/...` yazımını gösterir. preserveAspectRatio="none",
 * çizimin fotoğraf gibi esnemesini sağlar; yoksa oranı bozan CSS önizlemede doğruymuş gibi görünürdü.
 */
const svg = (g: number, y: number, ic: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${g}" height="${y}" viewBox="0 0 ${g} ${y}" preserveAspectRatio="none">${ic}</svg>`,
  )}`;

const DENIZ =
  '<rect width="640" height="400" fill="#bfe3f2"/><circle cx="500" cy="90" r="46" fill="#f6c945"/><path d="M0 250Q80 225 160 250T320 250T480 250T640 250V400H0Z" fill="#2f7fa8"/><path d="M0 310Q80 285 160 310T320 310T480 310T640 310V400H0Z" fill="#1f5d80"/><path d="M200 240h150l-28 40H228Z" fill="#8a4b2a"/><path d="M270 235V120l70 105Z" fill="#fff"/>';

export const RESIMLER: Record<string, string> = {
  "deniz.svg": svg(640, 400, DENIZ),
  // Aynı çizimin iki kat büyüğü: srcset örneklerinde "aynı resmin iki boyutu" gerçekten aynı resim olsun.
  "deniz-buyuk.svg": svg(1280, 800, `<g transform="scale(2)">${DENIZ}</g>`),
  "dag.svg": svg(
    640,
    400,
    '<rect width="640" height="400" fill="#dfe9f0"/><path d="M0 400L190 130L330 330L430 200L640 400Z" fill="#5b7a6b"/><path d="M190 130L238 200L205 190L180 212L148 190Z" fill="#fff"/><path d="M0 400Q160 330 330 360T640 340V400Z" fill="#37584a"/>',
  ),
  "kitap.svg": svg(
    300,
    400,
    '<rect width="300" height="400" fill="#f3e9d8"/><rect x="60" y="50" width="180" height="290" rx="8" fill="#a33b3b"/><rect x="60" y="50" width="24" height="290" fill="#7c2a2a"/><rect x="108" y="100" width="104" height="14" fill="#f3e9d8"/><rect x="108" y="126" width="74" height="10" fill="#f3e9d8"/>',
  ),
  "kahve.svg": svg(
    400,
    400,
    '<rect width="400" height="400" fill="#efe2d2"/><path d="M90 170h180v90a70 70 0 0 1-70 70h-40a70 70 0 0 1-70-70Z" fill="#fff" stroke="#6b4a33" stroke-width="8"/><path d="M270 190h24a34 34 0 0 1 0 68h-24" fill="none" stroke="#6b4a33" stroke-width="8"/><ellipse cx="180" cy="172" rx="86" ry="14" fill="#6b4a33"/><path d="M150 130q-16-20 0-40t0-40M200 130q-16-20 0-40t0-40" fill="none" stroke="#a98a70" stroke-width="7"/>',
  ),
  "kisi.svg": svg(
    240,
    240,
    '<rect width="240" height="240" fill="#d5dde8"/><circle cx="120" cy="92" r="42" fill="#5c6f8c"/><path d="M36 240a84 84 0 0 1 168 0Z" fill="#5c6f8c"/>',
  ),
};

/** Resim adresini gösterilebilir adrese çevirir; dışarıdaki adres için null. */
export function resimAdresi(adres: string): string | null {
  const a = adres.trim();
  if (/^data:image\/(?:png|jpeg|gif|webp|svg\+xml)[;,]/i.test(a)) return a;
  return RESIMLER[a.replace(/^(?:\.?\/)?(?:resimler\/)?/, "")] ?? null;
}
