import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGecmisState } from "../app/gecmis";
import { hataMetni } from "../app/hataMetni";
import { useLabKisayollari } from "../app/labKisayol";
import { type Screen, Shell } from "../app/Shell";
import { editorViewOptions } from "../app/settings";
import { getSettings, useSettings } from "../app/settingsStore";
import { cev } from "../dil";
import { loadEditorModule } from "../editor/loadEditor";
import type { CodeEditor, EditorModule, EditorOptions } from "../editor/types";
import { DuzenDugmeleri, EditorAyirici, useLabDuzeni } from "../kodlab/Duzen";
import { CATALOG, type LessonMeta } from "../lessons/catalog";
import { modullereAyir } from "../lessons/egitimler";
import { hataSay } from "../lessons/hataSayaci";
import { useYardimBaglami } from "../ogretmen/baglam";
import { dosyaMetni, useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { readSession, writeSession } from "../session";
import { Icon } from "../ui/icons";
import { jsBicimle } from "../weblab/bicimle.ts";
import { jsHatasi } from "./hataAciklama";
import { Izleyici } from "./Izleyici";
import { Konsol, KosuSayfasi, useJsKosu } from "./Kosu";
import * as K from "./kayit";
import type { JsIstegi } from "./motor/motor";
import { NeGercek } from "./NeGercek";
import { tasinanOrnek } from "./tasi";

const YER = "praxbyte.jslab";
type Sekme = "cikti" | "adim" | "html" | "girdi" | "yerel";
const SEKMELER: [Sekme, string][] = [
  ["cikti", cev("Çıktı")],
  ["adim", cev("Adımlar")],
  ["html", cev("Sayfa (HTML)")],
  ["girdi", cev("Girdi")],
  ["yerel", cev("Yerel kayıt")],
];
const ILK_KOD = `let toplam = 0;

for (let i = 1; i <= 5; i++) {
    toplam += i;
}

console.log(toplam);
`;
const yeniDosya = (ad: string, ek: Partial<K.JsDosyasi> = {}): K.JsDosyasi => ({
  kod: "",
  html: "",
  girdi: "",
  yerel: {},
  ...ek,
  id: K.yeniKimlik(),
  ad,
  zaman: Date.now(),
});

/** Açılış dosyası: dersten taşınan örnek, son açık dosya ya da ilk örnek. */
function acilis(profil: string): { liste: K.JsDosyasi[]; acik: string } {
  const liste = K.dosyalar(profil);
  const t = tasinanOrnek();
  if (t) {
    const ayni = liste.find((d) => d.kod === t.kod && d.html === t.html);
    if (ayni) return { liste, acik: ayni.id };
    const d = yeniDosya(
      K.bosAd(
        t.ad,
        liste.map((x) => x.ad),
      ),
      { kod: t.kod, html: t.html, girdi: t.girdi },
    );
    K.sakla(profil, d);
    return { liste: [d, ...liste], acik: d.id };
  }
  const son = readSession<string>(YER);
  const d = liste.find((x) => x.id === son) ?? liste[0];
  if (d) return { liste, acik: d.id };
  const ilk = yeniDosya("ilk-deneme", { kod: ILK_KOD });
  K.sakla(profil, ilk);
  return { liste: [ilk], acik: ilk.id };
}

/** JavaScript laboratuvarı (0.9.5): öğrencinin kodu yalıtılmış bir motorda çalışır (motor/motor.ts). */
export default function JsEkrani(props: {
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}) {
  // Profil ekran açıkken değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const duzen = useLabDuzeni(profil, "jslab");
  const editorAyari = useSettings().settings.editor;
  const [ilk] = useState(() => acilis(profil));
  const [liste, setListe] = useState(ilk.liste);
  const [acikId, setAcik] = useState(ilk.acik);
  const acik = liste.find((d) => d.id === acikId) ?? liste[0];
  const [form, setForm] = useState<{
    is: "yeni" | "ad" | "kopya";
    ad: string;
  } | null>(null);
  const [silinecek, setSilinecek] = useState(false);
  const [uyari, setUyari] = useState("");
  const [sekme, setSekme] = useGecmisState<Sekme>("js-lab-sekme", "cikti");
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [hazir, setHazir] = useState(false);
  const editor = useRef<CodeEditor | null>(null);
  const zaman = useRef(0);
  const kosu = useJsKosu();
  const [iz, setIz] = useState<JsIstegi | null>(null);
  const izSatiri = useCallback((satir: number | null) => {
    editor.current?.highlightLine(satir);
    if (satir) editor.current?.revealLine(satir);
  }, []);
  const { d } = kosu;
  const acikRef = useRef(acik);
  acikRef.current = acik;

  const bekleyenDosyalar = useRef(new Map<string, K.JsDosyasi>());
  const sakla = useCallback(
    (yeni: K.JsDosyasi, damga = true) => {
      // Yeniden denemede zaman değişmez; profil dosyasının onayladığı metinle aynı kalmalıdır.
      const y = damga ? { ...yeni, zaman: Date.now() } : yeni;
      setListe((l) =>
        l.some((x) => x.id === y.id)
          ? l.map((x) => (x.id === y.id ? y : x))
          : [y, ...l],
      );
      const oldu = K.sakla(profil, y);
      if (oldu) bekleyenDosyalar.current.delete(y.id);
      else bekleyenDosyalar.current.set(y.id, y);
      setUyari(
        oldu
          ? ""
          : cev(
              "Dosya kaydedilemedi. En çok {0} dosya saklanır; kullanmadığın bir dosyayı sil ya da kodu kısalt.",
              K.DOSYA_EN_COK,
            ),
      );
      return oldu;
    },
    [profil],
  );
  /** Editördeki son metni kaydeder; ekran değişmeden ve çalıştırmadan önce çağrılır. */
  const yazdir = useCallback((): K.JsDosyasi | undefined => {
    window.clearTimeout(zaman.current);
    const a = acikRef.current;
    const kod = editor.current?.getValue();
    if (!a || kod === undefined || kod === a.kod) return a;
    const y = { ...a, kod };
    sakla(y);
    return y;
  }, [sakla]);
  useSonYazim(
    () => {
      // Bellekteki metin editörle aynı olsa bile başarısız yazımı yeniden dene.
      const onceki = [...bekleyenDosyalar.current.values()];
      yazdir();
      for (const dosya of onceki)
        if (bekleyenDosyalar.current.get(dosya.id) === dosya)
          sakla(dosya, false);
      return bekleyenDosyalar.current.size === 0;
    },
    () =>
      [...bekleyenDosyalar.current.values()].map((x) => ({
        kimlik: `js-kayit-${profil}/${x.id}`,
        ad: x.ad,
        metin: dosyaMetni(x),
      })),
  );

  const kosuDosyasi = useRef("");
  // Programın localStorage kaydı dosyayla birlikte saklanır; sonraki çalıştırma onu görür.
  useEffect(() => {
    const a = acikRef.current;
    if (!a || d.durum === "yok" || kosuDosyasi.current !== a.id) return;
    if (JSON.stringify(a.yerel) !== JSON.stringify(d.yerel))
      sakla({ ...a, kod: editor.current?.getValue() ?? a.kod, yerel: d.yerel });
  }, [d.yerel, d.durum, sakla]);

  useEffect(() => {
    let canli = true;
    loadEditorModule("codemirror").then(
      (m) => canli && setModule(m),
      (e: unknown) =>
        canli && setEditorHatasi(cev("Editör yüklenemedi. {0}", hataMetni(e))),
    );
    return () => {
      canli = false;
      window.clearTimeout(zaman.current);
    };
  }, []);
  const secenekler = useCallback(
    (): EditorOptions => ({
      value: acikRef.current?.kod ?? "",
      language: "javascript",
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("JavaScript editörü. Ctrl+Enter programı çalıştırır."),
    }),
    [],
  );
  useEffect(() => {
    if (hazir && editorAyari)
      editor.current?.configure(editorViewOptions(getSettings()));
  }, [hazir, editorAyari]);

  const ac = (x: K.JsDosyasi) => {
    yazdir();
    kosu.temizle();
    setIz(null);
    setAcik(x.id);
    setSilinecek(false);
    setForm(null);
    writeSession(YER, x.id);
    editor.current?.setValue(x.kod);
    editor.current?.setDiagnostics([]);
    editor.current?.focus();
  };
  const adlar = liste.map((x) => x.ad);
  const formBitir = () => {
    if (!form || !acik) return;
    const ad = form.ad.trim();
    if (!ad) return;
    if (form.is === "ad") {
      const son = yazdir() ?? acik;
      sakla({
        ...son,
        ad: K.bosAd(
          ad,
          adlar.filter((x) => x !== acik.ad),
        ),
      });
      setForm(null);
      return;
    }
    const son = yazdir() ?? acik;
    const y = yeniDosya(
      K.bosAd(ad, adlar),
      form.is === "kopya"
        ? { kod: son.kod, html: son.html, girdi: son.girdi }
        : {},
    );
    if (sakla(y)) ac(y);
  };
  const silOnayli = () => {
    if (!acik) return;
    bekleyenDosyalar.current.delete(acik.id);
    K.sil(profil, acik.id);
    const kalan = liste.filter((x) => x.id !== acik.id);
    const sonraki = kalan[0] ?? yeniDosya("deneme");
    if (!kalan.length) K.sakla(profil, sonraki);
    window.clearTimeout(zaman.current);
    kosu.temizle();
    setIz(null);
    setListe(kalan.length ? kalan : [sonraki]);
    setAcik(sonraki.id);
    setSilinecek(false);
    editor.current?.setValue(sonraki.kod);
    editor.current?.setDiagnostics([]);
  };

  const istekYap = (a: K.JsDosyasi): JsIstegi => ({
    kod: editor.current?.getValue() ?? a.kod,
    html: a.html,
    girdi: a.girdi ? a.girdi.split("\n") : [],
    yerel: a.yerel,
  });
  const calistir = () => {
    const a = yazdir();
    if (!a) return;
    editor.current?.setDiagnostics([]);
    kosuDosyasi.current = a.id;
    duzen.degistir({ genis: false });
    setSekme("cikti");
    kosu.baslat(istekYap(a));
  };
  useLabKisayollari({
    calistir,
    durdur: kosu.durdur,
    calisiyor: d.durum === "calisiyor" || d.durum === "hazir",
  });
  const izle = () => {
    const a = yazdir();
    if (!a) return;
    kosu.temizle();
    editor.current?.setDiagnostics([]);
    duzen.degistir({ genis: false });
    setSekme("adim");
    setIz(istekYap(a));
  };
  useEffect(() => {
    if (!d.hata) return;
    hataSay(profil, "javascript", [jsHatasi(d.hata.ileti)?.id]);
    if (!d.hata.satir) return;
    editor.current?.setDiagnostics([
      {
        line: d.hata.satir,
        severity: "error",
        message: jsHatasi(d.hata.ileti)?.ad ?? d.hata.ileti,
      },
    ]);
  }, [d.hata, profil]);
  const satiraGit = (line: number, column: number) => {
    editor.current?.setCursor({ line, column });
    editor.current?.revealLine(line);
    editor.current?.focus();
  };
  const hataIletisi = d.hata ? `${d.hata.ad}: ${d.hata.ileti}` : null;
  useYardimBaglami(
    () => ({
      yer: `jslab-${acikId}`,
      dil: "javascript",
      kod: () => editor.current?.getValue() ?? "",
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => hataIletisi,
      hataSatiri: () => d.hata?.satir,
    }),
    [acikId, hataIletisi],
  );

  const moduller = useMemo(
    () => modullereAyir(CATALOG.filter((l) => l.course.id === "javascript")),
    [],
  );
  const ornekAc = async (l: LessonMeta) => {
    const ders = await l.load();
    const s = [...ders.intro, ...ders.details].find((x) => x.code && x.output);
    if (!s?.code) return;
    const kod = s.code.join("\n");
    const var_ = liste.find((x) => x.kod === kod);
    if (var_) return ac(var_);
    const y = yeniDosya(K.bosAd(l.title, adlar), {
      kod,
      html: s.js?.html ?? "",
      girdi: (s.input ?? []).join("\n"),
    });
    if (sakla(y)) ac(y);
  };
  if (!acik) return null;
  const calisiyor = d.durum === "calisiyor" || d.durum === "hazir";

  return (
    <Shell
      screen="jslab"
      trail={[cev("JavaScript laboratuvarı"), acik.ad]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      onGecis={(run) => {
        yazdir();
        void run();
      }}
      status={
        <span>
          {cev(
            "Programın bu bilgisayarda, uygulamadan ayrı bir JavaScript motorunda çalışır. Dosyalarına, profiline ve internete ulaşamaz.",
          )}
        </span>
      }
    >
      <div
        className="pb-js"
        data-solsuz={duzen.sol ? undefined : ""}
        data-genis={duzen.genis ? "" : undefined}
        onKeyDownCapture={(e) => {
          if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          e.stopPropagation();
          calistir();
        }}
      >
        <aside aria-label={cev("Dosyalar ve örnekler")}>
          <h2>{cev("Dosyalarım")}</h2>
          <button
            type="button"
            className="pb-button"
            onClick={() =>
              setForm({ is: "yeni", ad: K.bosAd("deneme", adlar) })
            }
          >
            <Icon name="plus" size={15} />
            {cev("Yeni dosya")}
          </button>
          {form && (
            <form
              className="pb-js-ad"
              onSubmit={(e) => {
                e.preventDefault();
                formBitir();
              }}
            >
              <label htmlFor="pb-js-ad">
                {form.is === "ad" ? cev("Yeni ad") : cev("Dosya adı")}
              </label>
              <input
                id="pb-js-ad"
                className="pb-input"
                value={form.ad}
                maxLength={50}
                // biome-ignore lint/a11y/noAutofocus: alan kullanıcının isteğiyle açılır
                autoFocus
                onFocus={(e) => e.target.select()}
                onChange={(e) => setForm({ ...form, ad: e.target.value })}
              />
              <div className="pb-js-dugmeler">
                <button
                  type="submit"
                  className="pb-button pb-button-primary"
                  disabled={!form.ad.trim()}
                >
                  {form.is === "ad" ? cev("Adı değiştir") : cev("Oluştur")}
                </button>
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => setForm(null)}
                >
                  {cev("Vazgeç")}
                </button>
              </div>
            </form>
          )}
          <ul className="pb-js-dosyalar">
            {liste.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  aria-current={x.id === acik.id}
                  onClick={() => x.id !== acik.id && ac(x)}
                >
                  {x.ad}
                </button>
                {x.id === acik.id && (
                  <div className="pb-js-islem">
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setForm({ is: "ad", ad: x.ad })}
                    >
                      {cev("Yeniden adlandır")}
                    </button>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() =>
                        setForm({ is: "kopya", ad: K.bosAd(x.ad, adlar) })
                      }
                    >
                      {cev("Farklı kaydet")}
                    </button>
                    <button
                      type="button"
                      className="pb-metin-dugme"
                      onClick={() => setSilinecek(true)}
                    >
                      {cev("Sil")}
                    </button>
                  </div>
                )}
                {x.id === acik.id && silinecek && (
                  <div className="pb-notice pb-notice-warn" role="alert">
                    “{x.ad}
                    {cev("” kalıcı olarak silinsin mi?")}
                    <div className="pb-js-dugmeler">
                      <button
                        type="button"
                        className="pb-button"
                        onClick={silOnayli}
                      >
                        {cev("Dosyayı sil")}
                      </button>
                      <button
                        type="button"
                        className="pb-button"
                        onClick={() => setSilinecek(false)}
                      >
                        {cev("Vazgeç")}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <h2>{cev("Ders örnekleri")}</h2>
          <div className="pb-js-ornekler">
            {moduller.map((m) => (
              <details key={m.kod}>
                <summary>{m.ad}</summary>
                <ul>
                  {m.dersler.map((l) => (
                    <li key={l.id}>
                      <button
                        type="button"
                        className="pb-metin-dugme"
                        onClick={() => void ornekAc(l)}
                      >
                        {l.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </aside>
        <section className="pb-js-ana" aria-labelledby="pb-js-baslik">
          <div className="pb-js-ust">
            <h1 id="pb-js-baslik">{acik.ad}</h1>
            <small>
              {uyari ? "" : cev("Yazdıkların kendiliğinden kaydedilir")}
            </small>
            <button
              type="button"
              className="pb-button pb-button-primary"
              title={cev("Ctrl+Enter")}
              disabled={!hazir}
              onClick={calistir}
            >
              <Icon name="play" size={15} />
              {cev("Çalıştır")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!calisiyor}
              onClick={kosu.durdur}
            >
              {cev("Durdur")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!hazir}
              onClick={izle}
            >
              {cev("Adım adım izle")}
            </button>
            <button
              type="button"
              className="pb-button"
              title={cev(
                "Girintileri düzeltir. Kodun ne yaptığı değişmez; geri alabilirsin.",
              )}
              onClick={() => {
                const e = editor.current;
                const eski = e?.getValue() ?? "";
                const yeni = jsBicimle(eski);
                if (yeni !== eski) e?.replaceText(yeni);
              }}
            >
              {cev("Biçimlendir")}
            </button>
            {(d.durum !== "yok" || iz) && (
              <button
                type="button"
                className="pb-button"
                onClick={() => {
                  kosu.temizle();
                  setIz(null);
                  editor.current?.setDiagnostics([]);
                }}
              >
                {cev("Çıktıyı temizle")}
              </button>
            )}
            <DuzenDugmeleri d={duzen} />
          </div>
          <div
            ref={duzen.kutu}
            className="pb-js-iki"
            style={{ "--pay": `${duzen.pay}%` } as CSSProperties}
          >
            <div id="pb-lab-editor">
              {uyari && (
                <p className="pb-notice pb-notice-warn" role="alert">
                  {uyari}
                </p>
              )}
              <div className="pb-js-editor">
                {module && !editorHatasi ? (
                  <EditorHost
                    module={module}
                    generation={0}
                    initialOptions={secenekler}
                    events={{
                      onChange: () => {
                        // Kod değişince eski kaydın satırları tutmaz.
                        setIz(null);
                        window.clearTimeout(zaman.current);
                        zaman.current = window.setTimeout(yazdir, 700);
                      },
                    }}
                    onReady={(e) => {
                      editor.current = e;
                      setHazir(true);
                    }}
                    onDisposed={() => {
                      editor.current = null;
                      setHazir(false);
                    }}
                    onError={(m) =>
                      setEditorHatasi(cev("Editör açılamadı: {0}", m))
                    }
                  />
                ) : (
                  <div className="pb-editor-loading" role="status">
                    {editorHatasi ?? cev("Editör yükleniyor…")}
                  </div>
                )}
              </div>
            </div>
            <EditorAyirici d={duzen} />
            <div>
              <div className="pb-js-sekme">
                {SEKMELER.map(([k, ad]) => (
                  <button
                    key={k}
                    type="button"
                    className="pb-button"
                    aria-pressed={sekme === k}
                    onClick={() => setSekme(k)}
                  >
                    {ad}
                  </button>
                ))}
              </div>
              <div className="pb-js-panel">
                {sekme === "cikti" && (
                  <>
                    <KosuSayfasi kosu={kosu} />
                    <Konsol
                      kosu={kosu}
                      onSatir={satiraGit}
                      onDers={(id) => {
                        yazdir();
                        props.onDers(id);
                      }}
                    />
                  </>
                )}
                {sekme === "adim" && (
                  <Izleyici
                    istek={iz}
                    onSatir={izSatiri}
                    onHataSatiri={satiraGit}
                    onDers={(id) => {
                      yazdir();
                      props.onDers(id);
                    }}
                  />
                )}
                {sekme === "html" && (
                  <>
                    <p className="pb-js-durum">
                      {cev(
                        "Programın başında hazır olan sayfa. document.querySelector buradaki öğeleri bulur. CSS dosyası, resim ve bağlantı desteklenmez; gizli, secili, yapildi, hata, basari ve kart sınıflarının hazır görünümü vardır.",
                      )}
                    </p>
                    <textarea
                      aria-label={cev("Sayfanın HTML kodu")}
                      rows={12}
                      spellCheck={false}
                      placeholder={cev('<button id="ekle">Ekle</button>')}
                      value={acik.html}
                      onChange={(e) =>
                        sakla({
                          ...acik,
                          kod: editor.current?.getValue() ?? acik.kod,
                          html: e.target.value,
                        })
                      }
                    />
                  </>
                )}
                {sekme === "girdi" && (
                  <>
                    <p className="pb-js-durum">
                      {cev(
                        "prompt her çağrıldığında buradan bir satır okur. Satır kalmazsa null döner; bu, kullanıcının “İptal” demesiyle aynıdır.",
                      )}
                    </p>
                    <textarea
                      aria-label={cev(
                        "prompt yanıtları, her satırda bir yanıt",
                      )}
                      rows={6}
                      spellCheck={false}
                      value={acik.girdi}
                      onChange={(e) =>
                        sakla({
                          ...acik,
                          kod: editor.current?.getValue() ?? acik.kod,
                          girdi: e.target.value,
                        })
                      }
                    />
                  </>
                )}
                {sekme === "yerel" && (
                  <>
                    <p className="pb-js-durum">
                      {cev(
                        "localStorage içeriği bu dosyayla birlikte saklanır ve programı yeniden çalıştırınca durur.",
                      )}
                    </p>
                    {Object.keys(acik.yerel).length ? (
                      <>
                        <table className="pb-js-yerel">
                          <thead>
                            <tr>
                              <th scope="col">{cev("Anahtar")}</th>
                              <th scope="col">{cev("Değer")}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {Object.entries(acik.yerel).map(([k, v]) => (
                              <tr key={k}>
                                <td>{k}</td>
                                <td>
                                  <code>{v}</code>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="pb-js-dugmeler">
                          <button
                            type="button"
                            className="pb-button"
                            onClick={() => {
                              kosu.temizle();
                              sakla({
                                ...acik,
                                kod: editor.current?.getValue() ?? acik.kod,
                                yerel: {},
                              });
                            }}
                          >
                            {cev("Yerel kaydı boşalt")}
                          </button>
                        </div>
                      </>
                    ) : (
                      <p>{cev("Bu dosyanın yerel kaydı boş.")}</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
          <details>
            <summary>{cev("Bu ortam neleri destekler?")}</summary>
            <p>
              {cev(
                "Dilin kendisi, konsol, zamanlayıcılar, Promise, modüller, küçük bir sayfa modeli, localStorage ve örnek sunucuya fetch çalışır. Gerçek internet, CSS dosyası, resim, canvas ve npm paketleri yoktur. Program en çok 3 saniye ara vermeden, toplam 1 dakika çalışabilir.",
              )}
            </p>
            <NeGercek />
          </details>
        </section>
      </div>
    </Shell>
  );
}
