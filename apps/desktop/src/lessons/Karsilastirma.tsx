import { cev } from "../dil";
import { CATALOG, type LessonMeta } from "./catalog";
import { DILLER, Secim } from "./Filtreler";
import { KARSILASTIRMALAR, type KarsilastirmaDili } from "./karsilastirmalar";
import { RenkliKod, soruDili } from "./soruParcalari";

/** Ekranın görünümü; ders açılıp dönülünce korunur. */
export interface KarsilastirmaDurumu {
  id: string;
  diller: KarsilastirmaDili[];
}

export const karsilastirmaBaslangici = (
  id = KARSILASTIRMALAR[0]?.id ?? "",
): KarsilastirmaDurumu => ({
  id,
  diller: ["asm8086", "cpp", "tsql", "javascript"],
});

/** Karşılaştırması yazılmış diller; web, Git ve elektronik eğitimlerinin burada karşılığı yoktur. */
const KARS_DILLERI = DILLER.filter(([id]) =>
  KARSILASTIRMALAR.some((k) => id in k.diller),
);
const HAZIR: [ad: string, diller: KarsilastirmaDili[]][] = [
  ["C, C++, Python, JavaScript", ["c", "cpp", "python", "javascript"]],
  ["C, C++", ["c", "cpp"]],
  ["Python, SQL", ["python", "tsql"]],
  ["Assembly, C", ["asm8086", "c"]],
];

/** Aynı işin iki ile altı dilde nasıl yapıldığını yan yana gösterir (0.8.10B). */
export default function Karsilastirma(props: {
  durum: KarsilastirmaDurumu;
  setDurum: (d: KarsilastirmaDurumu) => void;
  onDers: (m: LessonMeta) => void;
}) {
  const { durum, setDurum } = props;
  const k =
    KARSILASTIRMALAR.find((x) => x.id === durum.id) ?? KARSILASTIRMALAR[0];
  if (!k) return null;
  const secili = (d: string) => durum.diller.some((x) => x === d);
  return (
    <div className="pb-lesson-page pb-genis">
      <h1>{cev("Diller arası karşılaştırma")}</h1>
      <p className="pb-lesson-summary">
        {cev(
          "Bir dilde bildiğin işin diğerlerinde nasıl yapıldığını gör. En az iki dil seçili kalır.",
        )}
      </p>
      <div className="pb-filtreler">
        <Secim
          ad={cev("Konu")}
          deger={k.id}
          secenekler={KARSILASTIRMALAR.map((x) => [x.id, x.baslik])}
          degistir={(id) => setDurum({ ...durum, id })}
        />
        <fieldset className="pb-dil-secimi">
          <legend>{cev("Diller")}</legend>
          {KARS_DILLERI.map(([id, ad]) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={secili(id)}
                disabled={secili(id) && durum.diller.length <= 2}
                onChange={() =>
                  setDurum({
                    ...durum,
                    diller: secili(id)
                      ? durum.diller.filter((x) => x !== id)
                      : [...durum.diller, id as KarsilastirmaDili],
                  })
                }
              />
              {ad}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="pb-actions">
        {HAZIR.map(([ad, diller]) => (
          <button
            key={ad}
            type="button"
            className="pb-button"
            aria-pressed={
              diller.length === durum.diller.length && diller.every(secili)
            }
            onClick={() => setDurum({ ...durum, diller })}
          >
            {ad}
          </button>
        ))}
      </div>
      <h2>{k.baslik}</h2>
      <p>{k.amac}</p>
      <div className="pb-kars">
        {KARS_DILLERI.filter(([id]) => secili(id)).map(([id, ad]) => {
          const y = k.diller[id as KarsilastirmaDili];
          if (!y)
            return (
              <section key={id} aria-label={ad} className="pb-kars-dil">
                <h3>{ad}</h3>
                <p>
                  {cev("Bu konu için")} {ad} {cev("örneği henüz yok.")}
                </p>
              </section>
            );
          const ders = CATALOG.find((l) => l.id === y.ders);
          return (
            <section key={id} aria-label={ad} className="pb-kars-dil">
              <h3>{ad}</h3>
              <p>{y.aciklama}</p>
              {y.kod && <RenkliKod kod={y.kod.join("\n")} dil={soruDili(id)} />}
              {y.sonuc && (
                <p className="pb-kars-sonuc">
                  {cev("Sonuç:")} <strong>{y.sonuc}</strong>
                </p>
              )}
              {ders && (
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => props.onDers(ders)}
                >
                  {cev("Ders: {0}", ders.title)}
                </button>
              )}
            </section>
          );
        })}
      </div>
      <h3>{cev("Asıl fark")}</h3>
      <p>{k.fark}</p>
      <h3>{cev("Sık yapılan yanlış benzetme")}</h3>
      <p>{k.yanilgi}</p>
      {secili("tsql") && k.diller.tsql.kod && (
        <p className="pb-demo-note">
          {cev(
            "T-SQL sonuçları Microsoft belgelerine göre hazırlandı; gerçek SQL Server’da henüz denenmedi.",
          )}
        </p>
      )}
    </div>
  );
}
