import { useMemo, useState } from "react";
import { useGecmisState } from "../app/gecmis";
import { cev, yerel } from "../dil";
import { CATALOG, type LessonMeta } from "./catalog";
import { type Dizin, type DizinSorusu, ZORLUKLAR, type Zorluk } from "./dizin";
import { guncelSoru, type SoruGecmisi, soruSayilari } from "./durum";
import { DilSecimi, KonuSecimi, Secim } from "./Filtreler";
import type { Ogrenme } from "./ogrenme";
import SoruKarti from "./SoruKarti";

const SAYFA = 30;
type Goster = "yanlis" | "duzeltilen" | "tumu";

interface Satir {
  h: SoruGecmisi;
  m: LessonMeta;
  soru: DizinSorusu;
  guncel: boolean;
}

const anahtar = (h: SoruGecmisi) =>
  `${h.lessonId}|${h.exerciseId}|${h.seed}|${h.generator}`;

export const tarih = (iso: string) =>
  new Date(iso).toLocaleString(yerel(), {
    dateStyle: "short",
    timeStyle: "short",
  });

/** Yanlış yapılan sorular (0.8.7A). Düzeltilen soru listeden silinmez, "düzeltilen" olur. */
export default function Yanlislar(props: {
  dizin: Dizin;
  ogrenme: Ogrenme;
  /** Açılışta seçili dil; boşsa bütün diller. */
  dil: string;
  onDers: (m: LessonMeta) => void;
  /** Hiç yanlış yokken önerilen çalışma. */
  onPratik?: () => void;
}) {
  const { dizin, ogrenme } = props;
  const [dil, setDil] = useGecmisState("yanlis-dil", props.dil);
  const [modul, setModul] = useGecmisState("yanlis-modul", "");
  const [zorluk, setZorluk] = useGecmisState<Zorluk | "">("yanlis-zorluk", "");
  const [goster, setGoster] = useGecmisState<Goster>("yanlis-goster", "yanlis");
  const [adet, setAdet] = useGecmisState("yanlis-adet", SAYFA);
  // Açık kart, çözülünce listeden düşse de ekranda kalır; öğrenci sonucu okuyabilir.
  const [acik, setAcik] = useState<Satir | null>(null);
  const gecmis = ogrenme.durum?.history ?? [];

  const { satirlar, kaldirilan } = useMemo(() => {
    const satirlar: Satir[] = [];
    let kaldirilan = 0;
    for (const h of gecmis) {
      if (h.wrongCount === 0) continue;
      const m = CATALOG.find((l) => l.id === h.lessonId);
      const soru = dizin.dersler[h.lessonId]?.sorular.find(
        (s) => s.id === h.exerciseId,
      );
      if (m && soru)
        satirlar.push({ h, m, soru, guncel: guncelSoru(h, dizin) });
      else kaldirilan++;
    }
    return { satirlar, kaldirilan };
  }, [gecmis, dizin]);

  const suzulen = satirlar.filter(
    ({ h, m, soru }) =>
      (!dil || m.course.id === dil) &&
      (!modul || m.module.code === modul) &&
      (!zorluk || soru.zorluk === zorluk) &&
      (goster === "tumu" || h.lastOk === (goster === "duzeltilen")),
  );
  const sayilar = soruSayilari(
    gecmis,
    dizin,
    CATALOG.filter(
      (l) =>
        (!dil || l.course.id === dil) && (!modul || l.module.code === modul),
    ).map((l) => l.id),
  );
  const sifirla = () => setAdet(SAYFA);

  const kart = (s: Satir) => (
    <div className="pb-yanlis-kart">
      {s.h.reason && (
        <p className="pb-demo-note">
          <strong>{cev("Son yanlışının nedeni:")}</strong> {s.h.reason}
        </p>
      )}
      <p className="pb-demo-note">
        {cev(
          "“Soruyu değiştir” aynı konuyu farklı değerlerle sorar; “Çözümü göster” doğru cevabı açıklar.",
        )}
      </p>
      <SoruKarti
        key={anahtar(s.h)}
        soru={{
          ders: s.h.lessonId,
          soru: s.h.exerciseId,
          surum: s.h.generator,
          seed: s.h.seed,
        }}
        ozet={s.h.digest}
        tekrar={!s.h.lastOk}
        onAttempt={(q, y) =>
          ogrenme.deneme({
            lessonId: q.ders,
            exerciseId: q.soru,
            generator: q.surum,
            ...y,
          })
        }
      />
    </div>
  );

  if (!satirlar.length && !kaldirilan)
    return (
      <div className="pb-lesson-page">
        <h1>{cev("Yanlış sorularım")}</h1>
        <section className="pb-card" aria-labelledby="pb-yanlis-bos">
          <h2 id="pb-yanlis-bos">{cev("Burada bekleyen soru yok")}</h2>
          <p>
            {cev(
              "Derslerde ya da pratikte yanlış yanıtladığın sorular aynı değerlerle burada birikir. İstediğin zaman yeniden çözebilirsin.",
            )}
          </p>
          {props.onPratik && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={props.onPratik}
            >
              {cev("Karışık pratik yap")}
            </button>
          )}
        </section>
      </div>
    );

  const ogeler = suzulen.slice(0, adet);
  const listede = acik && ogeler.some((s) => anahtar(s.h) === anahtar(acik.h));
  return (
    <div className="pb-lesson-page">
      <h1>{cev("Yanlış sorularım")}</h1>
      <p className="pb-lesson-summary">
        {cev(
          "Yanlış yanıtladığın her soru, aynı değerlerle yeniden çözebilmen için burada durur. Doğru çözünce “düzeltilen” olur; geçmişi silinmez.",
        )}
      </p>
      <dl className="pb-sayilar">
        <div>
          <dt>{cev("İlk denemede doğru")}</dt>
          <dd>{sayilar.ilk}</dd>
        </div>
        <div>
          <dt>{cev("Tekrar sonunda doğru")}</dt>
          <dd>{sayilar.tekrar}</dd>
        </div>
        {sayilar.cozumle > 0 && (
          <div>
            <dt>{cev("Çözüme bakarak doğru")}</dt>
            <dd>{sayilar.cozumle}</dd>
          </div>
        )}
        <div>
          <dt>{cev("Hâlâ yanlış")}</dt>
          <dd>{sayilar.yanlis}</dd>
        </div>
      </dl>
      <div className="pb-filtreler">
        <Secim
          ad={cev("Göster")}
          deger={goster}
          secenekler={[
            ["yanlis", cev("Henüz düzeltilmemiş")],
            ["duzeltilen", cev("Sonradan düzeltilen")],
            ["tumu", cev("Tümü")],
          ]}
          degistir={(v) => {
            setGoster(v as Goster);
            sifirla();
          }}
        />
        <DilSecimi
          deger={dil}
          degistir={(v) => {
            setDil(v);
            setModul("");
            sifirla();
          }}
        />
        <KonuSecimi
          dil={dil}
          deger={modul}
          degistir={(v) => {
            setModul(v);
            sifirla();
          }}
        />
        <Secim
          ad={cev("Zorluk")}
          deger={zorluk}
          secenekler={[
            ["", cev("Tümü")],
            ...ZORLUKLAR.map((z): [string, string] => [z, z]),
          ]}
          degistir={(v) => {
            setZorluk(v as Zorluk | "");
            sifirla();
          }}
        />
      </div>
      <p className="pb-lesson-summary" role="status">
        {suzulen.length
          ? cev("{0} soru", suzulen.length)
          : satirlar.length
            ? cev("Bu seçime uyan soru yok.")
            : cev(
                "Yanlış yanıtladığın soru yok. Derslerde ya da pratikte yanlış yanıtladıkların burada görünür.",
              )}
      </p>
      {acik && !listede && (
        <section
          className="pb-yanlis-acik"
          aria-label={cev("Açık soru: {0}", acik.soru.baslik)}
        >
          <p className="pb-demo-note">
            {cev("{0} · Bu soru artık seçili listede değil.", acik.m.title)}{" "}
            <button
              type="button"
              className="pb-button"
              onClick={() => setAcik(null)}
            >
              {cev("Kapat")}
            </button>
          </p>
          {kart(acik)}
        </section>
      )}
      <ul className="pb-lesson-list">
        {ogeler.map((s) => {
          const buAcik = !!acik && anahtar(acik.h) === anahtar(s.h);
          return (
            <li key={anahtar(s.h)}>
              <div className="pb-yanlis">
                <span className="pb-lesson-num">
                  {`${s.m.course.title} · ${s.m.module.title} · ${s.soru.zorluk}`}
                </span>
                <strong>{`${s.m.title}: ${s.soru.baslik}`}</strong>
                <span className="pb-lesson-badges">
                  <span
                    className={
                      s.h.lastOk ? "pb-badge pb-badge-done" : "pb-badge"
                    }
                  >
                    {s.h.lastOk
                      ? s.h.helped
                        ? cev("Çözüme bakılarak düzeltildi")
                        : cev("Düzeltildi")
                      : cev("Henüz düzeltilmedi")}
                  </span>
                  {!s.guncel && (
                    <span className="pb-badge">{cev("Soru güncellendi")}</span>
                  )}
                  <span className="pb-lesson-summary">
                    {cev(
                      "{0} yanlış · {1} deneme · {2}",
                      s.h.wrongCount,
                      s.h.attempts,
                      tarih(s.h.lastAt),
                    )}
                  </span>
                </span>
                <span className="pb-ex-actions">
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    aria-expanded={buAcik}
                    aria-label={`${buAcik ? cev("Kapat") : cev("Tekrar çöz")}: ${s.m.title}, ${s.soru.baslik}`}
                    onClick={() => setAcik(buAcik ? null : s)}
                  >
                    {buAcik ? cev("Kapat") : cev("Tekrar çöz")}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    aria-label={cev("Derse git: {0}", s.m.title)}
                    onClick={() => props.onDers(s.m)}
                  >
                    {cev("Derse git")}
                  </button>
                </span>
              </div>
              {buAcik && acik && kart(acik)}
            </li>
          );
        })}
      </ul>
      {suzulen.length > adet && (
        <button
          type="button"
          className="pb-button"
          onClick={() => setAdet(adet + SAYFA)}
        >
          {cev("Daha fazla göster")}
        </button>
      )}
      {kaldirilan > 0 && (
        <p className="pb-demo-note">
          {cev(
            "{0} eski kayıt, artık eğitimlerde bulunmayan sorulara ait; kayıtlar korunuyor ama gösterilemiyor.",
            kaldirilan,
          )}
        </p>
      )}
    </div>
  );
}
