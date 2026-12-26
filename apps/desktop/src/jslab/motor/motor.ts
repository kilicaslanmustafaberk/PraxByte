/**
 * Yalıtılmış JavaScript motoru (0.9.5): öğrenci kodu WebAssembly içindeki QuickJS'te çalışır.
 *
 * Koruma katmanları:
 * 1. Kod uygulamanın kendi JavaScript motorunda değil, WebAssembly belleğindeki ayrı bir motorda yorumlanır;
 *    `eval` kullanılmaz ve sayfanın güvenlik kuralı (CSP) gevşetilmez. Uygulama komutları, dosyalar, profil ve
 *    ağ orada tanımlı değildir.
 * 2. Motor ayrı bir işçide (Worker) durur; sonsuz döngü arayüzü dondurmaz ve işçi dışarıdan kapatılabilir.
 * 3. Bellek, çağrı yığını, işlemci süresi, çıktı ve toplam süre sınırlıdır.
 */
import type {
  QuickJSContext,
  QuickJSHandle,
  QuickJSWASMModule,
} from "quickjs-emscripten-core";
import { KONUK } from "./konuk.ts";

export const SINIR = {
  bellek: 48 * 1024 * 1024,
  yigin: 192 * 1024,
  /** Tek seferde kesintisiz çalışma: ana kod, bir zamanlayıcı ya da bir olay. */
  kesintisizMs: 3000,
  /** Zamanlayıcıların bekleme süresi dahil bir çalıştırmanın sonu. Sayfası olan program olay bekleyebilir. */
  toplamMs: 60_000,
  satir: 2000,
  karakter: 200_000,
  zamanlayici: 20_000,
  /** Adım adım izlemede kaydedilen en çok adım ve metin. */
  adim: 1000,
  adimKarakter: 4_000_000,
} as const;

export type SatirTuru = "log" | "hata" | "uyari" | "pencere" | "girdi";
export interface JsHatasi {
  ad: string;
  ileti: string;
  dosya: string | null;
  satir: number | null;
  sutun: number | null;
  /** Kod hiç başlamadan bulunan yazım hatası. */
  yazim: boolean;
}
/** Çizim alanının (canvas) bir komutu: ad ve değerleri; "=" bir kalem ayarını yazar. */
export type CizimKomutu = [string, ...(string | number)[]];
export type SayfaDugumu =
  | string
  | {
      n: number;
      e: string;
      o: Record<string, string>;
      s: Record<string, string>;
      v?: string;
      c?: boolean;
      d?: boolean;
      g?: boolean;
      /** canvas öğesinin çizim komutları. */
      z?: CizimKomutu[];
      k: SayfaDugumu[];
    };
export interface SunucuYaniti {
  durum?: number;
  govde?: unknown;
  /** Gönderilen gövdeyi geri verir. */
  yanki?: boolean;
  sure?: number;
}
export interface JsIstegi {
  kod: string;
  html?: string;
  girdi?: string[];
  yerel?: Record<string, string>;
  sunucu?: Record<string, SunucuYaniti>;
  /** Web laboratuvarı: sayfa görüntüsü body öğesiyle başlar ve bütün nitelikleri taşır. */
  web?: { govde: Record<string, string>; baslik: string };
  /** `kod`, iz.ts ile hazırlanmıştır; her adımın durumu kaydedilir. */
  iz?: { modul: boolean };
}
/** Bir değer: metin, nesne numarası ya da fonksiyon adı. */
export type IzDegeri = { m?: string; r?: number; f?: string };
export interface IzNesnesi {
  no: number;
  tur: string;
  u: [string, IzDegeri][];
  /** Gösterilmeyen öğe sayısı. */
  fazla: number;
}
/** Bir deyim çalışmadan hemen önceki durum. */
export interface IzAdimi {
  /** Çalışacak satır; program ya da ana bölüm bittiyse null. */
  s: number | null;
  /** Çağrı yığını, en dıştan içe. */
  y: { ad: string; s: number }[];
  d: ({ ad: string; uzak: number; yok?: number } & IzDegeri)[];
  n: IzNesnesi[];
  /** Bekleyen zamanlayıcılar ve kalan süreleri. */
  z: { ad: string; ms: number }[];
  /** Kodu çalıştıran iş: ana program, mikro görev (Promise) ya da zamanlayıcı görevi. */
  evre: "ana" | "mikro" | "gorev";
  /** Bu ana kadar konsola yazılan satır sayısı. */
  c: number;
}
export interface JsOlayi {
  no: number;
  tur: "tikla" | "yaz" | "degisti" | "tus";
  deger?: string;
  tus?: string;
}
export type Bitis = "bitti" | "hata" | "sure" | "bellek" | "cikti" | "adim";
export interface Dinleyici {
  satir(tur: SatirTuru, metin: string): void;
}

const DOSYA = /^\/\/ === ([\w-]+\.js) ===[ \t]*$/;
/** `// === kasa.js ===` satırları metni dosyalara böler. İşaret yoksa tek dosya vardır. */
export function dosyalaraAyir(
  kod: string,
): { ad: string; kod: string; ilk: number }[] {
  const l = kod.split("\n");
  if (!l.some((s) => DOSYA.test(s))) return [{ ad: "ana.js", kod, ilk: 0 }];
  const out: { ad: string; s: string[]; ilk: number }[] = [];
  l.forEach((s, i) => {
    const m = DOSYA.exec(s);
    if (m) out.push({ ad: m[1] as string, s: [], ilk: i + 1 });
    else if (out.length) out.at(-1)?.s.push(s);
    else if (s.trim()) out.push({ ad: "ana.js", s: [s], ilk: i });
  });
  return out.map((d) => ({ ad: d.ad, kod: d.s.join("\n"), ilk: d.ilk }));
}
export const modulMu = (kod: string) =>
  /^\s*(?:import\s*(?:[\w{*"'])|export\s)/m.test(kod);

export class Oturum {
  private istek: JsIstegi;
  private d: Dinleyici;
  private ctx: QuickJSContext;
  private ic!: QuickJSHandle;
  private son = 0;
  private satirSayisi = 0;
  private karakter = 0;
  private dosyalar: ReturnType<typeof dosyalaraAyir>;
  /** Programı durduran neden; doluysa hiçbir kod yeniden çalıştırılmaz. */
  private sonuc: QuickJSHandle | null = null;
  bitis: Bitis | null = null;
  private bitti: Bitis | null = null;
  private uyarildi = false;
  hata: JsHatasi | null = null;
  readonly adimlar: IzAdimi[] = [];
  private evre: IzAdimi["evre"] = "ana";
  private yazilan = 0;
  private izBoyu = 0;

  constructor(motor: QuickJSWASMModule, istek: JsIstegi, d: Dinleyici) {
    this.istek = istek;
    this.d = d;
    this.dosyalar = dosyalaraAyir(istek.kod);
    const rt = motor.newRuntime({
      memoryLimitBytes: SINIR.bellek,
      maxStackSizeBytes: SINIR.yigin,
      interruptHandler: () => Date.now() > this.son,
    });
    rt.setModuleLoader(
      (ad) => {
        // Tarayıcıdaki kural: ./ ile başlamayan ad paket adı sayılır ve bulunamaz.
        if (ad.startsWith("?"))
          throw new TypeError(
            `Failed to resolve module specifier "${ad.slice(1)}". Relative references must start with "./"`,
          );
        const f = this.dosyalar.find((x) => x.ad === ad);
        if (!f) throw new Error(`'${ad}' adlı dosya yok`);
        return f.kod;
      },
      // Burada fırlatılan hatanın iletisi motorda kaybolur; kural bu yüzden yükleyicide denetlenir.
      (_, ad) => (ad.startsWith("./") ? ad.slice(2) : `?${ad}`),
    );
    this.ctx = rt.newContext();
    this.kur();
  }

  private kur() {
    const { ctx } = this;
    const girdi = [...(this.istek.girdi ?? [])];
    ctx
      .newFunction("__yaz", (t, m) => {
        this.yaz(ctx.getString(t) as SatirTuru, ctx.getString(m));
      })
      .consume((f) => ctx.setProp(ctx.global, "__yaz", f));
    ctx
      .newFunction("__oku", () => {
        const s = girdi.shift();
        return s === undefined ? ctx.undefined : ctx.newString(s);
      })
      .consume((f) => ctx.setProp(ctx.global, "__oku", f));
    if (this.istek.iz)
      ctx
        .newFunction("__iz", (m) => this.adimYaz(ctx.getString(m)))
        .consume((f) => ctx.setProp(ctx.global, "__iz", f));
    this.son = Date.now() + SINIR.kesintisizMs;
    this.ic = ctx.unwrapResult(ctx.evalCode(KONUK, "praxbyte.js"));
    const { html, yerel, sunucu, web } = this.istek;
    this.cagir(
      "hazirla",
      JSON.stringify({
        html,
        yerel,
        sunucu,
        ...(web
          ? { tam: true, govdeNitelik: web.govde, baslik: web.baslik }
          : {}),
      }),
    );
  }

  private yaz(tur: SatirTuru, metin: string) {
    if (this.bitis) return;
    this.satirSayisi += metin.split("\n").length;
    this.karakter += metin.length;
    if (this.satirSayisi > SINIR.satir || this.karakter > SINIR.karakter) {
      this.bitis = "cikti";
      // Sıradaki denetimde motor durur.
      this.son = 0;
      return;
    }
    this.yazilan++;
    this.d.satir(tur, metin);
  }
  private adimYaz(metin: string) {
    if (this.bitis && this.bitis !== "hata") return;
    this.izBoyu += metin.length;
    if (this.adimlar.length >= SINIR.adim || this.izBoyu > SINIR.adimKarakter) {
      this.bitis = "adim";
      this.son = 0;
      return;
    }
    this.adimlar.push({
      ...JSON.parse(metin),
      evre: this.evre,
      c: this.yazilan,
    });
  }
  /** Çalışan kod kalmayınca en dıştaki değişkenlerin son durumunu kaydeder. */
  private evreSonu(evre: IzAdimi["evre"]) {
    if (!this.istek.iz) return;
    // Araya adım girmediyse aynı durum iki kez yazılmaz.
    if (this.adimlar.at(-1)?.s === null) this.adimlar.pop();
    if (!this.bitis || this.bitis === "hata") {
      this.son = Date.now() + SINIR.kesintisizMs;
      this.cagir("izSon");
    }
    this.evre = evre;
  }

  private cagir(ad: string, veri?: string | number): unknown {
    const { ctx } = this;
    const f = ctx.getProp(this.ic, ad);
    const a =
      veri === undefined
        ? []
        : [
            typeof veri === "number"
              ? ctx.newNumber(veri)
              : ctx.newString(veri),
          ];
    const r = ctx.callFunction(f, ctx.undefined, ...a);
    f.dispose();
    for (const x of a) x.dispose();
    if (r.error) {
      this.yakala(r.error, false);
      return undefined;
    }
    return r.value.consume((h) => ctx.dump(h));
  }

  /** Hata nesnesini okur; dışarı yalnız ad, ileti ve yer çıkar. */
  private yakala(h: QuickJSHandle, yazimOlabilir: boolean) {
    const { ctx } = this;
    const al = (k: string) =>
      ctx.typeof(h) === "object"
        ? ctx.getProp(h, k).consume((x) => {
            const v = ctx.dump(x);
            return typeof v === "string" ? v : "";
          })
        : "";
    let ad = al("name");
    let ileti = al("message");
    const iz = al("stack");
    if (!ad) {
      const v = ctx.dump(h);
      ad = "";
      ileti = typeof v === "string" ? v : JSON.stringify(v);
    }
    h.dispose();
    if (this.bitis) return;
    if (ad === "InternalError" && /interrupted/.test(ileti)) {
      this.bitis = "sure";
      return;
    }
    if (ad === "InternalError" && /out of memory/.test(ileti)) {
      this.bitis = this.bitti = "bellek";
      return;
    }
    const yer = /(ogrenci|[\w-]+\.js):(\d+)(?::(\d+))?/.exec(
      iz.replace(/praxbyte\.js:\d+(:\d+)?/g, ""),
    );
    const f = this.dosyalar.find((x) => x.ad === yer?.[1]);
    let satir = yer ? Number(yer[2]) : null;
    let sutun = yer?.[3] ? Number(yer[3]) : null;
    // Motor, tanımsız adın yerini değil içinde bulunduğu işlevin başını bildirir; ad oradan sonra aranır.
    const yok = /^(\S+) is not defined$/.exec(ileti)?.[1];
    // undefined ya da null üstünden okunan özellikte de önceki bir deyimin satırı bildirilebilir.
    const ozellik =
      /^cannot (?:read|set) property '([A-Za-z_$][\w$]*)' of (?:undefined|null)/.exec(
        ileti,
      )?.[1];
    const aranan = yok ?? ozellik;
    if (aranan && satir !== null) {
      const l = (f?.kod ?? "").split("\n");
      const ara = new RegExp(
        `${yok ? `(?<![\\w$.'"])` : "\\.\\s*"}${aranan.replace(/\$/g, "\\$")}(?![\\w$])`,
      );
      const i = l.findIndex(
        (x, n) => n >= (satir as number) - 1 && ara.test(x),
      );
      if (i >= 0) {
        satir = i + 1;
        sutun = (ara.exec(l[i] as string)?.index ?? 0) + 1;
      }
    }
    // Motor async olmayan yerdeki await'i "noktalı virgül bekleniyor" diye bildirir; tarayıcının iletisi nedeni söyler.
    if (
      ad === "SyntaxError" &&
      /^expecting ';'/.test(ileti) &&
      satir !== null &&
      /\bawait\s/.test((f?.kod ?? "").split("\n")[satir - 1] ?? "")
    )
      ileti =
        "await is only valid in async functions and the top level bodies of modules";
    this.hata = {
      ad,
      ileti,
      dosya: this.dosyalar.length > 1 ? (f?.ad ?? null) : null,
      satir: satir === null ? null : satir + (f?.ilk ?? 0),
      // İzleme eklenen çağrılar sütunları kaydırır; satır doğrudur.
      sutun: this.istek.iz ? null : sutun,
      // Çalışırken fırlatılan SyntaxError (ör. JSON.parse) çağrı yolunda bir işlev adı taşır: "at parse (native)".
      yazim: yazimOlabilir && ad === "SyntaxError" && !!yer && !/\(/.test(iz),
    };
    this.bitis = "hata";
  }

  /** Bekleyen Promise işlerini bitirir; yakalanmayan ret programı durdurur. */
  private isler() {
    if (this.bitis) return;
    const r = this.ctx.runtime.executePendingJobs();
    if (r.error) this.yakala(r.error, false);
    else r.dispose();
    this.sonucaBak();
  }

  baslat() {
    const { ctx } = this;
    const ana = this.dosyalar.at(-1);
    if (!ana) return;
    const modul =
      this.istek.iz?.modul ?? (this.dosyalar.length > 1 || modulMu(ana.kod));
    this.son = Date.now() + SINIR.kesintisizMs;
    const r = ctx.evalCode(ana.kod, ana.ad, {
      type: modul ? "module" : "global",
    });
    if (r.error) {
      this.yakala(r.error, true);
      return;
    }
    this.sonuc = r.value;
    this.evreSonu("mikro");
    this.isler();
    this.evreSonu("mikro");
  }

  /**
   * Son satırın döndürdüğü Promise reddedildiyse (ör. `calistir();`) hata gösterilir. Motor, yakalanmayan bütün
   * retleri bildirmez; `.catch` kullanılmayan başka bir ret bu yüzden sessiz kalabilir.
   */
  private sonucaBak() {
    const s = this.sonuc;
    if (!s || this.bitis) return;
    const p = this.ctx.getPromiseState(s);
    if (p.type === "pending") return;
    this.sonuc = null;
    if (p.type === "rejected") {
      this.yakala(p.error, true);
      s.dispose();
    } else if ("notAPromise" in p && p.notAPromise) s.dispose();
    else {
      p.value.dispose();
      if (s.alive) s.dispose();
    }
  }

  /** Sıradaki zamanlayıcıya kalan süre; bekleyen yoksa null. */
  bekleme(): number | null {
    if (this.bitis) return null;
    const n = this.cagir("sonraki") as number;
    return n < 0 ? null : n;
  }
  /** Motorun saatini ilerletir ve vakti gelen bir zamanlayıcıyı çalıştırır. */
  zamanla(gecen: number) {
    if (this.bitis) return;
    this.son = Date.now() + SINIR.kesintisizMs;
    this.cagir("ilerle", gecen);
    this.evre = "gorev";
    this.cagir("zamanla");
    this.evre = "mikro";
    this.isler();
    this.evreSonu("mikro");
  }
  /** Olaydan önce geçen süreyi motorun saatine ekler. */
  gecir(ms: number) {
    if (!this.bitis) this.cagir("ilerle", ms);
  }
  olay(o: JsOlayi) {
    if (this.bitis) return;
    this.son = Date.now() + SINIR.kesintisizMs;
    this.cagir("olay", JSON.stringify(o));
    this.isler();
  }
  surum(): number {
    this.son = Date.now() + SINIR.kesintisizMs;
    return this.bitis && this.bitis !== "hata"
      ? 0
      : (this.cagir("surum") as number);
  }
  sayfa(): SayfaDugumu[] {
    this.son = Date.now() + SINIR.kesintisizMs;
    const s = this.cagir("sayfa");
    if (typeof s !== "string") return [];
    const { govde, kesik } = JSON.parse(s);
    if (kesik && !this.uyarildi) {
      this.uyarildi = true;
      this.d.satir(
        "uyari",
        "[laboratuvar] Sayfa ekrana sığmayacak kadar büyük: en çok 3000 öğe ve iç içe 100 kat gösterilir. Program öğelerin tamamıyla çalışmayı sürdürür.",
      );
    }
    return govde;
  }
  yerel(): Record<string, string> {
    this.son = Date.now() + SINIR.kesintisizMs;
    const s = this.cagir("yerel");
    return typeof s === "string" ? JSON.parse(s) : {};
  }
  kapat() {
    // Belleği tükenen motor temiz kapanmaz; işçiyle birlikte atılır.
    if (this.bitti === "bellek") return;
    try {
      this.sonuc?.dispose();
      this.ic.dispose();
      this.ctx.dispose();
      this.ctx.runtime.dispose();
    } catch {
      // Bellek sınırında kesilen motor temiz kapanmayabilir; işçi zaten atılır.
    }
  }
}

export interface JsSonucu {
  satirlar: { tur: SatirTuru; metin: string }[];
  bitis: Bitis;
  hata: JsHatasi | null;
  sayfa: SayfaDugumu[];
  yerel: Record<string, string>;
  adimlar: IzAdimi[];
}
/** Beklemeden sonuna kadar çalıştırır: zamanlayıcıların saati ileri alınır. Denetim araçları ve değerlendirme kullanır. */
export function sonunaKadar(
  motor: QuickJSWASMModule,
  istek: JsIstegi,
  olaylar: (o: Oturum) => void = () => {},
): JsSonucu {
  const satirlar: JsSonucu["satirlar"] = [];
  const o = new Oturum(motor, istek, {
    satir: (tur, metin) => satirlar.push({ tur, metin }),
  });
  try {
    o.baslat();
    let toplam = 0;
    const akit = () => {
      for (let i = 0; !o.bitis; i++) {
        const b = o.bekleme();
        if (b === null) break;
        toplam += b;
        if (toplam > SINIR.toplamMs || i > SINIR.zamanlayici) {
          o.bitis = "sure";
          break;
        }
        o.zamanla(b);
      }
    };
    akit();
    olaylar(o);
    akit();
    const durdu = o.bitis;
    const hata = o.hata;
    o.bitis = null;
    const sayfa = durdu && durdu !== "hata" ? [] : o.sayfa();
    const yerel = durdu && durdu !== "hata" ? {} : o.yerel();
    return {
      satirlar,
      bitis: durdu ?? "bitti",
      hata,
      sayfa,
      yerel,
      adimlar: o.adimlar,
    };
  } finally {
    o.kapat();
  }
}
