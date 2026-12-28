import { useMemo } from "react";
import { useGecmisState } from "../app/gecmis";
import { cev } from "../dil";
import type { ProjectSummary } from "../projects/api";
import { PROJECTS } from "../projects/catalog";
import { CATALOG, type LessonMeta } from "./catalog";
import { DersRozetleri } from "./DersRozetleri";
import { DonemKarti } from "./DonemKarti";
import type { Dizin } from "./dizin";
import {
  DERS_DURUMLARI,
  type DersOzeti,
  type OgrenmeDurumu,
  soruSayilari,
  yuzde,
} from "./durum";
import { DILLER, konular } from "./Filtreler";
import { HedefKarti } from "./HedefKarti";

const yuzdeMetni = (pay: number, payda: number) => {
  const y = yuzde(pay, payda);
  return y === null ? "–" : `%${y}`;
};

/** Dil ve konu bazında ilerleme (0.8.7C). Her yüzdenin ölçütü ekranda yazar. */
export default function Ilerleme(props: {
  profil: string;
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
      const d = ozetler.get(l.id)?.durum ?? cev("Başlanmadı");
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
      <h1>{cev("İlerleme")}</h1>
      <HedefKarti key={props.profil} profil={props.profil} durum={durum} />
      <DonemKarti
        key={`d-${props.profil}`}
        profil={props.profil}
        durum={durum}
        projeler={props.projeler}
        onDers={(id) => {
          const l = CATALOG.find((x) => x.id === id);
          if (l) props.onDers(l);
        }}
      />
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
            <span>
              {cev(
                "{0} / {1} ders tamamlandı ({2})",
                d.tamam,
                d.toplam,
                yuzdeMetni(d.tamam, d.toplam),
              )}
            </span>
            <progress
              max={d.toplam}
              value={d.tamam}
              aria-label={cev("{0} tamamlanan ders", d.ad)}
            />
          </button>
        ))}
      </div>
      {secili && !basladi && (
        <section className="pb-card" aria-labelledby="pb-ilerleme-bos">
          <h2 id="pb-ilerleme-bos">
            {cev("{0} eğitimine henüz başlamadın", secili.ad)}
          </h2>
          <p>
            {cev(
              "İlk dersi açınca okuduğun dersler, çözdüğün sorular ve tekrar etmen gereken konular burada görünür.",
            )}
          </p>
          {ilk && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={() => props.onDers(ilk)}
            >
              {cev("İlk derse başla")}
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
              ? cev(
                  "{0} farklı soru yanıtladın: {1} ilk denemede doğru, {2} tekrar sonunda doğru, {3} çözüme bakarak doğru, {4} hâlâ yanlış.",
                  secili.soru.cozulen,
                  secili.soru.ilk,
                  secili.soru.tekrar,
                  secili.soru.cozumle,
                  secili.soru.yanlis,
                )
              : cev("Bu dilde henüz soru yanıtlamadın.")}
          </p>
        </>
      )}
      {basladi && <h2>{cev("Yarım kalan ve tekrar gereken dersler")}</h2>}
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
        <p className="pb-lesson-summary">
          {cev("Bu dilde yarım kalan ders yok.")}
        </p>
      )}
      {konuSatirlari.length > 0 && <h2>{cev("Konulara göre")}</h2>}
      <div className="pb-tablo-kaydir" hidden={!konuSatirlari.length}>
        <table className="pb-lesson-table">
          <thead>
            <tr>
              <th scope="col">{cev("Konu")}</th>
              <th scope="col">{cev("Tamamlanan ders")}</th>
              <th scope="col">{cev("Yanıtlanan soru")}</th>
              <th scope="col">{cev("İlk denemede doğru")}</th>
              <th scope="col">{cev("Hâlâ yanlış")}</th>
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
          {cev("{0} konuya henüz başlamadın.", baslanmayan)}
        </p>
      )}
      {basladi && projeler.length > 0 && (
        <>
          <h2>{cev("Projeler")}</h2>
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
                      ? cev("Tamamlandı")
                      : s
                        ? cev("Devam ediyor")
                        : cev("Başlanmadı")}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <details className="pb-lesson-details">
        <summary>{cev("Bu sayılar nasıl hesaplanıyor?")}</summary>
        <dl className="pb-lesson-terms">
          <div>
            <dt>{cev("Devam ediyor")}</dt>
            <dd>{cev("Dersi açtın ya da bir sorusunu yanıtladın.")}</dd>
          </div>
          <div>
            <dt>{cev("İçerik incelendi")}</dt>
            <dd>{cev("Dersin bütün anlatım bölümleri ekranına geldi.")}</dd>
          </div>
          <div>
            <dt>{cev("Uygulama yapıldı")}</dt>
            <dd>
              {cev("Dersin her alıştırmasını en az bir kez doğru çözdün.")}
            </dd>
          </div>
          <div>
            <dt>{cev("Tamamlandı")}</dt>
            <dd>
              {cev(
                "Dersin sonundaki “Tamamladım” düğmesine bastın. Uygulama bu işareti senin yerine koymaz; ders yüzdesi yalnız buna bakar.",
              )}
            </dd>
          </div>
          <div>
            <dt>{cev("Tekrar gerekli")}</dt>
            <dd>
              {cev(
                "“Tekrar çalışacağım” dedin ya da derste düzeltmediğin bir yanlış var.",
              )}
            </dd>
          </div>
          <div>
            <dt>{cev("İlk denemede doğru")}</dt>
            <dd>
              {cev(
                "Çözüme bakmadan ilk yanıtta doğru çözdüğün soruların, yanıtladığın farklı sorulara oranı. Aynı alıştırmanın farklı değerleri ayrı soru sayılır.",
              )}
            </dd>
          </div>
        </dl>
      </details>
    </div>
  );
}
