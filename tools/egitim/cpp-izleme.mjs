// Adım adım izleme tablolarını gerçek çalışmayla karşılaştırmak için ölçüm planı (0.7.1C).
//
// Her ölçülebilir adımın satırından hemen sonra bir ölçüm satırı eklenir. Program çalışınca ölçüm
// satırları sırayla "@@L<satır> ad=değer ..." yazar. Bu sıra, tablodaki ölçülebilir adımların
// sırasıyla birebir aynı olmalıdır. Böylece yalnız değerler değil, hangi dalın ve kaç turun
// çalıştığı da denetlenir: tablo yanlış dala girdiğini ya da fazla/eksik tur gösterirse sıra tutmaz.

/** Ölçüm satırı programa eklenemeyen ya da eklense de çalışmayan satırlar. */
const JUMP = /^\s*(return|break|continue|goto)\b/;
const SWITCH_HEAD = /^\s*switch\s*\(.*\{\s*$/;
const DO_TAIL = /^\s*\}\s*while\s*\(.*\)\s*;\s*$/;
const OPENS = /\{\s*$/;
/** Değeri ölçülmeyen (bilinmeyen ya da temsili) gösterimler. */
const UNMEASURED = /belirsiz|\?|temsili/;

/**
 * Bir adımın ölçümü, adım satırından sonra eklenen satır çalıştığında alınır. Bu yalnız denetim
 * akışı bir sonraki satıra geçtiğinde olur:
 * - Blok açan satırda (if, else if, for, while) yalnız bloğa girildiğinde (sonraki adım L+1).
 * - do-while kuyruğunda yalnız döngüden çıkıldığında (sonraki adım L'den sonra).
 * - return, break, continue ve switch başında hiçbir zaman.
 */
export function measurable(code, steps, k) {
  const st = steps[k];
  if (st.line === null) return false;
  const text = code[st.line] ?? "";
  if (JUMP.test(text) || SWITCH_HEAD.test(text)) return false;
  const next = steps[k + 1];
  // Aynı satırda art arda gelen adımlar tek ölçüme düşer: yalnız sonuncusu ölçülür.
  if (next && next.line === st.line) return false;
  if (OPENS.test(text)) return !!next && next.line === st.line + 1;
  if (DO_TAIL.test(text)) return !next || (next.line ?? -1) > st.line;
  return true;
}

/** Ölçüm satırları ve beklenen ölçüm sırası. */
export function planTrace(trace) {
  const { code, steps } = trace;
  const expected = [];
  const names = new Map();
  const skip = new Map();
  steps.forEach((st, k) => {
    if (!measurable(code, steps, k)) {
      // Tabloya göre girilmeyen blok: yine de ölçüm konur ve oradan hiç ölçüm gelmemesi beklenir.
      // Program o bloğa girerse fazladan bir ölçüm oluşur ve yol farkı olarak yakalanır.
      const text = code[st.line] ?? "";
      if (st.line !== null && OPENS.test(text) && !SWITCH_HEAD.test(text) && !names.has(st.line))
        names.set(st.line, new Set());
      return;
    }
    expected.push({ step: k, line: st.line, vars: st.vars });
    const set = names.get(st.line) ?? new Set();
    for (const [n, v] of Object.entries(st.vars)) {
      if (UNMEASURED.test(v)) (skip.get(st.line) ?? skip.set(st.line, new Set()).get(st.line)).add(n);
      set.add(n);
    }
    names.set(st.line, set);
  });
  const probes = new Map();
  for (const [line, set] of names) {
    const list = [...set].filter((n) => !skip.get(line)?.has(n));
    probes.set(line, [
      `std::cerr << "@@L${line}"${list.map((n) => ` << " " << "${n}=" << (${n})`).join("")} << "\\n";`,
    ]);
  }
  for (const e of expected)
    e.vars = Object.fromEntries(
      Object.entries(e.vars).filter(([n, v]) => !UNMEASURED.test(v) && !skip.get(e.line)?.has(n)),
    );
  return { probes, expected };
}

/** "@@L5 x=3 y=4" satırlarını sıraya koyar. */
export function readHits(stderr) {
  return stderr
    .split(/\r?\n/)
    .filter((l) => l.startsWith("@@L"))
    .map((l) => {
      const [tag, ...rest] = l.slice(3).split(" ");
      return {
        line: Number(tag),
        values: Object.fromEntries(rest.map((kv) => [kv.slice(0, kv.indexOf("=")), kv.slice(kv.indexOf("=") + 1)])),
      };
    });
}

/** Beklenen ölçüm sırasını gözlenenle karşılaştırır; hata iletilerini döndürür. */
export function checkTrace(expected, hits, sameValue) {
  const errors = [];
  const n = Math.min(expected.length, hits.length);
  for (let i = 0; i < n; i++) {
    const e = expected[i];
    const h = hits[i];
    if (e.line !== h.line) {
      errors.push(
        `izleme yolu farklı: ${i + 1}. ölçüm (adım ${e.step}) satır ${e.line} bekleniyordu, program satır ${h.line} üzerinden geçti`,
      );
      return errors;
    }
    for (const [k, v] of Object.entries(e.vars))
      if (!sameValue(v, h.values[k] ?? ""))
        errors.push(`adım ${e.step} ${k}: beklenen ${v}, gözlenen ${h.values[k]}`);
  }
  if (hits.length > expected.length)
    errors.push(
      `izleme yolu farklı: program tablodan fazla adım attı (fazladan satır ${hits[expected.length].line})`,
    );
  else if (hits.length < expected.length)
    errors.push(
      `izleme yolu farklı: tablodaki adım ${expected[hits.length].step} (satır ${expected[hits.length].line}) hiç çalışmadı`,
    );
  return errors;
}
