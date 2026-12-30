import {
  lazy,
  type ReactNode,
  Suspense,
  useMemo,
  useRef,
  useState,
} from "react";
import { ornekAdi } from "../cpplab/bicim.ts";
import { DERS_ORNEKLERI } from "../cpplab/dersBagi.ts";
import { alistirmasiCevrili, cev, cevAd, dersCevirisi, metinler } from "../dil";
import { dersiCevir } from "../dil/dersCeviri.ts";
import { adimMetni } from "../gitdepo/depo.ts";
import { ASM_DERS_ORNEKLERI, ASM_ORNEK_ADLARI } from "../lab/dersBagi.ts";
import { SQL_DERS_ORNEKLERI } from "../sqlgorsel/dersBagi.ts";
import { Icon } from "../ui/icons";
import type { LessonMeta } from "./catalog";
import { DersBaglari } from "./DersBaglari";
import { DersCalismalari } from "./DersCalismalari";
import { DersIciArama } from "./DersIciArama";
import type { SoruGecmisi } from "./durum";
import { Code, ExerciseCard, formatValue, type YanitKaydi } from "./Exercises";
import { ETKILESIMLI } from "./etkilesim/dersler";
import { dersKarsilastirmalari } from "./karsilastirmalar";
import { type KodDili, kodDili } from "./kodRengi";
import type { Ornek } from "./ornekler";
import { soruOzeti } from "./soru";
import {
  BetikOzeti,
  SorguMetni,
  SorguVeSonuc,
  SqlBolumu,
} from "./tsql/Gorunum";
import type { LessonContent } from "./types";
import { demoSteps, keyLabel } from "./types";
import { UYGULAMALAR } from "./useKonum";

// Yalnız etkileşimli anlatımı olan derslerde yüklenir.
const Etkilesim = lazy(() => import("./etkilesim/Etkilesim"));
// Yalnız JavaScript derslerinde yüklenir (0.9.5).
const JsOrnek = lazy(() => import("../jslab/JsOrnek"));
const WebOrnek = lazy(() => import("../weblab/WebOrnek"));
const GitOrnek = lazy(() => import("../gitdepo/GitOrnek"));
const PyOrnek = lazy(() => import("./python/PyOrnek"));
const WebGorsel = lazy(() => import("../weblab/WebGorsel"));
const SurecGorseli = lazy(() => import("./SurecGorseli"));
const BellekAnlatimi = lazy(() => import("../bellek/BellekAnlatimi"));
const DersDevresi = lazy(() => import("../devre/DersDevresi"));
const COrnek = lazy(() => import("./c/COrnek"));
const CppOrnek = lazy(() => import("./cpp/CppOrnek"));

/** Geç gelen bölümün işareti: derse dönünce konum, bu işaret kalkana kadar yeniden verilir (app/gecmis.ts). */
const BEKLENIYOR = <span hidden data-yukleniyor />;

function SectionView({
  s,
  level = 2,
  dil,
  sql,
  js,
  onWeb,
  cpp,
  onGit,
  onKod,
  onDers,
  baslik,
  onIzle,
}: {
  s: LessonContent["intro"][number];
  level?: 2 | 3;
  dil?: KodDili;
  sql?: boolean;
  /** JavaScript örneği yerinde çalışır; `ac` laboratuvara taşır. */
  js?: { ad: string; ac?: () => void };
  /** C++ örneği yerinde denenir (0137); `ac` laboratuvarı açar. */
  cpp?: { ac?: (() => void) | undefined };
  /** Web laboratuvarını açar. */
  onWeb?: () => void;
  /** Git laboratuvarını açar. */
  onGit?: () => void;
  /** Python ve C laboratuvarını açar; örnek önceden bırakılır. */
  onKod?: () => void;
  onDers: (id: string) => void;
  /** Dersin adı; laboratuvara taşınan sayfaya verilir. */
  baslik?: string;
  /** Bu bölümün kodunu çalışma panelinde gösterir; panel kapalıysa yok. */
  onIzle?: () => void;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <section
      className="pb-lesson-section"
      data-bolum={level === 2 ? (s.asil ?? s.heading) : undefined}
    >
      <H>{s.heading}</H>
      {s.paragraphs.map((t) => (
        <p key={t}>{t}</p>
      ))}
      {s.web && (
        <Suspense
          fallback={
            <>
              <Code lines={s.web.html.split("\n")} dil="web" />
              {BEKLENIYOR}
            </>
          }
        >
          <WebOrnek
            s={s}
            ad={baslik ? `${baslik}: ${s.heading}` : s.heading}
            onLab={onWeb}
          />
        </Suspense>
      )}
      {s.git && (
        <Suspense
          fallback={
            <>
              <Code lines={s.git.komutlar.map(adimMetni)} dil="git" />
              {BEKLENIYOR}
            </>
          }
        >
          <GitOrnek s={s} onLab={onGit} />
        </Suspense>
      )}
      {s.code && js && (
        <Suspense
          fallback={
            <>
              <Code lines={s.code} dil="js" />
              {BEKLENIYOR}
            </>
          }
        >
          <JsOrnek s={s} ad={`${js.ad}: ${s.heading}`} onLab={js.ac} />
        </Suspense>
      )}
      {s.code && s.py && (
        <Suspense
          fallback={
            <>
              <Code lines={s.code} dil="py" />
              {BEKLENIYOR}
            </>
          }
        >
          <PyOrnek
            s={s}
            ad={baslik ?? s.heading}
            onLab={onKod}
            onDers={onDers}
          />
        </Suspense>
      )}
      {s.code && s.c && (
        <Suspense
          fallback={
            <>
              <Code lines={s.code} dil="cpp" />
              {BEKLENIYOR}
            </>
          }
        >
          <COrnek
            s={s}
            ad={baslik ?? s.heading}
            onLab={onKod}
            onDers={onDers}
          />
        </Suspense>
      )}
      {s.code &&
        !js &&
        !s.py &&
        !s.c &&
        (sql ? (
          <SorguMetni satirlar={s.code} />
        ) : (
          <Code lines={s.code} dil={dil} />
        ))}
      {s.input && !js && !s.py && !s.c && (
        <div className="pb-io-block">
          <span>{cev("Klavyeden girilenler")}</span>
          <pre className="pb-io">{s.input.join("\n")}</pre>
        </div>
      )}
      {s.output && !js && !s.py && !s.c && (
        <div className="pb-io-block">
          <span>
            {sql
              ? cev("İletiler")
              : s.devre
                ? cev("Seri monitör")
                : cev("Ekran çıktısı")}
          </span>
          <pre className="pb-io">{s.output.join("\n")}</pre>
        </div>
      )}
      {s.devre && !s.compileError && (
        <Suspense fallback={BEKLENIYOR}>
          <DersDevresi
            sahneId={s.devre.sahne}
            kod={s.code?.join("\n")}
            sade={
              s.devre.sahne === "led-yak" &&
              !!s.devre.arduino &&
              !s.devre.arduino.bacak
            }
            onLab={onKod}
            onDers={onDers}
          />
        </Suspense>
      )}
      {onIzle && (
        <button type="button" className="pb-metin-dugme" onClick={onIzle}>
          {s.izleme
            ? cev("Bu örneği yanda adım adım izle")
            : cev("Bu örneği yandaki panelde göster")}
        </button>
      )}
      {s.compileError && (
        <p className="pb-demo-note">
          {cev("Bu kod bilerek hatalıdır; derleyici bu programı derlemez.")}
        </p>
      )}
      {s.code && cpp && (
        <Suspense fallback={BEKLENIYOR}>
          <CppOrnek
            s={s}
            ad={baslik ?? s.heading}
            onLab={cpp.ac}
            onDers={onDers}
          />
        </Suspense>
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
            {s.table.rows.map((row, i) => (
              // Sorgu sonuçlarında birebir aynı satırlar olabilir; satırlar yer değiştirmez.
              // biome-ignore lint/suspicious/noArrayIndexKey: sıra sabittir
              <tr key={i}>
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
      <h2 id="pb-izlenen">{cev("İzlenen örnek: {0}", o.ad)}</h2>
      <p>
        {cev(
          "Bu örneğin her adımını yandaki “Adım adım izle” panelinde görürsün.",
        )}
      </p>
      {o.iz && (
        <>
          <Code lines={o.iz.code} dil="cpp" />
          {o.iz.input && (
            <div className="pb-io-block">
              <span>{cev("Klavyeden girilenler")}</span>
              <pre className="pb-io">{o.iz.input.join("\n")}</pre>
            </div>
          )}
          <div className="pb-io-block">
            <span>{cev("Beklenen çıktı")}</span>
            <pre className="pb-io">{o.iz.steps.at(-1)?.out.join("\n")}</pre>
          </div>
        </>
      )}
      {o.demo && demo && (
        <>
          <Code lines={o.demo.code} dil="asm" />
          <div className="pb-io-block">
            <span>{cev("Beklenen sonuç")}</span>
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
  /** C++ laboratuvarını son yazılan dosyayla açar. */
  onOpenCppDosya?: (() => void) | undefined;
  /** Assembly laboratuvarında hazır örneği açar. */
  onOpenAsm?: (ornek: string) => void;
  /** JavaScript laboratuvarını açar; örnek önceden bırakılır. */
  onOpenJs?: () => void;
  /** Web laboratuvarını açar; sayfa önceden bırakılır. */
  onOpenWeb?: () => void;
  onOpenGit?: () => void;
  /** Python ya da C laboratuvarını açar (0.9.7). */
  onOpenKod?: () => void;
  /** Görsel SQL ortamında hazır örneği açar. */
  onOpenGorsel?: (vt: string, ornek: string) => void;
  /** Dersin konusundaki hata bulma ve tahmin soruları (0.9.4). */
  onSorular?: () => void;
  /** Bir uygulamalı çalışmayı açar; önizlemede verilmez. */
  onCalisma?: (id: string) => void;
  /** Dersin konusunu diğer dillerle karşılaştırır. */
  onKarsilastir?: (id: string) => void;
  /** Eğitimin dersleri; bağlantılı derslerin adları buradan alınır. */
  dersler: LessonMeta[];
  onDers: (l: LessonMeta) => void;
}) {
  const { meta: asil, ornek } = props;
  const t = metinler().dersMetni;
  // Çeviri yalnız dil denemesinde bulunur; Türkçede asıl ders olduğu gibi gösterilir.
  const c = dersCevirisi(asil.id);
  const l = useMemo(
    () => (c ? dersiCevir(props.lesson, c) : props.lesson),
    [c, props.lesson],
  );
  const m = c ? { ...asil, title: c.baslik, summary: c.ozet } : asil;
  const etkilesim = ETKILESIMLI[m.id];
  const cppOrnekleri = DERS_ORNEKLERI[m.id] ?? [];
  const asmOrnekleri = ASM_DERS_ORNEKLERI[m.id] ?? [];
  const sqlOrnekleri = SQL_DERS_ORNEKLERI[m.id] ?? [];
  // C++ derslerinde sıra: anlatım, izleme, teknik ayrıntı, gerçek kullanım, uygulama, hatalar.
  const cpp = m.course.id === "cpp";
  const tsql = m.course.id === "tsql";
  const js =
    m.course.id === "javascript"
      ? { ad: m.title, ac: props.onOpenJs }
      : undefined;
  const dil = kodDili(m.id);
  const dersAc = (id: string) => {
    const x = props.dersler.find((y) => y.id === id);
    if (x) props.onDers(x);
  };
  const hatalar = l.mistakes.length > 0 && (
    <details className="pb-lesson-details">
      <summary>{t.hatalar}</summary>
      {l.mistakes.map((x) => (
        <section key={x.mistake} className="pb-lesson-mistake">
          <h3>{x.mistake}</h3>
          <p>{`${t.nedenOlur} ${x.why}`}</p>
          <p>{`${t.nasilDuzelir} ${x.fix}`}</p>
        </section>
      ))}
    </details>
  );
  const ayrintilar = l.details.length > 0 && (
    <details className="pb-lesson-details">
      <summary>{t.ayrintilar}</summary>
      {l.details.map((s) => (
        <SectionView
          key={s.heading}
          s={s}
          level={3}
          dil={dil}
          sql={tsql}
          js={js}
          onWeb={props.onOpenWeb}
          onGit={props.onOpenGit}
          onKod={props.onOpenKod}
          {...(cpp ? { cpp: { ac: props.onOpenCppDosya } } : {})}
          onDers={dersAc}
          baslik={m.title}
        />
      ))}
    </details>
  );
  const bolumler = [...l.intro.map((s) => s.asil ?? s.heading), UYGULAMALAR];
  const kalinan = bolumler.indexOf(props.kalinan ?? "") > 0;
  // Kartlar açılıştaki geçmişe göre kurulur; soru çözülürken yeniden kurulmaz.
  const [ilkGecmis, setIlkGecmis] = useState(props.gecmis);
  if (!ilkGecmis && props.gecmis) setIlkGecmis(props.gecmis);
  const pending = useMemo(
    () => bekleyenSorular(l, ilkGecmis ?? []),
    [l, ilkGecmis],
  );
  const yazi = useRef<HTMLElement>(null);
  return (
    <article
      ref={yazi}
      className="pb-lesson-page"
      data-etkilesimli={etkilesim ? "" : undefined}
      aria-labelledby="pb-lesson-title"
    >
      <p className="pb-ust-not">
        {cev("{0} · {1} seviye", m.module.title, cevAd(m.level))}
      </p>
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
            {cev("Yer imi")}
          </button>
        )}
      </div>
      <p className="pb-ders-ozet">{m.summary}</p>
      <DersIciArama alan={yazi} />
      {kalinan && props.kalinan && (
        <p className="pb-kalinan">
          <span>
            {cev(
              "Son kaldığın bölüm: {0}",
              l.intro.find((s) => s.asil === props.kalinan)?.heading ??
                (props.kalinan === UYGULAMALAR
                  ? cev("Uygulamalar")
                  : props.kalinan),
            )}
          </span>
          <button
            type="button"
            className="pb-button"
            onClick={() => props.kalinan && props.onBolum(props.kalinan)}
          >
            {cev("Bölüme git")}
          </button>
        </p>
      )}
      {props.yazida?.not}
      <section className="pb-lesson-why" aria-label={cev("Neden ve nerede")}>
        <p>{`${t.neden} ${l.why}`}</p>
        <p>{`${t.nerede} ${l.use}`}</p>
      </section>
      {etkilesim && (
        <Suspense fallback={BEKLENIYOR}>
          <Etkilesim
            konu={etkilesim.konu}
            baslangic={etkilesim.baslangic}
            dil={cpp ? "cpp" : tsql ? "tsql" : js ? "js" : "asm"}
          />
        </Suspense>
      )}
      {l.intro.map((s, i) => (
        <SectionView
          key={s.heading}
          s={s}
          dil={dil}
          sql={tsql}
          js={js}
          onWeb={props.onOpenWeb}
          onGit={props.onOpenGit}
          onKod={props.onOpenKod}
          {...(cpp ? { cpp: { ac: props.onOpenCppDosya } } : {})}
          onDers={dersAc}
          baslik={m.title}
          onIzle={
            s.code && !s.compileError && props.onIzle
              ? () =>
                  props.onIzle?.(props.lesson.intro[i]?.heading ?? s.heading)
              : undefined
          }
        />
      ))}
      {m.course.id === "web" && (
        <Suspense fallback={BEKLENIYOR}>
          <WebGorsel ders={m.id} />
        </Suspense>
      )}
      {(m.course.id === "python" || m.course.id === "c") && (
        <Suspense fallback={BEKLENIYOR}>
          <BellekAnlatimi ders={m.id} />
        </Suspense>
      )}
      {["python", "c", "elektronik"].includes(m.course.id) && (
        <Suspense fallback={BEKLENIYOR}>
          <SurecGorseli key={m.id} ders={m.id} />
        </Suspense>
      )}
      {props.yazida ? (
        etkilesim && ornek && props.yazida.izleme ? (
          <details
            className="pb-lesson-details pb-diger-izleme"
            open={props.yazida.izlemeAcik}
          >
            <summary>
              {cev("Başka bir örneği adım adım izle: {0}", ornek.ad)}
            </summary>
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
          <summary>{t.terimler}</summary>
          <dl className="pb-lesson-terms">
            {l.terms.map((x) => (
              <div key={x.tr}>
                <dt>{c ? x.en : `${x.tr} (${x.en})`}</dt>
                <dd>{x.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {cpp || tsql || js ? ayrintilar : hatalar}
      {l.realWorld.length > 0 && (
        <details className="pb-lesson-details">
          <summary>{t.gercek}</summary>
          {l.realWorld.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </details>
      )}
      {!cpp && !tsql && !js && ayrintilar}
      {cppOrnekleri.length > 0 && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-cpp-bag">
          <h2 id="pb-cpp-bag">{cev("C++ laboratuvarında incele")}</h2>
          <p className="pb-demo-note">
            {cev(
              "Bu konuyu işleyen hazır örneği gerçek derleyiciyle derleyip çalıştırabilirsin. Örnek salt okunur açılır; değiştirmek için laboratuvarda “Kopyala ve düzenle” ile kendi dosyana al. Derse dönünce kaldığın yer korunur.",
            )}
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
                  {cev("Laboratuvarda aç: {0}", ornekAdi(o))}
                </button>
              ))}
            </div>
          ) : (
            <p className="pb-demo-note">
              {cev("Laboratuvar için bir profille giriş yapmalısın.")}
            </p>
          )}
        </section>
      )}
      {props.onOpenAsm && asmOrnekleri.length > 0 && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-asm-bag">
          <h2 id="pb-asm-bag">{t.asmLab}</h2>
          <p className="pb-demo-note">{t.asmLabNot}</p>
          <div className="pb-cpp-bag-liste">
            {asmOrnekleri.map((o) => (
              <button
                key={o}
                type="button"
                className="pb-button"
                data-asm-ornek={o}
                onClick={() => props.onOpenAsm?.(o)}
              >
                {t.asmLabAc(ASM_ORNEK_ADLARI[o] ?? o)}
              </button>
            ))}
          </div>
        </section>
      )}
      {props.onOpenGorsel && sqlOrnekleri.length > 0 && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-sql-bag">
          <h2 id="pb-sql-bag">{t.sqlLab}</h2>
          <p className="pb-demo-note">{t.sqlLabNot}</p>
          <div className="pb-cpp-bag-liste">
            {sqlOrnekleri.map((o) => (
              <button
                key={o.ornek}
                type="button"
                className="pb-button"
                data-sql-ornek={o.ornek}
                onClick={() => props.onOpenGorsel?.(o.vt, o.ornek)}
              >
                {t.sqlLabAc(o.ad)}
              </button>
            ))}
          </div>
        </section>
      )}
      {m.course.id === "donanim" && props.onOpenKod && (
        <section className="pb-demo pb-cpp-bag" aria-labelledby="pb-don-bag">
          <h2 id="pb-don-bag">{cev("Donanım laboratuvarında dene")}</h2>
          <p className="pb-demo-note">
            {cev(
              "Parça seç, uyumu ve açılış sırasını gör, dört hazır arızanın nedenini bul. Seçimlerin profiline kaydedilir.",
            )}
          </p>
          <div className="pb-cpp-bag-liste">
            <button
              type="button"
              className="pb-button"
              onClick={props.onOpenKod}
            >
              {cev("Laboratuvarı aç")}
            </button>
          </div>
        </section>
      )}
      <h2 data-bolum={UYGULAMALAR}>{cev("Uygulamalar")}</h2>
      {m.course.id === "cpp" && (
        <p className="pb-demo-note">
          {cev(
            "Aşağıdaki soruları yanıtlarken kod çalıştırılmaz. Çıktı ve değer soruları derleyiciyle sınanmış cevaplarla, eksik kod soruları bilinen doğru yazımlarla karşılaştırılır. Anlatımdaki örnekleri yerinde, kendi programlarını C++ laboratuvarında çalıştırabilirsin; ikisi de C++ derleyici paketini ister.",
          )}
        </p>
      )}
      {tsql && (
        <p className="pb-demo-note">
          {cev(
            "Bu derslerde sorgu çalıştırılmaz. Tablolar ve sonuçlar ders için hazırlandı, kurallar Microsoft belgeleriyle karşılaştırıldı; gerçek SQL Server’da henüz denenmedi. Uygulama kendi yazdığın sorguyu çalıştırmaz; kendi sorgunu SQL çalışma alanında deneyebilir, hazır sorguların nasıl işlediğini orada adım adım izleyebilirsin.",
          )}
        </p>
      )}
      {js && (
        <p className="pb-demo-note">
          {cev(
            "Bu derslerdeki örnekler ve sorular iki ayrı JavaScript motorunda çalıştırılıp denetlendi. Boşluk soruları bilinen doğru yazımlarla karşılaştırılır; farklı bir yazım kullandıysan kodu laboratuvarda deneyebilirsin.",
          )}
        </p>
      )}
      {c && !alistirmasiCevrili(m.course.id) && (
        <p className="pb-demo-note">{t.soruTurkce}</p>
      )}
      {pending.length > 0 && (
        <p className="pb-ex-review" role="note">
          {cev(
            "Tekrar bekleyen örnek: {0}. Yanlış yanıtladığın örnekler aşağıda yeniden açıldı.",
            pending.length,
          )}
        </p>
      )}
      {!ilkGecmis ? (
        <p className="pb-lesson-summary pb-bekle" role="status">
          {cev("Uygulamalar hazırlanıyor…")}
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
              dil={dil}
              onAttempt={(y) => props.onAttempt(g.id, g.version, y)}
            />
          );
        })
      )}
      {props.onSorular && (
        <section className="pb-demo" aria-labelledby="pb-ders-sorular">
          <h2 id="pb-ders-sorular">{t.sorular}</h2>
          <p className="pb-demo-note">{t.sorularNot}</p>
          <button type="button" className="pb-button" onClick={props.onSorular}>
            {t.sorularAc}
          </button>
        </section>
      )}
      {(cpp || tsql) && hatalar}
      {l.labLater && l.labLater.length > 0 && (
        <details className="pb-lesson-details">
          <summary>{cev("Kendi derleyicinle deneyebileceğin işler")}</summary>
          <p className="pb-lesson-summary">
            {cev(
              "Bu işler kendi yazdığın programı derlemeyi gerektirir. C++ laboratuvarı şimdilik yalnız hazır örnekleri çalıştırır. Bilgisayarında bir C++ derleyicisi varsa orada dene; yoksa ne olacağını önce kâğıt üzerinde tahmin et.",
            )}
          </p>
          <ul>
            {l.labLater.map((t) => (
              <li key={t}>{cevAd(t)}</li>
            ))}
          </ul>
        </details>
      )}
      {props.onKarsilastir && dersKarsilastirmalari(m.id).length > 0 && (
        <section aria-labelledby="pb-diger-diller">
          <h2 id="pb-diger-diller">{cev("Diğer dillerde nasıl?")}</h2>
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
      {props.onCalisma && (
        <DersCalismalari
          egitim={m.course.id}
          dersler={props.dersler}
          ders={m.id}
          onCalisma={props.onCalisma}
        />
      )}
      <DersBaglari dersler={props.dersler} ders={m.id} onDers={props.onDers} />
      <details className="pb-lesson-sources">
        <summary>{t.kaynaklar}</summary>
        <ul>
          {l.sources.map((s) => (
            <li key={`${s.url} ${s.where}`}>
              <strong>{cevAd(s.title)}</strong>. {cevAd(s.where)}
              <br />
              <span className="pb-lesson-url">{s.url}</span>
            </li>
          ))}
        </ul>
        <p className="pb-lesson-summary">
          {cev(
            "Açıklamalar bu belgelere dayanarak özgün Türkçe yazıldı. Bağlantılar çevrimdışı kullanımda açılmaz; yalnız bilgi içindir.",
          )}
        </p>
      </details>
      {props.altCubuk}
    </article>
  );
}
