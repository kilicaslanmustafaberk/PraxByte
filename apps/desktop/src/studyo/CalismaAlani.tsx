import {
  type FormEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings, useSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type {
  CodeEditor,
  EditorModule,
  EditorOptions,
  EditorViewState,
} from "../editor/types";
import type { KodIstegi } from "../kodlab/KodLab";
import { useYardimBaglami } from "../ogretmen/baglam";
import { useSonYazim } from "../profile/sonYazim";
import { EditorHost } from "../prototype/EditorHost";
import { Splitter } from "../prototype/Splitter";
import { Icon } from "../ui/icons";
import { Agac, Kirli } from "./Agac";
import { Calistirici, type KosuBilgisi } from "./Calistirici";
import * as P from "./proje.ts";

/** Yazmaya ara verilince kaydedilir; taslak daha önce yazılır, çünkü yalnız kurtarma içindir. */
const KAYIT_MS = 1500;
const TASLAK_MS = 300;
const BOS_BILGI: KosuBilgisi = { calisiyor: false, hatalar: [], cikti: null };

interface Duzen {
  sol: number;
  alt: number;
  solAcik: boolean;
  altAcik: boolean;
}
const ILK_DUZEN: Duzen = { sol: 230, alt: 220, solAcik: true, altAcik: true };
const sinir = (n: unknown, enAz: number, enCok: number, yoksa: number) =>
  Number.isFinite(n) ? Math.min(enCok, Math.max(enAz, n as number)) : yoksa;
function duzenOku(anahtar: string): Duzen {
  try {
    const x = JSON.parse(localStorage.getItem(anahtar) ?? "{}");
    return {
      sol: sinir(x.sol, 160, 480, ILK_DUZEN.sol),
      alt: sinir(x.alt, 100, 600, ILK_DUZEN.alt),
      solAcik: x.solAcik !== false,
      altAcik: x.altAcik !== false,
    };
  } catch {
    return ILK_DUZEN;
  }
}

type Form = {
  is: "dosya" | "klasor" | "tasi" | "calisma";
  eski: string;
  deger: string;
  sorun: string;
};
const SORUN: Record<P.YolSorunu, string> = {
  bos: cev("Bir ad yaz."),
  gecersiz: cev(
    "Bu ad kullanılamaz. Harf, rakam, boşluk, nokta, tire ve alt çizgi kullan; klasörü / ile ayır.",
  ),
  var: cev("Bu adda bir dosya ya da klasör var."),
  derin: cev("Yol çok uzun ya da çok derin. En çok 6 düzey kullanılabilir."),
};

const kodu = (x: P.Calisma) =>
  x.dosyalar.find((d) => d.yol === x.etkin)?.kod ?? "";

/** Açık çalışma: araç çubuğu, dosya ağacı, sekmeler, editör ve çıktı. */
export function CalismaAlani(props: {
  profil: string;
  ilk: P.Calisma;
  onListe: () => void;
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  const { profil } = props;
  const [c, setC] = useState(props.ilk);
  /** Son durum; olaylar React çizimini beklemeden okur. */
  const son = useRef(c);
  /** Kaydedilmemiş metinler. */
  const metin = useRef<Record<string, string>>({});
  const [kirli, setKirli] = useState<ReadonlySet<string>>(new Set());
  const [kayit, setKayit] = useState<"tamam" | "bekliyor" | "olmadi">("tamam");
  const [form, setForm] = useState<Form | null>(null);
  const [silinen, setSilinen] = useState<{
    ad: string;
    dosyalar: P.Dosya[];
    klasorler: string[];
  } | null>(null);
  const [ileti, setIleti] = useState("");
  const [istek, setIstek] = useState<KodIstegi | null>(null);
  const [bilgi, setBilgi] = useState(BOS_BILGI);
  const [sekme, setSekme] = useState<"cikti" | "hatalar">("cikti");
  const [imlec, setImlec] = useState({ line: 1, column: 1 });
  const [modul, setModul] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState("");
  const [hazir, setHazir] = useState(false);
  const editor = useRef<CodeEditor | null>(null);
  const gorunumler = useRef(new Map<string, EditorViewState>());
  const zamanlar = useRef({ taslak: 0, kayit: 0 });
  const durdur = useRef<() => void>(() => {});
  const editorAyari = useSettings().settings.editor;
  const duzenAnahtari = `lab-duzen-${profil}/studyo`;
  const [duzen, setDuzen] = useState(() => duzenOku(duzenAnahtari));
  const duzenle = (y: Partial<Duzen>) => {
    const d = { ...duzen, ...y };
    d.sol = sinir(d.sol, 160, 480, ILK_DUZEN.sol);
    d.alt = sinir(d.alt, 100, 600, ILK_DUZEN.alt);
    setDuzen(d);
    try {
      localStorage.setItem(duzenAnahtari, JSON.stringify(d));
    } catch {
      // Yer yoksa düzen yalnız bu açılışta geçerlidir.
    }
  };
  const proje = c.tur === "proje";
  const dil = P.STUDYO_DILLERI[c.dil];

  /** Editördeki metni bekleyenlere alır. */
  const topla = () => {
    const { etkin, dosyalar } = son.current;
    const kod = editor.current?.getValue();
    if (kod === undefined) return;
    if (dosyalar.find((d) => d.yol === etkin)?.kod === kod)
      delete metin.current[etkin];
    else metin.current[etkin] = kod;
  };
  const kaydet = (degistir?: (c: P.Calisma) => P.Calisma): boolean => {
    window.clearTimeout(zamanlar.current.taslak);
    window.clearTimeout(zamanlar.current.kayit);
    topla();
    const var_ = Object.keys(metin.current).length > 0;
    if (!var_ && !degistir) return true;
    let y = var_ ? P.metinleriIsle(son.current, metin.current) : son.current;
    if (degistir) y = degistir(y);
    if (!P.calismaSakla(profil, y)) {
      // Metin ekranda ve taslakta durur; "Kaydedildi" yazılmaz.
      P.taslakYaz(profil, y.id, metin.current);
      setKayit("olmadi");
      return false;
    }
    P.taslakYaz(profil, y.id, {});
    metin.current = {};
    son.current = y;
    setC(y);
    setKirli(new Set());
    setKayit("tamam");
    return true;
  };
  const kaydetRef = useRef(kaydet);
  kaydetRef.current = kaydet;
  useSonYazim(
    () => kaydetRef.current(),
    () =>
      Object.entries(metin.current).map(([yol, kod]) => ({
        kimlik: `${P.AILE}-${profil}/${c.id}/${yol}`,
        ad: yol,
        metin: kod,
      })),
  );
  const yazildi = () => {
    topla();
    setKirli(new Set(Object.keys(metin.current)));
    setKayit("bekliyor");
    window.clearTimeout(zamanlar.current.taslak);
    window.clearTimeout(zamanlar.current.kayit);
    zamanlar.current = {
      taslak: window.setTimeout(
        () => P.taslakYaz(profil, son.current.id, metin.current),
        TASLAK_MS,
      ),
      kayit: window.setTimeout(() => kaydetRef.current(), KAYIT_MS),
    };
  };

  useEffect(() => {
    let canli = true;
    loadEditorModule("codemirror").then(
      (m) => canli && setModul(m),
      (e: unknown) =>
        canli && setEditorHatasi(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      canli = false;
    };
  }, []);
  useEffect(() => {
    if (hazir && editorAyari)
      editor.current?.configure(editorViewOptions(getSettings()));
  }, [hazir, editorAyari]);
  const secenekler = useCallback(
    (): EditorOptions => ({
      value: kodu(son.current),
      language: P.editorDili(son.current.etkin) ?? "html",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("Kod editörü. Ctrl+Enter programı çalıştırır."),
    }),
    [],
  );

  /** Yapıyı değiştirir ve gerekirse editöre yeni etkin dosyayı yükler. */
  const uygula = (f: (c: P.Calisma) => P.Calisma): boolean => {
    const once = son.current.etkin;
    const e = editor.current;
    if (e) gorunumler.current.set(once, e.getViewState());
    if (!kaydet(f)) return false;
    const y = son.current;
    if (e && (y.etkin !== once || e.getValue() !== kodu(y))) {
      e.setValue(kodu(y));
      void e.setLanguage(P.editorDili(y.etkin) ?? "html");
      const g = gorunumler.current.get(y.etkin);
      if (g) e.setViewState(g);
    }
    return true;
  };
  const ac = (yol: string) => {
    if (son.current.etkin === yol || uygula((x) => P.sekmeAc(x, yol)))
      editor.current?.focus();
  };
  const git = (yol: string, line: number, column = 1) => {
    if (!son.current.dosyalar.some((d) => d.yol === yol)) return;
    ac(yol);
    editor.current?.setCursor({ line, column });
    editor.current?.revealLine(line);
    editor.current?.focus();
  };
  const { hatalar } = bilgi;
  useEffect(() => {
    if (!hazir) return;
    editor.current?.setDiagnostics(
      hatalar
        .filter((h) => h.yol === c.etkin && h.satir !== null)
        .map((h) => ({
          line: h.satir as number,
          ...(h.sutun === null ? {} : { startColumn: h.sutun }),
          severity: h.tur === "hata" ? "error" : "warning",
          message: h.ileti,
        })),
    );
  }, [hazir, hatalar, c.etkin]);

  const calisir = P.calisabilir(c);
  const calistir = () => {
    if (!calisir || bilgi.calisiyor) return;
    kaydet();
    const x = P.metinleriIsle(son.current, metin.current);
    const giris = x.dosyalar.find((d) => d.yol === x.giris);
    if (!giris) return;
    const oteki = x.dosyalar.filter((d) => d !== giris);
    const kodMu = (d: P.Dosya) => dil.kod.test(d.yol);
    const sozluk = (l: P.Dosya[]) =>
      Object.fromEntries(l.map((d) => [d.yol, d.kod]));
    setSekme("cikti");
    if (!duzen.altAcik) duzenle({ altAcik: true });
    setIstek({
      kod: giris.kod,
      ad: giris.yol,
      girdi: [],
      moduller: sozluk(oteki.filter(kodMu)),
      dosyalar: sozluk(oteki.filter((d) => !kodMu(d))),
      izle: false,
    });
  };
  useLabKisayollari({
    calistir,
    durdur: () => durdur.current(),
    calisiyor: bilgi.calisiyor,
  });

  const formBitir = (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (form.is === "calisma") {
      const ad = form.deger.trim().slice(0, 60);
      if (!ad) return setForm({ ...form, sorun: SORUN.bos });
      if (uygula((x) => ({ ...x, ad }))) setForm(null);
      return;
    }
    const dolu = [
      ...c.dosyalar.map((d) => d.yol),
      // Klasör, içine dosya açılırken dolu sayılmaz.
      ...(form.is === "klasor" ? P.agac(c).map((s) => s.yol) : []),
    ].filter((y) => y !== form.eski && !y.startsWith(`${form.eski}/`));
    const r = P.yolDenetle(form.deger, dolu);
    if ("sorun" in r) return setForm({ ...form, sorun: SORUN[r.sorun] });
    const { yol } = r;
    if (form.is === "tasi" && yol.startsWith(`${form.eski}/`))
      return setForm({ ...form, sorun: SORUN.gecersiz });
    if (form.is === "dosya" && c.dosyalar.length >= P.DOSYA_EN_COK)
      return setForm({
        ...form,
        sorun: cev("Bir çalışmada en çok {0} dosya olabilir.", P.DOSYA_EN_COK),
      });
    if (
      uygula((x) =>
        form.is === "dosya"
          ? P.dosyaEkle(x, yol)
          : form.is === "klasor"
            ? { ...x, klasorler: [...new Set([...x.klasorler, yol])] }
            : P.tasi(x, form.eski, yol),
      )
    )
      setForm(null);
  };
  const sil = (s: P.AgacSatiri) => {
    if (!P.cikar(son.current, s.yol))
      return setIleti(
        cev(
          "“{0}” giriş dosyasını içeriyor ve silinemez. Önce başka bir dosyayı giriş yap.",
          s.ad,
        ),
      );
    topla();
    const once = P.metinleriIsle(son.current, metin.current);
    if (!uygula((x) => P.cikar(x, s.yol) ?? x)) return;
    const icinde = (y: string) => y === s.yol || y.startsWith(`${s.yol}/`);
    setSilinen({
      ad: s.ad,
      dosyalar: once.dosyalar.filter((d) => icinde(d.yol)),
      klasorler: P.agac(once)
        .filter((x) => x.tur === "klasor" && icinde(x.yol))
        .map((x) => x.yol),
    });
    setIleti(cev("“{0}” silindi.", s.ad));
  };
  const silmeyiGeriAl = () => {
    if (!silinen) return;
    const olmayan = silinen.dosyalar.filter(
      (d) =>
        "yol" in
        P.yolDenetle(
          d.yol,
          son.current.dosyalar.map((x) => x.yol),
        ),
    );
    if (
      uygula((x) => ({
        ...x,
        dosyalar: [...x.dosyalar, ...olmayan],
        klasorler: [...new Set([...x.klasorler, ...silinen.klasorler])],
      }))
    ) {
      setSilinen(null);
      setIleti(
        olmayan.length === silinen.dosyalar.length
          ? cev("“{0}” geri geldi.", silinen.ad)
          : cev(
              "Aynı adda yeni dosya olduğu için {0} dosya geri gelmedi.",
              silinen.dosyalar.length - olmayan.length,
            ),
      );
    }
  };

  const ilkHata = hatalar.find((h) => h.tur === "hata") ?? null;
  const { cikti } = bilgi;
  useYardimBaglami(
    () => ({
      yer: `studyo-${c.id}`,
      dil: c.dil,
      kod: () => editor.current?.getValue() ?? "",
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => ilkHata?.ileti ?? null,
      hataSatiri: () => (ilkHata?.yol === c.etkin ? ilkHata.satir : null),
      cikti: () => cikti,
    }),
    [c.id, c.dil, c.etkin, ilkHata, cikti],
  );

  const sekmeTusu = (e: KeyboardEvent, i: number) => {
    const n =
      e.key === "ArrowRight"
        ? i + 1
        : e.key === "ArrowLeft"
          ? i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? c.acik.length - 1
              : null;
    if (e.key === "Delete") {
      e.preventDefault();
      uygula((x) => P.sekmeKapat(x, c.acik[i] as string));
      return;
    }
    const yol = n === null ? undefined : c.acik.at(n % c.acik.length);
    if (!yol) return;
    e.preventDefault();
    uygula((x) => P.sekmeAc(x, yol));
    document.getElementById(`pb-st-sekme-${c.acik.indexOf(yol)}`)?.focus();
  };
  const adDugmesi = (is: Form["is"], ad: string, icon: "plus" | "file") => (
    <button
      type="button"
      className="pb-button pb-button-sade"
      onClick={() => setForm({ is, eski: "", deger: "", sorun: "" })}
    >
      <Icon name={icon} size={14} />
      {ad}
    </button>
  );
  const FORM_ADI: Record<Form["is"], string> = {
    dosya: cev(
      "Yeni dosyanın adı (klasör için: araclar/topla.{0})",
      dil.uzanti,
    ),
    klasor: cev("Yeni klasörün adı"),
    tasi: cev("Yeni ad ya da yol"),
    calisma: cev("Çalışmanın adı"),
  };
  const formu = form && (
    <form className="pb-st-form" onSubmit={formBitir}>
      <label htmlFor="pb-st-ad">{FORM_ADI[form.is]}</label>
      <input
        id="pb-st-ad"
        className="pb-input"
        // biome-ignore lint/a11y/noAutofocus: öğrenci bu alanı düğmeyle açtı
        autoFocus
        value={form.deger}
        maxLength={160}
        aria-invalid={!!form.sorun}
        aria-describedby={form.sorun ? "pb-st-sorun" : undefined}
        onChange={(e) => setForm({ ...form, deger: e.target.value, sorun: "" })}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          setForm(null);
        }}
      />
      {form.sorun && (
        <p id="pb-st-sorun" role="alert">
          {form.sorun}
        </p>
      )}
      <div>
        <button type="submit" className="pb-button">
          {cev("Tamam")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-sade"
          onClick={() => setForm(null)}
        >
          {cev("Vazgeç")}
        </button>
      </div>
    </form>
  );
  const agacAcik = proje && duzen.solAcik;
  const cik = (is: () => void) => {
    kaydet();
    is();
  };

  return (
    <Shell
      screen="editor"
      trail={[cev("Kod editörü"), cev("Kod Stüdyosu (deneysel)"), c.ad]}
      unsavedFiles={() => []}
      onBack={() => cik(props.onListe)}
      onTrail={(i) =>
        cik(i === 0 ? () => props.onNavigate("editor") : props.onListe)
      }
      backLabel={cev("Geri: çalışmalar")}
      onNavigate={(s) => cik(() => props.onNavigate(s))}
      onGecis={(run) => cik(() => void run())}
      status={
        <span className="pb-st-durum">
          <span data-state={kayit === "olmadi" ? "warn" : undefined}>
            {kayit === "tamam"
              ? cev("Kaydedildi")
              : kayit === "bekliyor"
                ? cev("Kaydediliyor…")
                : cev("Kaydedilemedi: yer yok ya da çalışma çok büyük")}
          </span>
          <span>{dil.ad}</span>
          <span>{cev("Satır {0}, sütun {1}", imlec.line, imlec.column)}</span>
          <span>{cev("Deneysel prototip")}</span>
        </span>
      }
    >
      <div
        className="pb-st"
        onKeyDownCapture={(e) => {
          if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          e.stopPropagation();
          calistir();
        }}
      >
        <div className="pb-st-ust">
          <h1>{c.ad}</h1>
          <button
            type="button"
            className="pb-button pb-button-sade"
            onClick={() =>
              setForm({ is: "calisma", eski: "", deger: c.ad, sorun: "" })
            }
          >
            {cev("Adını değiştir")}
          </button>
          <span className="pb-st-bosluk" />
          {!proje && (
            <button
              type="button"
              className="pb-button"
              title={cev(
                "Dosya ağacı açılır; yazdıkların olduğu gibi projeye geçer.",
              )}
              onClick={() => uygula((x) => ({ ...x, tur: "proje" }))}
            >
              {cev("Projeye dönüştür")}
            </button>
          )}
          {proje && (
            <button
              type="button"
              className="pb-icon-button"
              aria-pressed={duzen.solAcik}
              aria-label={cev("Dosyalar paneli")}
              title={cev("Dosyalar paneli")}
              onClick={() => duzenle({ solAcik: !duzen.solAcik })}
            >
              <Icon name="panelLeft" size={18} />
            </button>
          )}
          <button
            type="button"
            className="pb-icon-button"
            aria-pressed={duzen.altAcik}
            aria-label={cev("Çıktı paneli")}
            title={cev("Çıktı paneli")}
            onClick={() => duzenle({ altAcik: !duzen.altAcik })}
          >
            <Icon name="panelBottom" size={18} />
          </button>
          <button
            type="button"
            className="pb-button"
            disabled={!bilgi.calisiyor}
            title="Shift+F5"
            onClick={() => durdur.current()}
          >
            <Icon name="stop" size={15} />
            {cev("Durdur")}
          </button>
          <button
            type="button"
            className="pb-button pb-button-primary"
            disabled={!calisir || bilgi.calisiyor}
            title={cev("F5 ya da Ctrl+Enter")}
            onClick={calistir}
          >
            <Icon name="play" size={15} />
            {cev("Çalıştır")}
          </button>
        </div>
        {(ileti || !calisir || (form?.is === "calisma" && formu)) && (
          <div className="pb-st-haber">
            {form?.is === "calisma" && formu}
            {ileti && (
              <p role="status">
                {ileti}
                {silinen && (
                  <button
                    type="button"
                    className="pb-button"
                    onClick={silmeyiGeriAl}
                  >
                    {cev("Geri al")}
                  </button>
                )}
                <button
                  type="button"
                  className="pb-icon-button"
                  aria-label={cev("İletiyi kapat")}
                  title={cev("İletiyi kapat")}
                  onClick={() => {
                    setIleti("");
                    setSilinen(null);
                  }}
                >
                  <Icon name="close" size={14} />
                </button>
              </p>
            )}
            {!calisir && (
              <p>
                {cev(
                  "Bu prototip {0} projelerinde yalnız tek kod dosyasını çalıştırır. Dosyaları yazıp saklayabilirsin; birlikte derleme sonraki aşamada gelecek.",
                  dil.ad,
                )}
              </p>
            )}
          </div>
        )}
        <div
          className="pb-st-govde"
          style={{
            gridTemplateColumns: agacAcik
              ? `${duzen.sol}px 6px minmax(0, 1fr)`
              : "minmax(0, 1fr)",
          }}
        >
          {agacAcik && (
            <>
              <aside id="pb-st-sol" aria-label={cev("Dosyalar")}>
                <div className="pb-st-dugmeler">
                  {adDugmesi("dosya", cev("Yeni dosya"), "plus")}
                  {adDugmesi("klasor", cev("Yeni klasör"), "plus")}
                </div>
                {form && form.is !== "calisma" && formu}
                <Agac
                  c={c}
                  kirli={kirli}
                  onAc={ac}
                  onSil={sil}
                  onAdlandir={(s) =>
                    setForm({
                      is: "tasi",
                      eski: s.yol,
                      deger: s.yol,
                      sorun: "",
                    })
                  }
                />
                <div className="pb-st-dugmeler">
                  <button
                    type="button"
                    className="pb-button pb-button-sade"
                    title="F2"
                    onClick={() =>
                      setForm({
                        is: "tasi",
                        eski: c.etkin,
                        deger: c.etkin,
                        sorun: "",
                      })
                    }
                  >
                    {cev("Yeniden adlandır")}
                  </button>
                  {c.etkin !== c.giris && (
                    <>
                      {dil.kod.test(c.etkin) && (
                        <button
                          type="button"
                          className="pb-button pb-button-sade"
                          onClick={() =>
                            uygula((x) => ({ ...x, giris: x.etkin }))
                          }
                        >
                          {cev("Giriş dosyası yap")}
                        </button>
                      )}
                      <button
                        type="button"
                        className="pb-button pb-button-sade"
                        title="Delete"
                        onClick={() => {
                          const s = P.agac(c).find((x) => x.yol === c.etkin);
                          if (s) sil(s);
                        }}
                      >
                        {cev("Dosyayı sil")}
                      </button>
                    </>
                  )}
                </div>
              </aside>
              <Splitter
                orientation="vertical"
                label={cev("Dosyalar panelinin genişliği")}
                controls="pb-st-sol"
                value={duzen.sol}
                min={160}
                max={480}
                panelSide="before"
                onChange={(sol) => duzenle({ sol })}
              />
            </>
          )}
          <div
            className="pb-st-orta"
            style={{
              gridTemplateRows: `${proje ? "auto " : ""}minmax(80px, 1fr)${duzen.altAcik ? ` 6px minmax(80px, ${duzen.alt}px)` : ""}`,
            }}
          >
            {proje && (
              <div
                className="pb-st-sekmeler"
                role="tablist"
                aria-label={cev("Açık dosyalar")}
              >
                {c.acik.map((yol, i) => (
                  <div key={yol} data-etkin={yol === c.etkin || undefined}>
                    <button
                      type="button"
                      role="tab"
                      id={`pb-st-sekme-${i}`}
                      aria-selected={yol === c.etkin}
                      aria-controls="pb-st-editor"
                      tabIndex={yol === c.etkin ? 0 : -1}
                      title={yol}
                      onClick={() => ac(yol)}
                      onKeyDown={(e) => sekmeTusu(e, i)}
                    >
                      {yol.slice(yol.lastIndexOf("/") + 1)}
                      {kirli.has(yol) && <Kirli />}
                    </button>
                    {c.acik.length > 1 && (
                      <button
                        type="button"
                        tabIndex={-1}
                        aria-label={cev("{0} sekmesini kapat", yol)}
                        title={cev("Sekmeyi kapat (Delete)")}
                        onClick={() => uygula((x) => P.sekmeKapat(x, yol))}
                      >
                        <Icon name="close" size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div
              id="pb-st-editor"
              className="pb-st-editor"
              {...(proje ? { role: "tabpanel", "aria-label": c.etkin } : {})}
            >
              {editorHatasi ? (
                <p className="pb-notice">{editorHatasi}</p>
              ) : modul ? (
                <EditorHost
                  module={modul}
                  generation={0}
                  initialOptions={secenekler}
                  events={{
                    onChange: yazildi,
                    onCursorChange: setImlec,
                  }}
                  onReady={(e) => {
                    editor.current = e;
                    setHazir(true);
                  }}
                  onDisposed={() => {
                    editor.current = null;
                    setHazir(false);
                  }}
                  onError={setEditorHatasi}
                />
              ) : (
                <p role="status">{cev("Editör yükleniyor…")}</p>
              )}
            </div>
            {duzen.altAcik && (
              <Splitter
                orientation="horizontal"
                label={cev("Çıktı panelinin yüksekliği")}
                controls="pb-st-alt"
                value={duzen.alt}
                min={100}
                max={600}
                panelSide="after"
                onChange={(alt) => duzenle({ alt })}
              />
            )}
            {/* Panel gizliyken de çalışan program ve çıktısı korunur. */}
            <section
              id="pb-st-alt"
              className="pb-st-alt"
              aria-label={cev("Çıktı ve hatalar")}
              hidden={!duzen.altAcik}
            >
              <div className="pb-st-altsekme" role="tablist">
                {(
                  [
                    ["cikti", cev("Çıktı")],
                    ["hatalar", cev("Hatalar ({0})", hatalar.length)],
                  ] as const
                ).map(([k, ad]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    id={`pb-st-alt-${k}`}
                    aria-selected={sekme === k}
                    aria-controls={`pb-st-panel-${k}`}
                    tabIndex={sekme === k ? 0 : -1}
                    onClick={() => setSekme(k)}
                    onKeyDown={(e) => {
                      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
                        return;
                      const y = k === "cikti" ? "hatalar" : "cikti";
                      setSekme(y);
                      document.getElementById(`pb-st-alt-${y}`)?.focus();
                    }}
                  >
                    {ad}
                  </button>
                ))}
              </div>
              <div
                role="tabpanel"
                id="pb-st-panel-cikti"
                aria-labelledby="pb-st-alt-cikti"
                hidden={sekme !== "cikti"}
              >
                <Calistirici
                  dil={c.dil}
                  istek={istek}
                  durdur={durdur}
                  onBilgi={setBilgi}
                  onGit={git}
                  onDers={(d) => cik(() => props.onDers(d))}
                />
              </div>
              <div
                role="tabpanel"
                id="pb-st-panel-hatalar"
                aria-labelledby="pb-st-alt-hatalar"
                hidden={sekme !== "hatalar"}
              >
                {hatalar.length === 0 ? (
                  <p>
                    {istek
                      ? cev("Son çalıştırmada hata ya da uyarı yok.")
                      : cev("Programı çalıştırınca hatalar burada listelenir.")}
                  </p>
                ) : (
                  <ul className="pb-st-hatalar">
                    {hatalar.map((h) => (
                      <li
                        key={`${h.yol}:${h.satir}:${h.sutun}:${h.ileti}`}
                        data-tur={h.tur}
                      >
                        <strong>
                          {h.tur === "hata" ? cev("Hata") : cev("Uyarı")}
                        </strong>
                        <code lang="en">{h.ileti}</code>
                        {h.satir !== null && (
                          <button
                            type="button"
                            className="pb-metin-dugme"
                            onClick={() =>
                              git(h.yol, h.satir as number, h.sutun ?? 1)
                            }
                          >
                            {cev("{0}, satır {1}", h.yol, h.satir)}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </Shell>
  );
}
