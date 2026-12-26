import { cev } from "../dil";
import type { Akis, AkisParcasi } from "./akis";

const ADLAR: Record<AkisParcasi, string> = {
  baslangic: cev("başlangıç"),
  kosul: cev("koşul"),
  evet: cev("koşul doğru"),
  hayir: cev("koşul yanlış"),
  govde: cev("gövde"),
  guncelleme: cev("güncelleme"),
  sonra: cev("döngüden sonra"),
};

/** Döngünün akışı. Etkin kutular izleme adımıyla birlikte değişir; kalın çizgiyle de ayrılır. */
export function AkisSemasi(props: { akis: Akis; etkin: AkisParcasi[] }) {
  const { akis: a, etkin } = props;
  const dongu = a.tur === "for";
  const kutular: [AkisParcasi, string, string][] = [
    ...(dongu
      ? ([["baslangic", cev("Başlangıç"), a.baslangic || cev("boş")]] as [
          AkisParcasi,
          string,
          string,
        ][])
      : []),
    ["kosul", cev("Koşul"), a.kosul],
    ["govde", cev("Gövde"), a.govde],
    ...(dongu
      ? ([["guncelleme", cev("Güncelleme"), a.guncelleme || cev("boş")]] as [
          AkisParcasi,
          string,
          string,
        ][])
      : []),
    ["sonra", cev("Döngüden sonra"), a.sonra],
  ];
  const X = 36;
  const EN = 248;
  const BOY = 50;
  const ADIM = 80;
  const orta = X + EN / 2;
  const y = (id: AkisParcasi) =>
    4 + kutular.findIndex(([k]) => k === id) * ADIM;
  const kosulY = y("kosul");
  const geri = dongu ? y("guncelleme") : y("govde");
  const sonraY = y("sonra");
  const ok = (id: AkisParcasi | null, d: string) => (
    <path
      className="pb-akis-ok"
      data-etkin={(id && etkin.includes(id)) || undefined}
      d={d}
      markerEnd="url(#pb-akis-uc)"
    />
  );
  return (
    <figure className="pb-akis">
      <figcaption>{cev("{0} döngüsünün akışı", a.tur)}</figcaption>
      <svg
        viewBox={`0 0 320 ${sonraY + BOY + 6}`}
        role="img"
        aria-label={cev(
          "Akış: {0}. {1}",
          kutular.map(([, ad, m]) => `${ad} ${m}`).join("; "),
          etkin.length
            ? cev("Şu an: {0}.", etkin.map((e) => ADLAR[e]).join(", "))
            : cev("Döngüye henüz gelinmedi."),
        )}
      >
        <defs>
          <marker
            id="pb-akis-uc"
            viewBox="0 0 8 8"
            refX="7"
            refY="4"
            markerUnits="userSpaceOnUse"
            markerWidth="12"
            markerHeight="12"
            orient="auto"
          >
            <path d="M0 0 8 4 0 8z" fill="context-stroke" />
          </marker>
        </defs>
        {dongu && ok("baslangic", `M${orta} ${BOY + 4}V${kosulY - 2}`)}
        {ok("evet", `M${orta} ${kosulY + BOY}V${y("govde") - 2}`)}
        {dongu && ok("guncelleme", `M${orta} ${y("govde") + BOY}V${geri - 2}`)}
        {ok(
          dongu ? "guncelleme" : null,
          `M${X + EN} ${geri + BOY / 2}H308V${kosulY + BOY / 2}H${X + EN + 3}`,
        )}
        {ok(
          "hayir",
          `M${X} ${kosulY + BOY / 2}H12V${sonraY + BOY / 2}H${X - 3}`,
        )}
        <text className="pb-akis-etiket" x={orta + 10} y={kosulY + BOY + 20}>
          {cev("doğru")}
        </text>
        <text className="pb-akis-etiket" x={X + 2} y={kosulY + BOY + 20}>
          {cev("← yanlış")}
        </text>
        {kutular.map(([id, ad, metin]) => (
          <g
            key={id}
            className="pb-akis-kutu"
            data-etkin={etkin.includes(id) || undefined}
          >
            <rect
              x={X}
              y={y(id)}
              width={EN}
              height={BOY}
              rx={id === "kosul" ? BOY / 2 : 8}
            />
            <text x={orta} y={y(id) + 19}>
              {ad}
            </text>
            <text className="pb-akis-kod" x={orta} y={y(id) + 39}>
              {metin}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
