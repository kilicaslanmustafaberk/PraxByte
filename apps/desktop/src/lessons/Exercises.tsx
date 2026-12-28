import { useMemo, useRef, useState } from "react";
import { bildirimAc } from "../bildirim/bildirim";
import { cev, cevAd } from "../dil";
import { type KodDili, kodParcalari } from "./kodRengi";
import { bin, hex2, hex4 } from "./sim8086";
import { soruOzeti } from "./soru.ts";
import { SorguMetni, TabloGorunumu } from "./tsql/Gorunum";
import {
  type ChoiceExercise,
  checkChoice,
  checkFill,
  checkOutput,
  checkPredict,
  checkRows,
  checkWrite,
  type Exercise,
  type ExerciseGenerator,
  type FillExercise,
  nextSeed,
  type PredictExercise,
  type Verdict,
  type WriteExercise,
} from "./types";

const drawSeed = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return (a[0] ?? 0) / 4294967296;
};

const BYTE_KEY = /^([A-D][HL]|B:.+)$/i;
const FLAG_KEY = /^[CPAZSTIDO]F$/;

/** Yazmaç, bayrak veya bellek değerini okunur metne çevirir. */
export function formatValue(
  key: string,
  v: number | null,
  format: "dec" | "hex" | "bin" = "dec",
): string {
  if (v === null) return cev("tanımsız");
  if (FLAG_KEY.test(key.toUpperCase())) return String(v);
  const byte = BYTE_KEY.test(key);
  const h = byte ? hex2(v) : hex4(v);
  if (format === "bin") return `${bin(v, byte ? 8 : 16)} (${h})`;
  if (format === "hex") return `${h} (${v})`;
  return `${v} (${h})`;
}

const label = (k: string) => {
  const m = /^([bw]):(.+)$/i.exec(k);
  if (!m) return k;
  return `${m[1]?.toLowerCase() === "b" ? "bayt" : cev("sözcük")} [${m[2]}]`;
};

/** Bir yanıt denetiminin kaydı; öğrencinin yanıtı kayda girmez (K35). */
export interface YanitKaydi {
  seed: number;
  ok: boolean;
  /** Çözüm, bu yanıttan önce açılmıştı. */
  helped: boolean;
  digest: string;
  reason: string | null;
}

/**
 * Aynı soru aynı tohumla yeniden açılır; "Soruyu değiştir" aynı beceriyi başka bir kurguyla ya da
 * farklı verilerle sorar. Her yanıt denetimi `onAttempt` ile bildirilir; yanlış yanıtlanan soru
 * doğru çözülene kadar tekrar bekler.
 */
export function ExerciseCard(props: {
  gen: ExerciseGenerator;
  initialSeed: number;
  fromReview: boolean;
  onAttempt: (y: YanitKaydi) => void;
  /** Pratikte soru sabittir; yeni örnek düğmesi gösterilmez. */
  sabit?: boolean;
  /** Soru önceki açılışta yanıtlandıysa “Kontrol et” öne çıkmaz. */
  yanitlandi?: boolean;
  dil?: KodDili;
  /** Soru dersinin dışında gösteriliyorsa ait olduğu ders. */
  ders?: string;
}) {
  const { gen } = props;
  const [seed, setSeed] = useState(props.initialSeed);
  const [round, setRound] = useState(0);
  const [pending, setPending] = useState(
    props.fromReview ? props.initialSeed : null,
  );
  // Çözümü açılan soru yeniden çözülse de "çözüme bakarak" sayılır.
  const cozumuAcilan = useRef(new Set<number>());
  const ex = useMemo(() => gen.make(seed), [gen, seed]);
  return (
    <ExerciseBody
      key={`${seed}-${round}`}
      ex={ex}
      fromReview={pending === seed}
      sabit={props.sabit}
      yanitlandi={props.yanitlandi}
      dil={props.dil}
      onBildir={() =>
        bildirimAc({
          kategori: "soru",
          yer: {
            ...(props.ders && { ders: props.ders }),
            soru: { id: gen.id, surum: gen.version, kurgu: seed },
          },
        })
      }
      onRetry={() => setRound((r) => r + 1)}
      onNew={
        props.sabit ? undefined : () => setSeed(nextSeed(gen, seed, drawSeed))
      }
      onSolution={() => cozumuAcilan.current.add(seed)}
      onCheck={(v) => {
        const ok = v.status === "ok";
        if (!ok) setPending(seed);
        else if (pending === seed) setPending(null);
        props.onAttempt({
          seed,
          ok,
          helped: cozumuAcilan.current.has(seed),
          digest: soruOzeti(ex),
          reason: ok ? null : v.message,
        });
      }}
    />
  );
}

/** Sorunun metni, başlangıç değerleri ve tabloları. */
export function SoruVerisi({ ex }: { ex: Exercise }) {
  return (
    <>
      <p>{ex.prompt}</p>
      {ex.init && Object.keys(ex.init).length > 0 && (
        <p className="pb-ex-init">
          {cev(
            "Başlangıç: {0}",
            Object.entries(ex.init)
              .map(([k, v]) => `${label(k)} = ${formatValue(k, v ?? 0)}`)
              .join(", "),
          )}
        </p>
      )}
      {ex.tablo && ex.kind !== "rows" && (
        <TabloGorunumu
          ad={ex.tablo.ad}
          sutunlar={ex.tablo.sutunlar}
          satirlar={ex.tablo.satirlar}
        />
      )}
      {ex.tablolar && (
        <div className="pb-sql-ikili">
          {ex.tablolar.map((t) => (
            <TabloGorunumu
              key={t.ad}
              ad={t.ad}
              sutunlar={t.sutunlar}
              satirlar={t.satirlar}
            />
          ))}
        </div>
      )}
      {ex.sonuc && (
        <TabloGorunumu
          ad={cev("İstenen sonuç · {0} satır", ex.sonuc.satirlar.length)}
          sutunlar={ex.sonuc.sutunlar.map((s) => ({
            ...s,
            anahtar: undefined,
          }))}
          satirlar={ex.sonuc.satirlar}
        />
      )}
    </>
  );
}

function ExerciseBody(props: {
  ex: Exercise;
  fromReview: boolean;
  onRetry: () => void;
  onNew?: () => void;
  /** Sonraki soruya kart dışındaki düğmeyle geçilir; yanıttan sonra asıl işlem odur. */
  sabit?: boolean;
  yanitlandi?: boolean;
  dil?: KodDili;
  onSolution: () => void;
  onBildir: () => void;
  onCheck: (v: Verdict) => void;
}) {
  const { ex } = props;
  const [result, setResult] = useState<Verdict | null>(null);
  const [wrong, setWrong] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [given, setGiven] = useState<Record<string, string>>({});
  const [lines, setLines] = useState<string[]>([]);
  const [outText, setOutText] = useState("");
  const [satirlar, setSatirlar] = useState<Set<number>>(new Set());
  const [hicbiri, setHicbiri] = useState(false);
  // Aynı yanıtı arka arkaya denetlemek yeni bir deneme sayılmaz.
  const sonYanit = useRef<string | null>(null);

  const check = () => {
    const v =
      ex.kind === "choice"
        ? checkChoice(ex, given)
        : ex.kind === "predict"
          ? checkPredict(ex, given)
          : ex.kind === "output"
            ? checkOutput(ex, outText)
            : ex.kind === "fill"
              ? checkFill(ex, lines)
              : ex.kind === "rows"
                ? checkRows(ex, [...satirlar], hicbiri)
                : checkWrite(ex, lines);
    if (v.status !== "notice") {
      const yanit = JSON.stringify([
        given,
        lines,
        outText,
        [...satirlar].sort(),
        hicbiri,
      ]);
      if (yanit === sonYanit.current) return;
      sonYanit.current = yanit;
      props.onCheck(v);
    }
    if (v.status === "wrong") {
      const hint = ex.hints[Math.min(wrong, ex.hints.length - 1)];
      setWrong((w) => w + 1);
      setResult({
        status: "wrong",
        message: cev(
          "Henüz değil. {0}{1}",
          v.message,
          hint ? cev(" İpucu: {0}", hint) : "",
        ),
      });
    } else setResult(v);
  };

  const titleId = `pb-ex-${ex.id}`;
  return (
    <section className="pb-ex" aria-labelledby={titleId}>
      <header className="pb-ex-head">
        <span className="pb-ex-level">{cevAd(ex.level)}</span>
        <h3 id={titleId}>{ex.title}</h3>
      </header>
      {props.fromReview && (
        <p className="pb-ex-review" role="note">
          {cev(
            "Daha önce yanlış yanıtladığın örnek. Doğru çözünce tekrar listesinden çıkar.",
          )}
        </p>
      )}
      <SoruVerisi ex={ex} />
      {ex.kind === "write" ? (
        <WriteInput ex={ex} value={lines} onChange={setLines} onEnter={check} />
      ) : ex.kind === "fill" ? (
        <FillInput ex={ex} value={lines} onChange={setLines} onEnter={check} />
      ) : (
        ex.code.length > 0 &&
        (ex.tablo || ex.tablolar ? (
          <SorguMetni satirlar={ex.code} />
        ) : (
          <Code lines={ex.code} dil={props.dil} />
        ))
      )}
      {ex.kind === "rows" && (
        <>
          <TabloGorunumu
            ad={cev("{0} · dönecek satırları işaretle", ex.tablo.ad)}
            sutunlar={ex.tablo.sutunlar}
            satirlar={ex.tablo.satirlar}
            secim={{
              secili: satirlar,
              degistir: (i) => {
                const yeni = new Set(satirlar);
                if (!yeni.delete(i)) yeni.add(i);
                setSatirlar(yeni);
                setHicbiri(false);
              },
            }}
          />
          <label className="pb-ex-choice">
            <input
              type="checkbox"
              checked={hicbiri}
              onChange={() => {
                setHicbiri(!hicbiri);
                setSatirlar(new Set());
              }}
            />
            {cev("Hiçbir satır dönmez")}
          </label>
        </>
      )}
      {ex.input && ex.input.length > 0 && (
        <div className="pb-ex-init">
          <span>
            {cev("Klavyeden girilenler (her satırın sonunda Enter):")}
          </span>
          <pre className="pb-io">{ex.input.join("\n")}</pre>
        </div>
      )}
      {ex.kind === "output" && (
        <label className="pb-ex-output">
          {ex.input?.length
            ? cev(
                "Ekran çıktısı (her satırı ayrı satıra yaz; klavyeden girilenleri yazma, yalnız programın yazdıkları)",
              )
            : cev("Ekran çıktısı (her satırı ayrı satıra yaz)")}
          <textarea
            aria-label={cev("Tahmin ettiğin çıktı")}
            spellCheck={false}
            rows={Math.max(2, ex.expected.length + 1)}
            value={outText}
            onChange={(e) => setOutText(e.target.value)}
          />
        </label>
      )}
      {ex.kind === "fill" && (
        <p className="pb-demo-note">
          {ex.sql
            ? cev(
                "Yazdığın parça burada çalıştırılmaz. Doğru yazımlarla ve onların eşdeğerleriyle karşılaştırılır.",
              )
            : cev(
                "Yazdığın kod burada derlenmez. Doğru yazımlarla ve onların eşdeğerleriyle karşılaştırılır.",
              )}{" "}
          {cev(
            "Doğru olduğundan emin olduğun farklı bir yazım reddedilirse açıklamalı çözüme bak.",
          )}
        </p>
      )}
      {ex.kind === "choice" && (
        <ChoiceInputs ex={ex} value={given} onChange={setGiven} />
      )}
      {ex.kind === "predict" && (
        <PredictInputs ex={ex} value={given} onChange={setGiven} />
      )}
      <div className="pb-ex-actions">
        <button
          type="button"
          className={
            props.yanitlandi ||
            (props.sabit && result && result.status !== "notice")
              ? "pb-button"
              : "pb-button pb-button-primary"
          }
          onClick={check}
        >
          {cev("Kontrol et")}
        </button>
        <button
          type="button"
          className="pb-button"
          onClick={() => {
            props.onSolution();
            setShowSolution(true);
          }}
        >
          {cev("Çözümü göster")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-sade"
          onClick={props.onRetry}
        >
          {cev("Aynı soruyu tekrar çöz")}
        </button>
        {props.onNew && (
          <button
            type="button"
            className="pb-button pb-button-sade"
            onClick={props.onNew}
          >
            {cev("Soruyu değiştir")}
          </button>
        )}
        <button
          type="button"
          className="pb-button pb-button-sade"
          onClick={props.onBildir}
        >
          {cev("Hata bildir")}
        </button>
      </div>
      {result && (
        <p
          className={
            result.status === "ok"
              ? "pb-ex-result pb-ex-ok"
              : "pb-ex-result pb-ex-wrong"
          }
          role="status"
        >
          {result.message}
        </p>
      )}
      {showSolution && (
        <section
          className="pb-ex-solution"
          aria-label={cev("Açıklamalı çözüm")}
        >
          <strong>{cev("Açıklamalı çözüm")}</strong>
          {ex.solution.map((s, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: aynı cümle birden çok adımda geçebilir
            <p key={i}>{s}</p>
          ))}
        </section>
      )}
    </section>
  );
}

export function Code({
  lines,
  active,
  dil,
}: {
  lines: string[];
  /** Çalışan satır ya da birlikte anlatılan satırlar. */
  active?: number | number[] | null;
  /** Verilirse anahtar sözcük, metin ve yorumlar renklenir; metnin kendisi değişmez. */
  dil?: KodDili;
}) {
  return (
    <ol className="pb-code" aria-label={cev("Kod")}>
      {lines.map((l, i) => (
        <li
          // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
          key={i}
          aria-current={
            (Array.isArray(active) ? active.includes(i) : active === i)
              ? "step"
              : undefined
          }
        >
          <code>
            {dil && l
              ? kodParcalari(l, dil).map((p, n) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                  <span key={n} data-sozcuk={p.tur}>
                    {p.t}
                  </span>
                ))
              : l || " "}
          </code>
        </li>
      ))}
    </ol>
  );
}

export function ChoiceInputs(props: {
  ex: ChoiceExercise;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  return (
    <div className="pb-ex-fields">
      {props.ex.questions.map((q) => (
        <fieldset
          key={q.id}
          className="pb-ex-choice"
          // Uzun seçenekler yan yana sıkışmasın; her biri kendi satırında okunur.
          data-uzun={q.options.some((o) => o.length > 24) || undefined}
        >
          <legend>{q.label}</legend>
          {q.options.map((o) => (
            <label key={o}>
              <input
                type="radio"
                name={`${props.ex.id}-${q.id}`}
                value={o}
                checked={props.value[q.id] === o}
                onChange={() => props.onChange({ ...props.value, [q.id]: o })}
              />
              {o}
            </label>
          ))}
        </fieldset>
      ))}
    </div>
  );
}

function PredictInputs(props: {
  ex: PredictExercise;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  return (
    <div className="pb-ex-fields">
      {props.ex.fields.map((f) => (
        <label key={f.key} className="pb-ex-reg">
          {`${f.label}${f.format === "hex" ? cev(" (onaltılık)") : f.format === "bin" ? cev(" (ikilik)") : f.format === "real" ? cev(" (ondalıklı olabilir)") : ""} =`}
          <input
            aria-label={cev("{0} değeri", f.label)}
            spellCheck={false}
            maxLength={f.format === "flag" ? 1 : 24}
            value={props.value[f.key] ?? ""}
            onChange={(e) =>
              props.onChange({ ...props.value, [f.key]: e.target.value })
            }
          />
        </label>
      ))}
    </div>
  );
}

export function WriteInput(props: {
  ex: WriteExercise;
  value: string[];
  onChange: (v: string[]) => void;
  onEnter: () => void;
}) {
  return (
    <ol className="pb-code" aria-label={cev("Tamamlanacak kod")}>
      {props.ex.code.map((l, i) => {
        const k = props.ex.blanks.indexOf(i);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
          <li key={i}>
            {k >= 0 ? (
              <input
                className="pb-code-blank"
                aria-label={
                  props.ex.blanks.length > 1
                    ? cev("Eksik satır {0}", k + 1)
                    : cev("Eksik satır")
                }
                placeholder={cev("komutu yaz")}
                spellCheck={false}
                maxLength={60}
                value={props.value[k] ?? ""}
                onChange={(e) => {
                  const next = [...props.value];
                  next[k] = e.target.value;
                  props.onChange(next);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") props.onEnter();
                }}
              />
            ) : (
              <code>{l || " "}</code>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Eksik kod: koddaki her `___` yerine bir giriş kutusu açılır. */
export function FillInput(props: {
  ex: FillExercise;
  value: string[];
  onChange: (v: string[]) => void;
  onEnter: () => void;
}) {
  let k = 0;
  const total = props.ex.accept.length;
  return (
    <ol className="pb-code" aria-label={cev("Tamamlanacak kod")}>
      {props.ex.code.map((l, i) => {
        const parts = l.split("___");
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: satırlar sabit sırada
          <li key={i}>
            {parts.map((p, j) => {
              if (j === 0)
                return (
                  // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                  <code key={j}>{p || (parts.length > 1 ? "" : " ")}</code>
                );
              const n = k++;
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: parçalar sabit sırada
                <span key={j}>
                  <input
                    className="pb-code-blank pb-code-inline"
                    aria-label={
                      total > 1 ? cev("Boşluk {0}", n + 1) : cev("Boşluk")
                    }
                    spellCheck={false}
                    maxLength={80}
                    // Kutu yazdıkça genişler; cevabın başı görünür kalır.
                    size={Math.max(16, (props.value[n]?.length ?? 0) + 1)}
                    value={props.value[n] ?? ""}
                    onChange={(e) => {
                      const next = [...props.value];
                      next[n] = e.target.value;
                      props.onChange(next);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") props.onEnter();
                    }}
                  />
                  <code>{p}</code>
                </span>
              );
            })}
          </li>
        );
      })}
    </ol>
  );
}
