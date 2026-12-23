import { useMemo } from "react";
import { useGecmisState } from "../app/gecmis";
import type { ProjectSummary } from "../projects/api";
import { PROJECTS } from "../projects/catalog";
import { CATALOG, type LessonMeta } from "./catalog";
import { DersRozetleri } from "./DersRozetleri";
import type { Dizin } from "./dizin";
import {
  DERS_DURUMLARI,
  type DersOzeti,
  type OgrenmeDurumu,
  soruSayilari,
  yuzde,
} from "./durum";
import { DILLER, konular } from "./Filtreler";

const yuzdeMetni = (pay: number, payda: number) => {
  const y = yuzde(pay, payda);
  return y === null ? "–" : `%${y}`;
};

/** Dil ve konu bazında ilerleme (0.8.7C). Her yüzdenin ölçütü ekranda yazar. */
export default function Ilerleme(props: {
  dizin: Dizin;
  durum: OgrenmeDurumu;
  ozetler: Map<string, DersOzeti>;
  projeler: Record<string, ProjectSummary>;
  dil: string;
  onDers: (m: LessonMeta) => void;
}) {
  const { dizin, durum, ozetler } = props;
  const [dil, setDil] = useGecmisState("ilerleme-dil", props.dil);
  const ozet = (dersler: LessonMeta[]) => {
    const say = Object.fromEntries(DERS_DURUMLARI.map((d) => [d, 0]));
    for (const l of dersler) {
      const d = ozetler.get(l.id)?.durum ?? "Başlanmadı";
      say[d] = (say[d] ?? 0) + 1;
    }
    return {
      toplam: dersler.length,
      tamam: say.Tamamlandı ?? 0,
      say,
      soru: soruSayilari(
        durum.history,
        dizin,
        dersler.map((l) => l.id),
      ),
    };
  };
  // biome-ignore lint/correctness/useExhaustiveDependencies: ozet yalnız bu girdilere bağlıdır
  const diller = useMemo(
    () =>
      DILLER.map(([id, ad]) => ({
        id,
        ad,
        ...ozet(CATALOG.filter((l) => l.course.id === id)),
      })),
    [durum, dizin, ozetler],
  );
  const dersler = CATALOG.filter((l) => l.course.id === dil);
  const secili = diller.find((d) => d.id === dil);
  const yarim = dersler.filter((l) => {
    const o = ozetler.get(l.id);
    return o && (o.tekrar || !["Başlanmadı", "Tamamlandı"].includes(o.durum));
  });
  const projeler = PROJECTS.filter((p) => p.course.id === dil);
  const basladi =
    secili &&
    ((secili.say.Başlanmadı ?? 0) < secili.toplam || secili.soru.cozulen > 0);
  const konuSatirlari = konular(dil)
    .map(([kod, ad]) => ({
      kod,
      ad,
      ...ozet(dersler.filter((l) => l.module.code === kod)),
    }))
    .filter((k) => (k.say.Başlanmadı ?? 0) < k.toplam || k.soru.cozulen > 0);
  const baslanmayan = konular(dil).length - konuSatirlari.length;
  const ilk = dersler[0];
  return (
    <div className="pb-lesson-page">
      <h1>İlerleme</h1>
      <div className="pb-diller">
        {diller.map((d) => (
          <button
            key={d.id}
            type="button"
            className="pb-dil-karti"
            aria-pressed={d.id === dil}
            onClick={() => setDil(d.id)}
          >
            <strong>{d.ad}</strong>
            <span>{`${d.tamam} / ${d.toplam} ders tamamlandı (${yuzdeMetni(d.tamam, d.toplam)})`}</span>
            <progress
              max={d.toplam}
              value={d.tamam}
              aria-label={`${d.ad} tamamlanan ders`}
            />
          </button>
        ))}
      </div>
      {secili && !basladi && (
        <section className="pb-card" aria-labelledby="pb-ilerleme-bos">
          <h2 id="pb-ilerleme-bos">{`${secili.ad} eğitimine henüz başlamadın`}</h2>
          <p>
            İlk dersi açınca okuduğun dersler, çözdüğün sorular ve tekrar etmen
            gereken konular burada görünür.
          </p>
          {ilk && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => props.onDers(ilk)}
            >
              İlk derse başla
            </button>
          )}
        </section>
      )}
      {secili && basladi && (
        <>
          <h2>{secili.ad}</h2>
          <dl className="pb-sayilar">
            {DERS_DURUMLARI.filter((d) => secili.say[d]).map((d) => (
              <div key={d}>
                <dt>{d}</dt>
                <dd>{secili.say[d]}</dd>
              </div>
            ))}
          </dl>
          <p className="pb-lesson-summary">
            {secili.soru.cozulen
              ? `${secili.soru.cozulen} farklı soru yanıtladın: ${secili.soru.ilk} ilk denemede doğru, ${secili.soru.tekrar} tekrar sonunda doğru, ${secili.soru.cozumle} çözüme bakarak doğru, ${secili.soru.yanlis} hâlâ yanlış.`
              : "Bu dilde henüz soru yanıtlamadın."}
          </p>
        </>
      )}
      {basladi && <h2>Yarım kalan ve tekrar gereken dersler</h2>}
      {!basladi ? null : yarim.length ? (
        <ul className="pb-oneri">
          {yarim.map((l) => (
            <li key={l.id} className="pb-oneri-satir">
              <button
                type="button"
                className="pb-button"
                onClick={() => props.onDers(l)}
              >
                {l.title}
              </button>
              <DersRozetleri o={ozetler.get(l.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="pb-lesson-summary">Bu dilde yarım kalan ders yok.</p>
      )}
      {konuSatirlari.length > 0 && <h2>Konulara göre</h2>}
      <div className="pb-tablo-kaydir" hidden={!konuSatirlari.length}>
        <table className="pb-lesson-table">
          <thead>
            <tr>
              <th scope="col">Konu</th>
              <th scope="col">Tamamlanan ders</th>
              <th scope="col">Yanıtlanan soru</th>
              <th scope="col">İlk denemede doğru</th>
              <th scope="col">Hâlâ yanlış</th>
            </tr>
          </thead>
          <tbody>
            {konuSatirlari.map((k) => {
              return (
                <tr key={k.kod}>
                  <th scope="row">{k.ad}</th>
                  <td>{`${k.tamam} / ${k.toplam}`}</td>
                  <td>{k.soru.cozulen}</td>
                  <td>{yuzdeMetni(k.soru.ilk, k.soru.cozulen)}</td>
                  <td>{k.soru.yanlis}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {basladi && baslanmayan > 0 && (
        <p className="pb-lesson-summary">
          {`${baslanmayan} konuya henüz başlamadın.`}
        </p>
      )}
      {basladi && projeler.length > 0 && (
        <>
          <h2>Projeler</h2>
          <ul className="pb-oneri">
            {projeler.map((p) => {
              const s = props.projeler[p.id]?.status;
              return (
                <li key={p.id} className="pb-oneri-satir">
                  <span>{p.title}</span>
                  <span
                    className={
                      s === "tamam" ? "pb-badge pb-badge-done" : "pb-badge"
                    }
                  >
                    {s === "tamam"
                      ? "Tamamlandı"
                      : s
                        ? "Devam ediyor"
                        : "Başlanmadı"}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <details className="pb-lesson-details">
        <summary>Bu sayılar nasıl hesaplanıyor?</summary>
        <dl className="pb-lesson-terms">
          <div>
            <dt>Devam ediyor</dt>
            <dd>Dersi açtın ya da bir sorusunu yanıtladın.</dd>
          </div>
          <div>
            <dt>İçerik incelendi</dt>
            <dd>Dersin bütün anlatım bölümleri ekranına geldi.</dd>
          </div>
          <div>
            <dt>Uygulama yapıldı</dt>
            <dd>Dersin her alıştırmasını en az bir kez doğru çözdün.</dd>
          </div>
          <div>
            <dt>Tamamlandı</dt>
            <dd>
              Dersin sonundaki “Tamamladım” düğmesine bastın. Uygulama bu
              işareti senin yerine koymaz; ders yüzdesi yalnız buna bakar.
            </dd>
          </div>
          <div>
            <dt>Tekrar gerekli</dt>
            <dd>
              “Tekrar çalışacağım” dedin ya da derste düzeltmediğin bir yanlış
              var.
            </dd>
          </div>
          <div>
            <dt>İlk denemede doğru</dt>
            <dd>
              Çözüme bakmadan ilk yanıtta doğru çözdüğün soruların, yanıtladığın
              farklı sorulara oranı. Aynı alıştırmanın farklı değerleri ayrı
              soru sayılır.
            </dd>
          </div>
        </dl>
      </details>
    </div>
  );
}
