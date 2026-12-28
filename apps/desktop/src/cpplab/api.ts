import { hataMetni } from "../app/hataMetni";
import { IN_TAURI } from "../app/platform";
import { cev } from "../dil/index.ts";
import type { SessionKey } from "../profile/api";
import { CppTutarlilik } from "./tutarlilik.ts";
import type {
  CalismaSonucu,
  CppHata,
  CppOlay,
  DerlemeSonucu,
  DosyaDerlemeSonucu,
  PaketDurumu,
  SabitOrnek,
} from "./types.ts";

export type * from "./types.ts";

/**
 * C++ laboratuvarı servis katmanı (0.7.3A; arayüz 0.7.3B). Güvenlik kabulüne kadar Rust
 * yalnız PraxByte'ın sabit örneklerini derler; başka kaynak `kapali` hatasıyla reddedilir.
 *
 * Tauri dışında (tarayıcı önizlemesi, sınamalar) C++ laboratuvarı yoktur: her istek
 * `kullanilamaz` hatasıyla reddedilir, başarılıymış gibi davranılmaz.
 */

const OLAY_ADI = "pb-cpp-olay";
const AKIS_ADI = "pb-cpp-akis";

/** 0.7.3F: etkileşimli çalıştırmanın canlı olayı. `veri` ham UTF-8 baytlarıdır. */
export interface CppAkis {
  oturum: number;
  tur: "cikti" | "hata" | "bekliyor" | "suruyor" | "girdiSiniri";
  veri: number[];
}

function kullanilamaz(): CppHata {
  return {
    tur: "kullanilamaz",
    mesaj: cev(
      "C++ laboratuvarı yalnız masaüstü uygulamasında kullanılabilir.",
    ),
  };
}

function hataya(e: unknown): CppHata {
  if (e && typeof e === "object" && "tur" in e && "mesaj" in e)
    return e as CppHata;
  return { tur: "sistem", mesaj: hataMetni(e) };
}

async function cagir<T>(
  komut: string,
  args: Record<string, unknown> = {},
): Promise<T> {
  if (!IN_TAURI) throw kullanilamaz();
  const { invoke } = await import("@tauri-apps/api/core");
  try {
    return await invoke<T>(komut, args);
  } catch (e) {
    throw hataya(e);
  }
}

function eskiSonuc(): CppHata {
  return {
    tur: "eskiSonuc",
    mesaj: cev(
      "Yanıt eski bir oturuma ya da daha eski bir isteğe ait; atıldı.",
    ),
  };
}

export class CppServisi {
  private acilis: Promise<CppHata | null> | null = null;
  private donem = 0;
  private readonly t = new CppTutarlilik();
  private profil: SessionKey | null = null;
  private dinlemeBitir: (() => void) | null = null;
  private sonDerleme: number | null = null;

  get oturum(): number | null {
    return this.t.oturum;
  }

  /** Paket durumu; oturum açmaz, süreç başlatmaz. */
  durum(): Promise<PaketDurumu> {
    return cagir<PaketDurumu>("cpp_durum");
  }

  /** İzinli sabit örnekler; oturum açmaz, süreç başlatmaz (0.7.3B). */
  ornekler(): Promise<SabitOrnek[]> {
    return cagir<SabitOrnek[]>("cpp_ornekler");
  }

  /** Oturum açar (paket tam doğrulanır) ve olaylara abone olur. */
  ac(profil: SessionKey, olay?: (o: CppOlay) => void): Promise<CppHata | null> {
    const a = this.oturumAc(profil, olay);
    this.acilis = a;
    return a;
  }
  private async oturumAc(
    profil: SessionKey,
    olay?: (o: CppOlay) => void,
  ): Promise<CppHata | null> {
    const donem = ++this.donem;
    await this.dinlemeyiBitir();
    if (!IN_TAURI) throw kullanilamaz();
    const { listen } = await import("@tauri-apps/api/event");
    // Abonelik açılıştan önce kurulur; oturum bilinmeden gelen olaylar atılır.
    const bitir = await listen<CppOlay>(OLAY_ADI, (e) => {
      if (donem === this.donem && this.t.olay(e.payload)) olay?.(e.payload);
    });
    try {
      if (donem !== this.donem) throw eskiSonuc();
      const [id, yerelHata] = await cagir<[number, CppHata | null]>("cpp_ac", {
        session: profil,
      });
      if (donem !== this.donem) {
        await cagir<void>("cpp_kapat", { oturum: id }).catch(() => {});
        throw eskiSonuc();
      }
      this.profil = profil;
      this.sonDerleme = null;
      this.t.oturumAyarla(id);
      this.dinlemeBitir = bitir;
      return yerelHata;
    } catch (e) {
      bitir();
      throw e;
    }
  }

  async kapat(): Promise<void> {
    ++this.donem;
    this.acilis = null;
    const id = this.t.oturum;
    this.t.oturumAyarla(null);
    this.profil = null;
    this.sonDerleme = null;
    await this.dinlemeyiBitir();
    if (id !== null) {
      try {
        await cagir<void>("cpp_kapat", { oturum: id });
      } catch (e) {
        // Oturum zaten kapanmışsa (profil değişimi) sorun yok.
        if ((e as CppHata).tur !== "eskiOturum") throw e;
      }
    }
  }

  private async dinlemeyiBitir() {
    const b = this.dinlemeBitir;
    this.dinlemeBitir = null;
    b?.();
  }

  private acik(): { id: number; profil: SessionKey } {
    const id = this.t.oturum;
    if (id === null || this.profil === null) {
      throw {
        tur: "eskiOturum",
        mesaj: cev("C++ laboratuvarı açık değil."),
      } satisfies CppHata;
    }
    return { id, profil: this.profil };
  }

  async derle(kaynak: string): Promise<DerlemeSonucu> {
    const { id, profil } = this.acik();
    const s = await cagir<DerlemeSonucu>("cpp_derle", {
      session: profil,
      oturum: id,
      kaynak,
    });
    if (!this.t.yanit(s)) throw eskiSonuc();
    this.sonDerleme = s.basarili ? s.istek : null;
    return s;
  }

  /** C programını C17 olarak derler (0.9.7); çalıştırma `calistir` iledir. */
  cDerle = (kaynak: string) => this.metinDerle("c_derle", kaynak);
  /** Arduino kitaplığıyla birleştirilmiş taslağı derler (0.9.7). */
  arduinoDerle = (kaynak: string) => this.metinDerle("arduino_derle", kaynak);
  /**
   * Kayıt çağrıları eklenmiş C++ metnini derler (0.9.9). Metin olarak öğrenci programı derleyen komut aynıdır;
   * yalıtım ve sınırlar değişmez.
   */
  izlemeDerle = (kaynak: string) => this.metinDerle("arduino_derle", kaynak);
  private async metinDerle(
    komut: string,
    kaynak: string,
  ): Promise<DerlemeSonucu> {
    // Paket denetimi sürerken "Çalıştır"a basılabilir; açılış beklenir, olmazsa asıl nedeni gösterilir.
    await this.acilis;
    const { id, profil } = this.acik();
    this.sonDerleme = null;
    const s = await cagir<DerlemeSonucu>(komut, {
      session: profil,
      oturum: id,
      kaynak,
    });
    if (!this.t.yanit(s)) throw eskiSonuc();
    this.sonDerleme = s.basarili ? s.istek : null;
    return s;
  }

  /**
   * Kaydedilmiş dosyayı derler (0.7.7B). Metin gönderilmez; Rust onu etkin profilin kaydından
   * bu sürümle okur. Güvenlik kabulüne kadar Rust her isteği `kapali` hatasıyla reddeder.
   */
  async dosyaDerle(
    belge: string,
    revizyon: number,
  ): Promise<DosyaDerlemeSonucu> {
    const { id, profil } = this.acik();
    const s = await cagir<DosyaDerlemeSonucu>("cpp_dosya_derle", {
      session: profil,
      oturum: id,
      belge,
      revizyon,
    });
    if (!this.t.yanit(s)) throw eskiSonuc();
    this.sonDerleme = s.basarili ? s.istek : null;
    return s;
  }

  /**
   * Son başarılı derlemenin programını çalıştırır. `canli` verilirse çalıştırma etkileşimlidir
   * (0.7.3F): `girdi` ilk parça olarak gider, sonrası `girdiGonder` ile; çıktı canlı gelir.
   */
  async calistir(
    girdi = "",
    canli?: (a: CppAkis) => void,
  ): Promise<CalismaSonucu> {
    const { id, profil } = this.acik();
    if (this.sonDerleme === null) {
      throw {
        tur: "derlemeYok",
        mesaj: cev("Çalıştırmadan önce kod başarıyla derlenmelidir."),
      } satisfies CppHata;
    }
    let bitir: (() => void) | null = null;
    if (canli) {
      const { listen } = await import("@tauri-apps/api/event");
      const donem = this.donem;
      bitir = await listen<CppAkis>(AKIS_ADI, (e) => {
        if (donem === this.donem && e.payload.oturum === id) canli(e.payload);
      });
    }
    try {
      const s = await cagir<CalismaSonucu>("cpp_calistir", {
        session: profil,
        oturum: id,
        derleme: this.sonDerleme,
        girdi,
        etkilesimli: !!canli,
      });
      if (!this.t.yanit(s)) throw eskiSonuc();
      return s;
    } finally {
      bitir?.();
    }
  }

  /** Süren etkileşimli programa girdi gönderir; `null` girdiyi kapatır (dosya sonu). */
  async girdiGonder(istek: number, metin: string | null): Promise<boolean> {
    const { id } = this.acik();
    return cagir<boolean>("cpp_girdi", { oturum: id, istek, metin });
  }

  /** Süren işi durdurur; iş zaten bittiyse false döner. */
  async iptal(istek: number): Promise<boolean> {
    const { id } = this.acik();
    return cagir<boolean>("cpp_iptal", { oturum: id, istek });
  }
}
