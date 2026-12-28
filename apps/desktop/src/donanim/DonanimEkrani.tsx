import { useState } from "react";
import { type Screen, Shell } from "../app/Shell";
import { cev } from "../dil";
import { useProfileState } from "../profile/store";
import { readUnsaved } from "../session";
import { kayitOku, kayitYaz } from "./kayit";
import {
  ARIZALAR,
  type Ariza,
  acilis,
  bul,
  eksikler,
  PARCALAR,
  type Secim,
  toplamWatt,
  uyum,
  YERLER,
  type Yer,
} from "./parcalar";
import "./donanim.css";

const DURUM = {
  tamam: cev("Tamam"),
  durdu: cev("Burada durur"),
  gelmedi: cev("Sıra gelmedi"),
};
/** Kasanın içindeki yaklaşık yerler; ölçekli değildir. */
const KUTU: Record<Yer, [x: number, y: number, en: number, boy: number]> = {
  kasa: [4, 4, 392, 372],
  anakart: [24, 24, 250, 240],
  islemci: [104, 50, 70, 70],
  ram: [198, 40, 50, 100],
  depolama: [292, 40, 88, 60],
  ekran: [44, 176, 220, 48],
  guc: [24, 286, 190, 74],
};
const SIRA: Yer[] = [
  "kasa",
  "anakart",
  "islemci",
  "ram",
  "depolama",
  "ekran",
  "guc",
];

/** Sanal donanım laboratuvarı: parça seçimi, uyum, açılış sırası ve arıza bulma (0128). */
export default function DonanimEkrani(p: {
  onNavigate: (s: Screen) => void;
  onDers: (id: string) => void;
}) {
  const profil = useProfileState().active?.id ?? "";
  const [kayit, setKayitHam] = useState(() => kayitOku(profil));
  const [yazildi, setYazildi] = useState(true);
  const { secim } = kayit;
  const [bak, setBak] = useState<Yer>("anakart");
  const [sekme, setSekme] = useState<"kur" | "ariza">("kur");
  const setKayit = (k: typeof kayit) => {
    setKayitHam(k);
    setYazildi(kayitYaz(profil, k));
  };
  const setSecim = (s: Secim) => setKayit({ ...kayit, secim: s });
  const uyarilar = uyum(secim);
  const eksik = eksikler(secim);
  const sorunlu = new Set(
    uyarilar.flatMap((x) => (x.tur === "engel" ? x.yerler : [])),
  );
  const bilgi = YERLER.find((x) => x.yer === bak);
  return (
    <Shell
      screen="donanimlab"
      trail={[cev("Donanım laboratuvarı")]}
      unsavedFiles={readUnsaved}
      onNavigate={p.onNavigate}
    >
      <div className="pb-donanim">
        <header>
          <h1>{cev("Donanım laboratuvarı")}</h1>
          <p>
            {cev(
              "Parçaları seç, birbirine uyup uymadığını gör ve arızayı dene dene bul. Bu bir benzetimdir: kendi bilgisayarının donanımı okunmaz ve hiçbir ayarı değişmez.",
            )}
          </p>
          <div className="pb-actions">
            {(
              [
                ["kur", cev("Bilgisayar topla")],
                ["ariza", cev("Arıza bul")],
              ] as const
            ).map(([k, ad]) => (
              <button
                key={k}
                type="button"
                className="pb-button"
                aria-pressed={sekme === k}
                onClick={() => setSekme(k)}
              >
                {ad}
              </button>
            ))}
          </div>
          {!yazildi && (
            <p role="alert">
              {cev(
                "Seçimlerin kaydedilemedi. Uygulamayı kapatırsan son değişiklik kaybolabilir.",
              )}
            </p>
          )}
        </header>
        {sekme === "kur" ? (
          <>
            <div className="pb-donanim-iki">
              <section aria-label={cev("Parçalar")}>
                {YERLER.map(({ yer, ad }) => (
                  <label key={yer}>
                    {ad}
                    <select
                      className="pb-input"
                      value={secim[yer] ?? ""}
                      onFocus={() => setBak(yer)}
                      onChange={(e) => {
                        setBak(yer);
                        const { [yer]: _, ...kalan } = secim;
                        setSecim(
                          e.target.value
                            ? { ...kalan, [yer]: e.target.value }
                            : kalan,
                        );
                      }}
                    >
                      <option value="">{cev("Seçilmedi")}</option>
                      {PARCALAR.filter((x) => x.yer === yer).map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.ad}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setSecim({})}
                >
                  {cev("Baştan başla")}
                </button>
              </section>
              <section aria-label={cev("Kasanın içi")}>
                <svg
                  viewBox="0 0 400 380"
                  role="img"
                  aria-label={cev(
                    "Kasanın içi: {0} parça takılı, {1} parçada uyumsuzluk var.",
                    7 - eksik.length,
                    sorunlu.size,
                  )}
                >
                  {SIRA.map((yer) => {
                    const [x, y, en, boy] = KUTU[yer];
                    const ad = YERLER.find((z) => z.yer === yer)?.ad ?? "";
                    return (
                      // biome-ignore lint/a11y/noStaticElementInteractions: aynı seçim klavyeyle parça listesinden yapılır
                      <g
                        key={yer}
                        data-dolu={!!bul(secim, yer) || undefined}
                        data-sorun={sorunlu.has(yer) || undefined}
                        data-bak={bak === yer || undefined}
                        onPointerDown={() => setBak(yer)}
                      >
                        <rect x={x} y={y} width={en} height={boy} rx="6" />
                        <text
                          x={yer === "kasa" ? 330 : x + en / 2}
                          y={
                            yer === "kasa"
                              ? 360
                              : yer === "anakart"
                                ? y + boy - 12
                                : y + boy / 2 + 4
                          }
                        >
                          {ad.replace(/ \(.*/, "")}
                        </text>
                      </g>
                    );
                  })}
                </svg>
                {bilgi && (
                  <p role="status">
                    <b>{bilgi.ad}:</b> {bilgi.ne}
                  </p>
                )}
              </section>
            </div>
            <section aria-labelledby="pb-don-uyum">
              <h2 id="pb-don-uyum">{cev("Uyum")}</h2>
              <p role="status">
                {uyarilar.some((x) => x.tur === "engel")
                  ? cev("Bu parçalar birlikte çalışmaz.")
                  : eksik.length
                    ? cev(
                        "Seçtiğin parçalarda uyumsuzluk yok. Eksik: {0}.",
                        eksik
                          .map((y) => YERLER.find((x) => x.yer === y)?.ad)
                          .join(", "),
                      )
                    : cev("Bütün parçalar birbirine uyuyor.")}
              </p>
              {uyarilar.length > 0 && (
                <ul>
                  {uyarilar.map((x) => (
                    <li key={x.metin}>
                      <b>
                        {x.tur === "engel" ? cev("Uymuyor:") : cev("Dikkat:")}
                      </b>{" "}
                      {x.metin}
                    </li>
                  ))}
                </ul>
              )}
              <p>
                {cev(
                  "En yüksek güç tahmini: {0} W (anakart, fan ve USB için 50 W pay dahil).",
                  toplamWatt(secim),
                )}
              </p>
              <DersBagi ders="donanim.d04-uyum" onDers={p.onDers} />
            </section>
            <section aria-labelledby="pb-don-acilis">
              <h2 id="pb-don-acilis">{cev("Güç düğmesine basınca")}</h2>
              <ol className="pb-donanim-acilis">
                {acilis(secim).map((x) => (
                  <li key={x.ad} data-durum={x.durum}>
                    <b>{x.ad}</b> <small>{DURUM[x.durum]}</small>
                    <p>{x.ne}</p>
                  </li>
                ))}
              </ol>
              <DersBagi ders="donanim.d05-acilis" onDers={p.onDers} />
            </section>
          </>
        ) : (
          <Arizalar
            onDers={p.onDers}
            bulunan={kayit.bulunan}
            onBulundu={(id) => {
              if (!kayit.bulunan.includes(id))
                setKayit({ ...kayit, bulunan: [...kayit.bulunan, id] });
            }}
          />
        )}
        <details>
          <summary>{cev("Bu laboratuvar neyi hesaplamaz?")}</summary>
          <p>
            {cev(
              "Parçalar gerçek ürün değildir. Hız, sıcaklık, ses ve fiyat hesaplanmaz. UEFI sürümünün işlemciyi tanıması, bellek hızı, soğutucunun yüksekliği ve 12V-2x6 gibi yeni güç uçları denetlenmez. Gerçek parça alırken anakart üreticisinin uyumluluk listesine bak.",
            )}
          </p>
        </details>
      </div>
    </Shell>
  );
}

/** Laboratuvardaki kuralın anlatıldığı ders (0133). */
function DersBagi(p: { ders: string; onDers: (id: string) => void }) {
  return (
    <button
      type="button"
      className="pb-metin-dugme"
      onClick={() => p.onDers(p.ders)}
    >
      {cev("Bu konunun dersini aç")}
    </button>
  );
}

function Arizalar(p: {
  onDers: (id: string) => void;
  bulunan: readonly string[];
  onBulundu: (id: string) => void;
}) {
  const [no, setNo] = useState(0);
  const a = ARIZALAR[no];
  if (!a) return null;
  return (
    <>
      <p>
        {cev(
          "Nedenini bulduğun arıza: {0} / {1}",
          p.bulunan.length,
          ARIZALAR.length,
        )}
      </p>
      <div className="pb-actions">
        {ARIZALAR.map((x, i) => (
          <button
            key={x.id}
            type="button"
            className="pb-button"
            aria-pressed={i === no}
            onClick={() => setNo(i)}
          >
            {x.ad}
            {p.bulunan.includes(x.id) && ` · ${cev("Bulundu")}`}
          </button>
        ))}
      </div>
      <Vaka key={a.id} a={a} onBulundu={() => p.onBulundu(a.id)} />
      <DersBagi ders="donanim.d05-acilis" onDers={p.onDers} />
    </>
  );
}
function Vaka({ a, onBulundu }: { a: Ariza; onBulundu: () => void }) {
  const [denenen, setDenenen] = useState<number[]>([]);
  const [yanit, setYanit] = useState<number | null>(null);
  const kanit = denenen.some((i) => a.denemeler[i]?.belirleyici);
  return (
    <section className="pb-donanim-vaka" aria-labelledby="pb-don-vaka">
      <h2 id="pb-don-vaka">{a.ad}</h2>
      <p>{a.belirti}</p>
      <h3>{cev("Ne denersin?")}</h3>
      <ul>
        {a.denemeler.map((d, i) => (
          <li key={d.ad}>
            <button
              type="button"
              className="pb-button"
              disabled={denenen.includes(i)}
              onClick={() => setDenenen([...denenen, i])}
            >
              {d.ad}
            </button>
            {denenen.includes(i) && <p role="status">{d.sonuc}</p>}
          </li>
        ))}
      </ul>
      <fieldset>
        <legend>{cev("Neden ne?")}</legend>
        {a.secenekler.map((s, i) => (
          <label key={s}>
            <input
              type="radio"
              name={`ariza-${a.id}`}
              checked={yanit === i}
              onChange={() => {
                setYanit(i);
                if (i === a.dogru) onBulundu();
              }}
            />
            {s}
          </label>
        ))}
      </fieldset>
      {yanit !== null && (
        <div role="status">
          {yanit === a.dogru ? (
            <>
              <p>
                <b>{cev("Doğru.")}</b> {a.neden}
              </p>
              {!kanit && (
                <p>
                  {cev(
                    "Bunu kanıt görmeden seçtin. Gerçek bir onarımda parça değiştirmeden önce belirtiyi doğrulayan bir deneme yap.",
                  )}
                </p>
              )}
            </>
          ) : (
            <p>
              <b>{cev("Bu belirtiyi açıklamıyor.")}</b>{" "}
              {cev(
                "Açılışın hangi adıma kadar geldiğini düşün ve bir deneme daha yap.",
              )}
            </p>
          )}
        </div>
      )}
      <p className="pb-demo-note">
        {cev(
          "Gerçek bilgisayarda kasayı açmadan önce fişi çek. Güç kaynağının içini hiçbir zaman açma; fişi çekiliyken de tehlikeli yük taşır.",
        )}
      </p>
    </section>
  );
}
