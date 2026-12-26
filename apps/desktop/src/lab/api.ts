import { hataMetni } from "../app/hataMetni";
import { IN_TAURI } from "../app/platform";
import { cev } from "../dil/index.ts";
import type { SessionKey } from "../profile/api";
import { LabTutarlilik } from "./tutarlilik.ts";
import type {
  BellekAraligi,
  LabAcildi,
  LabHata,
  LabKomut,
  LabOlay,
  LabVeri,
  LabYanit,
} from "./types.ts";

export type * from "./types.ts";

/**
 * Gerçek 8086 laboratuvarı servis katmanı (0.6C.14G). Arayüz bileşenleri yalnız bu sınıfı
 * kullanır. Rust tarafı oturumu, profil oturumunu ve sürümleri ayrıca doğrular; bu katman eski
 * oturum, eski nesil ve eski kaynak sürümünden gelen sonuçları arayüze ulaştırmaz.
 *
 * Tauri dışında (tarayıcı önizlemesi, sınamalar) laboratuvar yoktur: her istek
 * `kullanilamaz` hatasıyla reddedilir, başarılıymış gibi davranılmaz.
 */

const OLAY_ADI = "pb-lab-olay";

function kullanilamaz(): LabHata {
  return {
    tur: "kullanilamaz",
    mesaj: cev(
      "Gerçek 8086 laboratuvarı yalnız masaüstü uygulamasında kullanılabilir.",
    ),
  };
}

function hataya(e: unknown): LabHata {
  if (e && typeof e === "object" && "tur" in e && "mesaj" in e)
    return e as LabHata;
  return { tur: "sistem", mesaj: hataMetni(e) };
}

async function cagir<T>(
  komut: string,
  args: Record<string, unknown>,
): Promise<T> {
  if (!IN_TAURI) throw kullanilamaz();
  const { invoke } = await import("@tauri-apps/api/core");
  try {
    return await invoke<T>(komut, args);
  } catch (e) {
    throw hataya(e);
  }
}

export interface LabDinleyici {
  /** Kabul edilen her olay (eski oturum, eski nesil ve tekrar eden olaylar elenmiş). */
  olay?: (o: LabOlay) => void;
  /** Olay kaçtığında güncel görünüm yeniden okundu. */
  yenidenOkundu?: (y: LabYanit) => void;
  /** Oturum kullanılamaz oldu (işlemci hatası, profil değişimi). */
  oturumKapandi?: (h: LabHata) => void;
}

export class LabServisi {
  private readonly t = new LabTutarlilik();
  private profil: SessionKey | null = null;
  private dinlemeBitir: (() => void) | null = null;
  private surumSayaci = 0;
  sinirlar: Pick<LabAcildi, "bellekOkumaEnCok" | "yiginSozcukEnCok"> | null =
    null;

  get oturum(): number | null {
    return this.t.oturum;
  }

  /** Laboratuvarı açar ve olaylara abone olur. Açık oturum varsa Rust onu kapatır. */
  async ac(profil: SessionKey, d: LabDinleyici = {}): Promise<LabAcildi> {
    await this.dinlemeyiBitir();
    if (!IN_TAURI) throw kullanilamaz();
    const { listen } = await import("@tauri-apps/api/event");
    // Abonelik açılıştan önce kurulur; oturum bilinmeden gelen olaylar zaten atılır.
    const bitir = await listen<LabOlay>(OLAY_ADI, (e) =>
      this.olayIsle(e.payload, d),
    );
    try {
      const a = await cagir<LabAcildi>("lab_open", { session: profil });
      this.profil = profil;
      this.t.oturumAyarla(a.oturum);
      this.sinirlar = {
        bellekOkumaEnCok: a.bellekOkumaEnCok,
        yiginSozcukEnCok: a.yiginSozcukEnCok,
      };
      this.dinlemeBitir = bitir;
      return a;
    } catch (e) {
      bitir();
      throw e;
    }
  }

  async kapat(): Promise<void> {
    const id = this.t.oturum;
    this.t.oturumAyarla(null);
    await this.dinlemeyiBitir();
    if (id !== null) {
      try {
        await cagir<void>("lab_close", { oturum: id });
      } catch (e) {
        // Oturum zaten kapanmışsa (profil değişimi, işlemci hatası) sorun yok.
        if ((e as LabHata).tur !== "eskiOturum") throw e;
      }
    }
  }

  private async dinlemeyiBitir() {
    const b = this.dinlemeBitir;
    this.dinlemeBitir = null;
    b?.();
  }

  private olayIsle(o: LabOlay, d: LabDinleyici) {
    const k = this.t.olay(o);
    if (!k.kabul) return;
    d.olay?.(o);
    if (o.asama === "hata") {
      d.oturumKapandi?.({
        tur: "islemciHatasi",
        mesaj: cev("Laboratuvar oturumu beklenmedik bir hatayla durdu."),
      });
      return;
    }
    if (k.yenidenOku) {
      this.komut({ tur: "registers" }).then(
        (y) => d.yenidenOkundu?.(y),
        () => {},
      );
    }
  }

  /** Ham komut. Eski oturum ya da eski kaynak sürümünden gelen yanıt `eskiSonuc` ile reddedilir. */
  async komut(k: LabKomut): Promise<LabYanit> {
    const id = this.t.oturum;
    if (id === null || this.profil === null) {
      throw {
        tur: "eskiOturum",
        mesaj: cev("Laboratuvar açık değil."),
      } satisfies LabHata;
    }
    const derleme = k.tur === "assemble";
    const y = await cagir<LabYanit>("lab_command", {
      session: this.profil,
      oturum: id,
      komut: k,
    });
    if (!this.t.yanit(y, derleme)) {
      throw {
        tur: "eskiSonuc",
        mesaj: cev("Yanıt eski bir oturuma ya da kaynak sürümüne ait; atıldı."),
      } satisfies LabHata;
    }
    return y;
  }

  /** Kaynağı derler; her çağrı yeni bir sürüm numarası alır, yalnız en sonuncunun yanıtı kabul edilir. */
  derle(kaynak: string): Promise<LabYanit> {
    this.surumSayaci += 1;
    const surum = this.t.derlemeIstendi(this.surumSayaci);
    return this.komut({ tur: "assemble", kaynak, surum });
  }

  calistir = () => this.komut({ tur: "run" });
  duraklat = () => this.komut({ tur: "pause" });
  devam = () => this.komut({ tur: "continue" });
  durdur = () => this.komut({ tur: "stop" });
  sifirla = () => this.komut({ tur: "reset" });
  stepInto = () => this.komut({ tur: "stepInto" });
  stepOver = () => this.komut({ tur: "stepOver" });
  stepBack = () => this.komut({ tur: "stepBack" });
  kesmeNoktasi = (satir: number, acik: boolean) =>
    this.komut({ tur: "breakpoint", satir, acik });
  imleceKadar = (satir: number) => this.komut({ tur: "runToCursor", satir });
  yazmaclar = () => this.komut({ tur: "registers" });
  bayraklar = () => this.komut({ tur: "flags" });
  bellek = (a: BellekAraligi) => this.komut({ tur: "memory", ...a });
  yigin = (sozcuk: number) => this.komut({ tur: "stack", sozcuk });
  portOlaylari = (baslangic = 0) =>
    this.komut({ tur: "portEvents", baslangic });
  portIslemleri = (baslangic = 0) => this.komut({ tur: "portOps", baslangic });
  /** Geçmişten `baslangic` adım numarasından en çok `adet` (≤ 200) kayıt. */
  gecmis = (baslangic: number, adet: number) =>
    this.komut({ tur: "history", baslangic, adet });
  portGirdisi = (port: number, baytlar: number[]) =>
    this.komut({ tur: "portInput", port, baytlar });
  satirEslesmesi = () => this.komut({ tur: "sourceMap" });
}

/** Yanıt verisini beklenen türe daraltır; tür uyuşmazsa hata atar. */
export function veri<T extends LabVeri["tur"]>(
  y: LabYanit,
  tur: T,
): Extract<LabVeri, { tur: T }> {
  if (y.veri.tur !== tur) {
    throw {
      tur: "sistem",
      mesaj: cev("Beklenmeyen yanıt: {0}", y.veri.tur),
    } satisfies LabHata;
  }
  return y.veri as Extract<LabVeri, { tur: T }>;
}
