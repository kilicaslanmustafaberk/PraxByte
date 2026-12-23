import { useMemo, useState } from "react";
import { useGecmisState } from "../app/gecmis";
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
  new Date(iso).toLocaleString("tr-TR", {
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
          <strong>Son yanlışının nedeni:</strong> {s.h.reason}
        </p>
      )}
      <p className="pb-demo-note">
        “Soruyu değiştir” aynı konuyu farklı değerlerle sorar; “Çözümü göster”
        doğru cevabı açıklar.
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
        <h1>Yanlış sorularım</h1>
        <section className="pb-card" aria-labelledby="pb-yanlis-bos">
          <h2 id="pb-yanlis-bos">Burada bekleyen soru yok</h2>
          <p>
            Derslerde ya da pratikte yanlış yanıtladığın sorular aynı değerlerle
            burada birikir. İstediğin zaman yeniden çözebilirsin.
          </p>
          {props.onPratik && (
            <button
              type="button"
              className="pb-button pb-button-primary"
              onClick={props.onPratik}
            >
              Karışık pratik yap
            </button>
          )}
        </section>
      </div>
    );

  const ogeler = suzulen.slice(0, adet);
  const listede = acik && ogeler.some((s) => anahtar(s.h) === anahtar(acik.h));
  return (
    <div className="pb-lesson-page">
      <h1>Yanlış sorularım</h1>
      <p className="pb-lesson-summary">
        Yanlış yanıtladığın her soru, aynı değerlerle yeniden çözebilmen için
        burada durur. Doğru çözünce “düzeltilen” olur; geçmişi silinmez.
      </p>
      <dl className="pb-sayilar">
        <div>
          <dt>İlk denemede doğru</dt>
          <dd>{sayilar.ilk}</dd>
        </div>
        <div>
          <dt>Tekrar sonunda doğru</dt>
          <dd>{sayilar.tekrar}</dd>
        </div>
        {sayilar.cozumle > 0 && (
          <div>
            <dt>Çözüme bakarak doğru</dt>
            <dd>{sayilar.cozumle}</dd>
          </div>
        )}
        <div>
          <dt>Hâlâ yanlış</dt>
          <dd>{sayilar.yanlis}</dd>
        </div>
      </dl>
      <div className="pb-filtreler">
        <Secim
          ad="Göster"
          deger={goster}
          secenekler={[
            ["yanlis", "Henüz düzeltilmemiş"],
            ["duzeltilen", "Sonradan düzeltilen"],
            ["tumu", "Tümü"],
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
          ad="Zorluk"
          deger={zorluk}
          secenekler={[
            ["", "Tümü"],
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
          ? `${suzulen.length} soru`
          : satirlar.length
            ? "Bu seçime uyan soru yok."
            : "Yanlış yanıtladığın soru yok. Derslerde ya da pratikte yanlış yanıtladıkların burada görünür."}
      </p>
      {acik && !listede && (
        <section
          className="pb-yanlis-acik"
          aria-label={`Açık soru: ${acik.soru.baslik}`}
        >
          <p className="pb-demo-note">
            {`${acik.m.title} · Bu soru artık seçili listede değil.`}{" "}
            <button
              type="button"
              className="pb-button"
              onClick={() => setAcik(null)}
            >
              Kapat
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
                        ? "Çözüme bakılarak düzeltildi"
                        : "Düzeltildi"
                      : "Henüz düzeltilmedi"}
                  </span>
                  {!s.guncel && (
                    <span className="pb-badge">Soru güncellendi</span>
                  )}
                  <span className="pb-lesson-summary">
                    {`${s.h.wrongCount} yanlış · ${s.h.attempts} deneme · ${tarih(s.h.lastAt)}`}
                  </span>
                </span>
                <span className="pb-ex-actions">
                  <button
                    type="button"
                    className="pb-button pb-button-primary"
                    aria-expanded={buAcik}
                    aria-label={`${buAcik ? "Kapat" : "Tekrar çöz"}: ${s.m.title}, ${s.soru.baslik}`}
                    onClick={() => setAcik(buAcik ? null : s)}
                  >
                    {buAcik ? "Kapat" : "Tekrar çöz"}
                  </button>
                  <button
                    type="button"
                    className="pb-button"
                    aria-label={`Derse git: ${s.m.title}`}
                    onClick={() => props.onDers(s.m)}
                  >
                    Derse git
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
          Daha fazla göster
        </button>
      )}
      {kaldirilan > 0 && (
        <p className="pb-demo-note">
          {`${kaldirilan} eski kayıt, artık eğitimlerde bulunmayan sorulara ait; kayıtlar korunuyor ama gösterilemiyor.`}
        </p>
      )}
    </div>
  );
}
