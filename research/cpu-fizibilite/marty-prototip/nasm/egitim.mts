// 0.6C.14D.2: sim8086 eğitim modelini ders örnekleri ve komut kapsamı programları üzerinde
// çalıştırır, sonuçları Rust karşılaştırma sınamasının (tests/egitim.rs) okuyacağı biçimde yazar.
// sim8086 ve dersler değiştirilmez; yalnız okunur.
// Kullanım (prototip klasöründe): node nasm/egitim.mts > ext/egitim.txt
//
// Kayıt biçimi (her satır bir alan, kayıt "###" ile biter):
//   ### <ders> | <kaynak>         başlık
//   K <tür> <satır>               kaynak satırı; tür: c (komut ya da etiket), v (veri), q (EQU), b (boş)
//   I <anahtar>=<değer> ...       sim8086 başlangıç değerleri (yazmaç, bayrak, b:/w: bellek; p: hariç)
//   S <hata türü|-> <satır> <adım> sim8086 sonucu
//   E <ileti>                     sim8086 hata iletisi
//   R <yazmaç>=<onaltılık> ...    son yazmaçlar
//   F <bayrak>=<0|1|-> ...        son bayraklar; "-" tanımsız
//   M <adres>=<bayt> ...          son bellek (fiziksel adres, yazılmış her bayt)
//   PI <port>:<bit>:<değer> ...   okunan port değerleri, sırayla
//   PO <port>:<bit>:<değer> ...   yazılan port değerleri, sırayla
//   T <satır> ...                 yürütülen satırlar (1 tabanlı), sırayla
//   L <ad>=<ofset> ...            veri etiketleri (DS içinde)
import { run, mnemonic } from "../../../../apps/desktop/src/lessons/sim8086.ts";
import { ornekler, type Ornek } from "./ornekler.mts";
import { kapsam } from "./kapsam.mts";

const h = (n: number) => (n >>> 0).toString(16).toUpperCase();
const REGS = ["AX", "BX", "CX", "DX", "SI", "DI", "BP", "SP", "CS", "DS", "SS", "ES"] as const;
const FLAGS = ["CF", "PF", "AF", "ZF", "SF", "TF", "IF", "DF", "OF"] as const;

function tur(line: string): string {
  const t = line.replace(/;.*$/, "").trim();
  if (!t) return "b";
  const m = mnemonic(line);
  if (["DB", "DW", "DD", "RESB", "RESW", "TIMES"].includes(m)) return "v";
  if (m === "EQU") return "q";
  return "c";
}

function yaz(o: Ornek) {
  const kod = o.kod!;
  const init = Object.fromEntries(Object.entries(o.init ?? {}).filter(([, v]) => v !== undefined)) as Record<
    string,
    number
  >;
  const olaylar: { yon: "IN" | "OUT"; port: number; bit: number }[] = [];
  const r = run(kod, init, { onPort: (yon, port, bit) => olaylar.push({ yon, port, bit }) });
  const out: string[] = [`### ${o.ders} | ${o.kaynak}`];
  for (const l of kod) out.push(`K ${tur(l)} ${l.replace(/[\r\n]/g, " ")}`);
  out.push(
    `I ${Object.entries(init)
      .filter(([k]) => !/^p:/i.test(k))
      .map(([k, v]) => `${k}=${h(v & 0xffff)}`)
      .join(" ")}`,
  );
  const e = r.error;
  out.push(`S ${e ? e.kind : "-"} ${e ? e.line + 1 : 0} ${r.steps ?? 0}`);
  if (e) out.push(`E ${e.message.replace(/\s+/g, " ")}`);
  const s = r.state;
  out.push(`R ${REGS.map((k) => `${k}=${h(s.r[k])}`).join(" ")}`);
  out.push(`F ${FLAGS.map((k) => `${k}=${s.f[k] === null ? "-" : s.f[k]}`).join(" ")}`);
  out.push(`M ${[...s.mem].sort((a, b) => a[0] - b[0]).map(([a, b]) => `${h(a)}=${h(b)}`).join(" ")}`);
  // Port değerleri: sim8086 kuyruğu (p:port#k), son değer tekrarlanır; yazılanlar io.out sırası.
  const kuyruk = new Map<number, number[]>();
  for (const [k, v] of Object.entries(init)) {
    const m = /^p:(.+?)(?:#(\d+))?$/i.exec(k);
    if (!m) continue;
    const t = m[1]!.toLowerCase();
    const port = /h$/.test(t) ? parseInt(t, 16) : /^0x/.test(t) ? parseInt(t, 16) : parseInt(t, 10);
    const q = kuyruk.get(port) ?? [];
    q[m[2] === undefined ? 0 : Number(m[2])] = v & 0xffff;
    kuyruk.set(port, q);
  }
  const okuma = new Map<number, number>();
  const yazma = new Map<number, number>();
  const pi: string[] = [];
  const po: string[] = [];
  for (const ol of olaylar) {
    if (ol.yon === "IN") {
      const q = kuyruk.get(ol.port) ?? [];
      const k = okuma.get(ol.port) ?? 0;
      okuma.set(ol.port, k + 1);
      if (!q.length) continue; // sim8086 bu okumada hata verdi
      const v = q[Math.min(k, q.length - 1)] ?? 0;
      pi.push(`${h(ol.port)}:${ol.bit}:${h(v)}`);
    } else {
      const list = s.io.out.get(ol.port) ?? [];
      const k = yazma.get(ol.port) ?? 0;
      yazma.set(ol.port, k + 1);
      if (k < list.length) po.push(`${h(ol.port)}:${ol.bit}:${h(list[k]!)}`);
    }
  }
  out.push(`PI ${pi.join(" ")}`);
  out.push(`PO ${po.join(" ")}`);
  out.push(`T ${r.trace.map((t) => t.line + 1).join(" ")}`);
  out.push(`L ${Object.entries(r.labels).map(([k, v]) => `${k}=${h(v)}`).join(" ")}`);
  out.push("###");
  process.stdout.write(out.join("\n") + "\n");
}

let n = 0;
for await (const o of ornekler()) {
  if (o.hata || !o.kod?.length) continue;
  if (o.hatali) {
    process.stderr.write(`kasıtlı hatalı: ${o.ders} | ${o.kaynak}\n`);
    continue;
  }
  yaz(o);
  n++;
}
let k = 0;
for (const p of kapsam()) {
  yaz({ ders: `kapsam/${p.grup}`, kaynak: p.ad, kod: p.kod, init: p.init });
  k++;
}
process.stderr.write(`ders örneği ${n}, kapsam programı ${k}\n`);
