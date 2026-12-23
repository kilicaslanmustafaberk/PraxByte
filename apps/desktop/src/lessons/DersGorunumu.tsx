import { lazy, type ReactNode, Suspense, useMemo, useState } from "react";
import { ornekAdi } from "../cpplab/bicim.ts";
import { DERS_ORNEKLERI } from "../cpplab/dersBagi.ts";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import type { SoruGecmisi } from "./durum";
import { Code, ExerciseCard, formatValue, type YanitKaydi } from "./Exercises";
import { ETKILESIMLI } from "./etkilesim/dersler";
import { dersKarsilastirmalari } from "./karsilastirmalar";
import type { KodDili } from "./kodRengi";
import type { Ornek } from "./ornekler";
import { soruOzeti } from "./soru";
import { BetikOzeti, SorguVeSonuc, SqlBolumu } from "./tsql/Gorunum";
import type { LessonContent } from "./types";
import { demoSteps, keyLabel } from "./types";
import { UYGULAMALAR } from "./useKonum";

// Yalnız etkileşimli anlatımı olan derslerde yüklenir.
const Etkilesim = lazy(() => import("./etkilesim/Etkilesim"));

function SectionView({
  s,
  level = 2,
  dil,
  onIzle,
}: {
  s: LessonContent["intro"][number];
  level?: 2 | 3;
  dil?: KodDili;
  /** Bu bölümün kodunu çalışma panelinde gösterir; panel kapalıysa yok. */
  onIzle?: () => void;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section
      className="pb-lesson-section"
      data-bolum={level === 2 ? s.heading : undefined}
    >
      <H>{s.heading}</H>
      {s.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {s.code && <Code lines={s.code} dil={dil} />}
      {s.input && (
        <div className="pb-io-block">
          <span>Klavyeden girilenler</span>
          <pre className="pb-io">{s.input.join("\n")}</pre>
        </div>
      )}
      {s.output && (
        <div className="pb-io-block">
          <span>Ekran çıktısı</span>
          <pre className="pb-io">{s.output.join("\n")}</pre>
        </div>
      )}
      {onIzle && (
        <button type="button" className="pb-metin-dugme" onClick={onIzle}>
          {s.izleme
            ? "Bu örneği yanda adım adım izle"
            : "Bu örneği yandaki panelde göster"}
        </button>
      )}
      {s.compileError && (
        <p className="pb-demo-note">
          Bu kod bilerek hatalıdır; derleyici bu programı derlemez.
        </p>
      )}
      {s.table && (
        <table className="pb-lesson-table">
          <thead>
            <tr>
              {s.table.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {s.table.rows.map((row) => (
              <tr key={row.join("|")}>
                {row.map((c, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {s.sql && <SqlBolumu sql={s.sql} />}
    </section>
  );
}

/** Her alıştırmanın en son yanlış kalan ve içeriği değişmemiş örneği. */
function bekleyenSorular(l: LessonContent, gecmis: SoruGecmisi[]) {
  return l.exercises.flatMap((g) => {
    const h = gecmis.find(
      (x) =>
        x.lessonId === l.id &&
        x.exerciseId === g.id &&
        x.generator === g.version &&
        !x.lastOk &&
        (!x.digest || soruOzeti(g.make(x.seed)) === x.digest),
    );
    return h ? [h] : [];
  });
}

/**
 * Yandaki panelde izlenen örneğin anlatım içindeki karşılığı: aynı kod ve beklenen sonuç. Örnek zaten
 * bir anlatım bölümüyse yinelenmez.
 */
function IzlenenOrnek({ o }: { o: Ornek }) {
  const demo = o.demo && demoSteps(o.demo).steps.at(-1);
  return (
    <section className="pb-lesson-section" aria-labelledby="pb-izlenen">
      <h2 id="pb-izlenen">{`İzlenen örnek: ${o.ad}`}</h2>
      <p>Bu örneğin her adımını yandaki “Adım adım izle” panelinde görürsün.</p>
      {o.iz && (
        <>
          <Code lines={o.iz.code} dil="cpp" />
          {o.iz.input && (
            <div className="pb-io-block">
              <span>Klavyeden girilenler</span>
              <pre className="pb-io">{o.iz.input.join("\n")}</pre>
            </div>
          )}
          <div className="pb-io-block">
            <span>Beklenen çıktı</span>
            <pre className="pb-io">{o.iz.steps.at(-1)?.out.join("\n")}</pre>
          </div>
        </>
      )}
      {o.demo && demo && (
        <>
          <Code lines={o.demo.code} dil="asm" />
          <div className="pb-io-block">
            <span>Beklenen sonuç</span>
            <pre className="pb-io">
              {o.demo.show
                .map(
                  (k, n) =>
                    `${keyLabel(k)} = ${formatValue(k, demo.values[n] ?? null, o.demo?.format)}`,
                )
                .join("\n")}
            </pre>
          </div>
        </>
      )}
      {o.sorgu && <SorguVeSonuc sorgu={o.sorgu} />}
      {o.betik && <BetikOzeti betik={o.betik} />}
    </section>
  );
}

export function LessonView(props: {
  meta: LessonMeta;
  lesson: LessonContent;
  /** Profildeki soru geçmişi; okunana kadar null. */
  gecmis: SoruGecmisi[] | null;
  onAttempt: (exerciseId: string, generator: number, y: YanitKaydi) => void;
  /** Son ziyarette kalınan bölüm. */
  kalinan: string | null;
  onBolum: (bolum: string) => void;
  /** Profilsiz kullanımda null: yer imi saklanamaz. */
  yerImi: boolean | null;
  onYerImi: (acik: boolean) => void;
  /** Açılışta gösterilen örnek. */
  ornek: Ornek | undefined;
  /** Çalışma paneli kapalıyken yazının içinde duran izleme ve not; panel açıksa null. */
  yazida: { izleme: ReactNode; izlemeAcik: boolean; not: ReactNode } | null;
  /** Çalışma panelinde bir anlatım örneğini açar; panel kapalıysa yok. */
  onIzle?: (bolum: string) => void;
  /** Odak modunda ders sonu düğmeleri yazının sonundadır. */
  altCubuk?: ReactNode;
  /** C++ laboratuvarında hazır örneği açar (profil açıkken). */
  onOpenCpp?: (ornek: string) => void;
  /** Dersin konusunu diğer dillerle karşılaştırır. */
  onKarsilastir?: (id: string) => void;
}) {
  const { lesson: l, meta: m, ornek } = props;
  const etkilesim = ETKILESIMLI[m.id];
  const cppOrnekleri = DERS_ORNEKLERI[m.id] ?? [];
  // C++ derslerinde sıra: anlatım, izleme, teknik ayrıntı, gerçek kullanım, uygulama, hatalar.
  const cpp = m.course.id === "cpp";
  const tsql = m.course.id === "tsql";
  const dil = cpp ? "cpp" : m.course.id === "asm8086" ? "asm" : undefined;
  const hatalar = l.mistakes.length > 0 && (
    <details className="pb-lesson-details">
      <summary>Sık yapılan hatalar</summary>
      {l.mistakes.map((x) => (
        <section key={x.mistake} className="pb-lesson-mistake">
          <h3>{x.mistake}</h3>
          <p>{`Neden olur? ${x.why}`}</p>
          <p>{`Nasıl düzeltilir? ${x.fix}`}</p>
        </section>
      ))}
    </details>
  );
  const ayrintilar = l.details.length > 0 && (
    <details className="pb-lesson-details">
      <summary>Ayrıntılar</summary>
      {l.details.map((s) => (
        <SectionView key={s.heading} s={s} level={3} dil={dil} />
      ))}
    </details>
  );
  const bolumler = [...l.intro.map((s) => s.heading), UYGULAMALAR];
  const kalinan = bolumler.indexOf(props.kalinan ?? "") > 0;
  // Kartlar açılıştaki geçmişe göre kurulur; soru çözülürken yeniden kurulmaz.
  const [ilkGecmis, setIlkGecmis] = useState(props.gecmis);
  if (!ilkGecmis && props.gecmis) setIlkGecmis(props.gecmis);
  const pending = useMemo(
    () => bekleyenSorular(l, ilkGecmis ?? []),
    [l, ilkGecmis],
  );
  return (
    <article
      className="pb-lesson-page"
      data-etkilesimli={etkilesim ? "" : undefined}
      aria-labelledby="pb-lesson-title"
    >
      <p className="pb-ust-not">{`${m.module.title} · ${m.level} seviye`}</p>
      <div className="pb-ders-bas">
        <h1 id="pb-lesson-title">{m.title}</h1>
        {props.yerImi !== null && (
          <button
            type="button"
            className="pb-button pb-yerimi"
            aria-pressed={props.yerImi}
            onClick={() => props.onYerImi(!props.yerImi)}
          >
            <Icon name="bookmark" size={16} />
            Yer imi
          </button>
        )}
      </div>
      <p className="pb-ders-ozet">{m.summary}</p>
      {kalinan && props.kalinan && (
        <p className="pb-kalinan">
          <span>{`Son kaldığın bölüm: ${props.kalinan}`}</span>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.kalinan && props.onBolum(props.kalinan)}
          >
            Bölüme git
          </button>
        </p>
      )}
      {props.yazida?.not}
      <section className="pb-lesson-why" aria-label="Neden ve nerede">
        <p>{`Neden öğreniyoruz? ${l.why}`}</p>
        <p>{`Nerede kullanılır? ${l.use}`}</p>
      </section>
      {etkilesim && (
        <Suspense fallback={null}>
          <Etkilesim
            konu={etkilesim.konu}
            baslangic={etkilesim.baslangic}
            dil={cpp ? "cpp" : tsql ? "tsql" : "asm"}
          />
        </Suspense>
      )}
      {l.intro.map((s) => (
        <SectionView
          key={s.heading}
          s={s}
          dil={dil}
          onIzle={
            s.code && !s.compileError && props.onIzle
              ? () => props.onIzle?.(s.heading)
              : undefined
          }
        />
      ))}
      {props.yazida ? (
        etkilesim && ornek && props.yazida.izleme ? (
          <details
            className="pb-lesson-details pb-diger-izleme"
            open={props.yazida.izlemeAcik}
          >
            <summary>{`Başka bir örneği adım adım izle: ${ornek.ad}`}</summary>
            {props.yazida.izleme}
          </details>
        ) : (
          props.yazida.izleme
        )
      ) : (
        ornek && !ornek.bolum && <IzlenenOrnek o={ornek} />
      )}
      {l.terms.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Terimler</summary>
          <dl className="pb-lesson-terms">
            {l.terms.map((t) => (
              <div key={t.tr}>
                <dt>{`${t.tr} (${t.en})`}</dt>
                <dd>{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {cpp || tsql ? ayrintilar : hatalar}
      {l.realWorld.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Gerçek hayatta</summary>
          {l.realWorld.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      )}
      {!cpp && !tsql && ayrintilar}
      {cppOrnekleri.length > 0 && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-cpp-bag">
          <h2 id="pb-cpp-bag">C++ laboratuvarında incele</h2>
          <p className="pb-demo-note">
            Bu konuyu işleyen hazır örneği gerçek derleyiciyle derleyip
            çalıştırabilirsin. Örnek salt okunur açılır; değiştirmek için
            laboratuvarda “Kopyala ve düzenle” ile kendi dosyana al. Derse
            dönünce kaldığın yer korunur.
          </p>
          {props.onOpenCpp ? (
            <div className="pb-cpp-bag-liste">
              {cppOrnekleri.map((o) => (
                <button
                  key={o}
                  type="button"
                  className="pb-button"
                  data-cpp-ornek={o}
                  onClick={() => props.onOpenCpp?.(o)}
                >
                  {`Laboratuvarda aç: ${ornekAdi(o)}`}
                </button>
              ))}
            </div>
          ) : (
            <p className="pb-demo-note">
              Laboratuvar için bir profille giriş yapmalısın.
            </p>
          )}
        </section>
      )}
      <h2 data-bolum={UYGULAMALAR}>{UYGULAMALAR}</h2>
      {m.course.id === "cpp" && (
        <p className="pb-demo-note">
          Bu derslerin uygulamalarında kod çalıştırılmaz. Çıktı ve değer
          soruları yazarın hazırladığı ve derleyiciyle sınanmış cevaplarla,
          eksik kod soruları bilinen doğru yazımlarla karşılaştırılır. C++
          laboratuvarında şimdilik yalnız hazır örnekler çalışır; kendi yazdığın
          programların çalıştırılması güvenlik doğrulamasından sonra açılacak.
        </p>
      )}
      {tsql && (
        <p className="pb-demo-note">
          Bu derslerde sorgu çalıştırılmaz. Tablolar ve sonuçlar ders için
          hazırlandı, kurallar Microsoft belgeleriyle karşılaştırıldı; gerçek
          SQL Server’da henüz denenmedi. Kendi sorgunu çalıştıracağın
          laboratuvar daha sonra eklenecek.
        </p>
      )}
      {pending.length > 0 && (
        <p className="pb-ex-review" role="note">
          {`Tekrar bekleyen örnek: ${pending.length}. Yanlış yanıtladığın örnekler aşağıda yeniden açıldı.`}
        </p>
      )}
      {!ilkGecmis ? (
        <p className="pb-lesson-summary pb-bekle" role="status">
          Uygulamalar hazırlanıyor…
        </p>
      ) : (
        l.exercises.map((g) => {
          const saved = pending.find((r) => r.exerciseId === g.id);
          return (
            <ExerciseCard
              key={g.id}
              gen={g}
              initialSeed={saved?.seed ?? 0}
              fromReview={!!saved}
              onAttempt={(y) => props.onAttempt(g.id, g.version, y)}
            />
          );
        })
      )}
      {(cpp || tsql) && hatalar}
      {l.labLater && l.labLater.length > 0 && (
        <details className="pb-lesson-details">
          <summary>Laboratuvar için bekleyen uygulamalar</summary>
          <p className="pb-lesson-summary">
            Bunlar gerçek derleyici ve çalıştırma ortamı gerektirir. C++
            laboratuvarı eklendiğinde burada açılacak; şimdilik kâğıt üzerinde
            planlayabilirsin.
          </p>
          <ul>
            {l.labLater.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </details>
      )}
      {props.onKarsilastir && dersKarsilastirmalari(m.id).length > 0 && (
        <section aria-labelledby="pb-diger-diller">
          <h2 id="pb-diger-diller">Diğer dillerde nasıl?</h2>
          <div className="pb-actions">
            {dersKarsilastirmalari(m.id).map((k) => (
              <button
                key={k.id}
                type="button"
                className="pb-button"
                onClick={() => props.onKarsilastir?.(k.id)}
              >
                {k.baslik}
              </button>
            ))}
          </div>
        </section>
      )}
      <details className="pb-lesson-sources">
        <summary>Kaynaklar</summary>
        <ul>
          {l.sources.map((s) => (
            <li key={`${s.url} ${s.where}`}>
              <strong>{s.title}</strong>. {s.where}
              <br />
              <span className="pb-lesson-url">{s.url}</span>
            </li>
          ))}
        </ul>
        <p className="pb-lesson-summary">
          Açıklamalar bu belgelere dayanarak özgün Türkçe yazıldı. Bağlantılar
          çevrimdışı kullanımda açılmaz; yalnız bilgi içindir.
        </p>
      </details>
      {props.altCubuk}
    </article>
  );
}
