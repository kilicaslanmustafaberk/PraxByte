import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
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
import type {
  CodeEditor,
  Diagnostic,
  EditorModule,
  EditorOptions,
} from "../editor/types";
import * as K from "../jslab/kayit";
import { type Baglam, useYardimBaglami } from "../ogretmen/baglam";
import { dosyaMetni, useSonYazim } from "../profile/sonYazim";
import { useProfileState } from "../profile/store";
import { EditorHost } from "../prototype/EditorHost";
import { readSession, writeSession } from "../session";
import { Icon } from "../ui/icons";
import { dosyaAdi } from "./adlar";
import { DuzenDugmeleri, EditorAyirici, useLabDuzeni } from "./Duzen";
import { type KodDili, type Tasinan, tasinan } from "./tasi";
import "../jslab/jslab.css";
import "./kodlab.css";

export interface OrnekGrubu {
  ad: string;
  ogeler: { ad: string; ac: () => Tasinan | Promise<Tasinan | null> }[];
}
export interface KodIstegi {
  kod: string;
  /** Uzantısıyla. */
  ad: string;
  girdi: string[];
  /** Öteki dosyalar, uzantısıyla. */
  moduller: Record<string, string>;
  /** Programın yanında duran veri dosyaları. */
  dosyalar: Record<string, string>;
  izle: boolean;
}
export interface LabBaglami {
  dosya: K.JsDosyasi;
  /** Editörde o anda yazan kod; henüz kaydedilmemiş olabilir. */
  kod: () => string;
  satiraGit: (satir: number, sutun?: number) => void;
  satirVurgula: (satir: number | null) => void;
  dersAc: (id: string) => void;
  veriYaz: (veri: Record<string, string>) => void;
  /** Programın yazdığı, öğrencinin henüz saklamadığı dosyalar; laboratuvardan çıkınca silinir. */
  gecici: Record<string, string>;
  geciciYaz: (veri: Record<string, string>) => void;
  /** Editördeki kodu tek adımda değiştirir; geri alınabilir. */
  kodDegistir: (kod: string) => void;
}
interface Props {
  dil: KodDili;
  ekran: "pylab" | "clab";
  baslik: string;
  uzanti: string;
  ilkKod: string;
  ornekler: OrnekGrubu[];
  /** Çalışan program var mı; Durdur düğmesi buna bakar. */
  calisiyor: boolean;
  /** Son koşunun ekranda gösterilecek izi var mı. */
  sonuclu: boolean;
  onCalistir: (i: KodIstegi) => void;
  onDurdur: () => void;
  onTemizle: () => void;
  izlenebilir?: boolean;
  sekmeler: [
    kimlik: string,
    ad: string,
    icerik: (b: LabBaglami) => ReactNode,
  ][];
  /** Dışarıdan sekme seçimi: numara değişince uygulanır. */
  istenenSekme: { no: number; kimlik: string };
  tanilar: Diagnostic[];
  /** Programın yazdığı dosyalar; koşu bitince geçici olarak tutulur. */
  yazilan?: Record<string, string> | null;
  hataIletisi: string | null;
  /** Ders yardımcısına giden kesin hata bilgisi ve gerçek çıktı. */
  olgu?: ReturnType<NonNullable<Baglam["olgu"]>>;
  cikti?: string | null;
  durumSatiri: string;
  destek: ReactNode;
  onNavigate: (s: Screen) => void;
  onDers: (ders: string) => void;
}

/**
 * Dosyalı kod laboratuvarı (0.9.7): Python ve C aynı ekranı kullanır. Dosyalar profille birlikte
 * saklanır; çalıştırmayı ve sonuç sekmelerini dilin kendi ekranı verir.
 */
export function KodLab(props: Props) {
  const { dil, uzanti } = props;
  const aile: K.Aile = dil === "python" ? "py-kayit" : "c-kayit";
  const YER = `praxbyte.${dil}lab`;
  // Profil ekran açıkken değişirse son yazılanlar yine açılan profile gider.
  const etkin = useProfileState().active?.id ?? "";
  const [profil] = useState(etkin);
  const duzen = useLabDuzeni(profil, props.ekran);
  const editorAyari = useSettings().settings.editor;
  const saklaHam = (d: K.JsDosyasi) => K.sakla(profil, d, undefined, aile);
  const yeniDosya = (ad: string, ek: Partial<K.JsDosyasi> = {}) => ({
    kod: "",
    html: "",
    girdi: "",
    yerel: {},
    ...ek,
    id: K.yeniKimlik(),
    ad,
    zaman: Date.now(),
  });
  const [ilk] = useState(() => {
    const liste = K.dosyalar(profil, undefined, aile);
    const t = tasinan(dil);
    if (t) {
      const ayni = liste.find(
        (d) =>
          d.kod === t.kod &&
          Object.keys(t.yerel ?? {}).every((ad) => ad in d.yerel),
      );
      if (ayni) return { liste, acik: ayni.id };
      const d = yeniDosya(
        dosyaAdi(
          t.ad,
          uzanti,
          liste.map((x) => x.ad),
        ),
        { kod: t.kod, girdi: t.girdi, yerel: t.yerel ?? {} },
      );
      saklaHam(d);
      return { liste: [d, ...liste], acik: d.id };
    }
    const son = readSession<string>(YER);
    const d = liste.find((x) => x.id === son) ?? liste[0];
    if (d) return { liste, acik: d.id };
    const y = yeniDosya("ilk_deneme", { kod: props.ilkKod });
    saklaHam(y);
    return { liste: [y], acik: y.id };
  });
  const [liste, setListe] = useState(ilk.liste);
  const [acikId, setAcik] = useState(ilk.acik);
  const acik = (liste.find((d) => d.id === acikId) ?? liste[0]) as K.JsDosyasi;
  const acikRef = useRef(acik);
  acikRef.current = acik;
  const listeRef = useRef(liste);
  listeRef.current = liste;
  const [form, setForm] = useState<{
    is: "yeni" | "ad" | "kopya";
    ad: string;
  } | null>(null);
  const [silinecek, setSilinecek] = useState(false);
  const [uyari, setUyari] = useState("");
  const [sekme, setSekme] = useGecmisState(`${dil}-lab-sekme`, "cikti");
  const [module, setModule] = useState<EditorModule | null>(null);
  const [editorHatasi, setEditorHatasi] = useState<string | null>(null);
  const [hazir, setHazir] = useState(false);
  const editor = useRef<CodeEditor | null>(null);
  const zaman = useRef(0);

  const { istenenSekme } = props;
  const sonIstenen = useRef(istenenSekme.no);
  useEffect(() => {
    if (sonIstenen.current === istenenSekme.no) return;
    sonIstenen.current = istenenSekme.no;
    setSekme(istenenSekme.kimlik);
  }, [istenenSekme, setSekme]);

  const bekleyenDosyalar = useRef(new Map<string, K.JsDosyasi>());
  const sakla = (yeni: K.JsDosyasi, damga = true) => {
    // Yeniden denemede zaman değişmez; profil dosyasının onayladığı metinle aynı kalmalıdır.
    const y = damga ? { ...yeni, zaman: Date.now() } : yeni;
    // Sıradaki okuma, React ekranı yenilemeden de son içeriği görür.
    listeRef.current = listeRef.current.some((x) => x.id === y.id)
      ? listeRef.current.map((x) => (x.id === y.id ? y : x))
      : [y, ...listeRef.current];
    if (acikRef.current.id === y.id) acikRef.current = y;
    setListe(listeRef.current);
    const oldu = saklaHam(y);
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
  };
  const saklaRef = useRef(sakla);
  saklaRef.current = sakla;
  /** Editördeki son metni kaydeder; ekran değişmeden ve çalıştırmadan önce çağrılır. */
  const yazdir = (): K.JsDosyasi => {
    window.clearTimeout(zaman.current);
    const a = acikRef.current;
    const kod = editor.current?.getValue();
    if (kod === undefined || kod === a.kod) return a;
    const y = { ...a, kod };
    sakla(y);
    return y;
  };
  const yazdirRef = useRef(yazdir);
  yazdirRef.current = yazdir;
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
        kimlik: `${aile}-${profil}/${x.id}`,
        ad: x.ad,
        metin: dosyaMetni(x),
      })),
  );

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
      value: acikRef.current.kod,
      language: dil,
      theme: getSettings().editor.theme,
      view: editorViewOptions(getSettings()),
      readOnly: false,
      ariaLabel: cev("Kod editörü. Ctrl+Enter programı çalıştırır."),
    }),
    [dil],
  );
  useEffect(() => {
    if (hazir && editorAyari)
      editor.current?.configure(editorViewOptions(getSettings()));
  }, [hazir, editorAyari]);
  const { tanilar } = props;
  useEffect(() => {
    if (hazir) editor.current?.setDiagnostics(tanilar);
  }, [hazir, tanilar]);

  const temizle = () => {
    props.onTemizle();
    editor.current?.highlightLine(null);
    editor.current?.setDiagnostics([]);
  };
  const ac = (x: K.JsDosyasi) => {
    yazdir();
    temizle();
    setAcik(x.id);
    acikRef.current = x;
    setSilinecek(false);
    setForm(null);
    writeSession(YER, x.id);
    editor.current?.setValue(x.kod);
    editor.current?.focus();
  };
  const adlar = liste.map((x) => x.ad);
  const formBitir = () => {
    if (!form?.ad.trim()) return;
    const son = yazdir();
    if (form.is === "ad") {
      sakla({
        ...son,
        ad: dosyaAdi(
          form.ad,
          uzanti,
          adlar.filter((x) => x !== son.ad),
        ),
      });
      setForm(null);
      return;
    }
    const y = yeniDosya(
      dosyaAdi(form.ad, uzanti, adlar),
      form.is === "kopya"
        ? { kod: son.kod, girdi: son.girdi, yerel: son.yerel }
        : {},
    );
    if (sakla(y)) ac(y);
  };
  const silOnayli = () => {
    bekleyenDosyalar.current.delete(acik.id);
    K.sil(profil, acik.id, undefined, aile);
    window.clearTimeout(zaman.current);
    const kalan = listeRef.current.filter((x) => x.id !== acik.id);
    const sonraki = kalan[0] ?? yeniDosya("deneme");
    if (!kalan.length) saklaHam(sonraki);
    listeRef.current = kalan.length ? kalan : [sonraki];
    setListe(listeRef.current);
    acikRef.current = sonraki;
    setAcik(sonraki.id);
    setSilinecek(false);
    temizle();
    editor.current?.setValue(sonraki.kod);
  };
  const geciciRef = useRef<Record<string, Record<string, string>>>({});
  const calistir = (izle: boolean) => {
    const a = yazdir();
    editor.current?.setDiagnostics([]);
    editor.current?.highlightLine(null);
    duzen.degistir({ genis: false });
    setSekme("cikti");
    props.onCalistir({
      kod: a.kod,
      ad: `${a.ad}.${uzanti}`,
      girdi: a.girdi ? a.girdi.replace(/\n$/, "").split("\n") : [],
      moduller: Object.fromEntries(
        listeRef.current
          .filter((x) => x.id !== a.id)
          .map((x) => [`${x.ad}.${uzanti}`, x.kod]),
      ),
      dosyalar: { ...a.yerel, ...geciciRef.current[a.id] },
      izle,
    });
  };
  useLabKisayollari({
    calistir: () => calistir(false),
    durdur: props.onDurdur,
    calisiyor: props.calisiyor,
  });
  const ornekAc = async (o: OrnekGrubu["ogeler"][number]) => {
    const t = await o.ac();
    if (!t) return;
    const var_ = listeRef.current.find((x) => x.kod === t.kod);
    if (var_) return ac(var_);
    const y = yeniDosya(
      dosyaAdi(
        t.ad,
        uzanti,
        listeRef.current.map((x) => x.ad),
      ),
      { kod: t.kod, girdi: t.girdi, yerel: t.yerel ?? {} },
    );
    if (sakla(y)) ac(y);
  };

  /** Programın yazdıkları öğrencinin dosyalarına kendiliğinden karışmaz (0.9.8). */
  const [gecici, setGecici] = useState<Record<string, Record<string, string>>>(
    {},
  );
  geciciRef.current = gecici;
  const { yazilan } = props;
  const sonYazilan = useRef(yazilan);
  useEffect(() => {
    if (!yazilan || sonYazilan.current === yazilan) return;
    sonYazilan.current = yazilan;
    const a = yazdirRef.current();
    setGecici((e) => ({
      ...e,
      [a.id]: Object.fromEntries(
        Object.entries(yazilan).filter(([ad, m]) => a.yerel[ad] !== m),
      ),
    }));
  }, [yazilan]);

  const b: LabBaglami = {
    dosya: acik,
    kod: () => editor.current?.getValue() ?? acik.kod,
    satiraGit: (line, column = 1) => {
      editor.current?.setCursor({ line, column });
      editor.current?.revealLine(line);
      editor.current?.focus();
    },
    satirVurgula: useCallback((satir) => {
      editor.current?.highlightLine(satir);
      if (satir) editor.current?.revealLine(satir);
    }, []),
    dersAc: (id) => {
      yazdir();
      props.onDers(id);
    },
    veriYaz: (yerel) => sakla({ ...yazdir(), yerel }),
    gecici: gecici[acik.id] ?? {},
    geciciYaz: (x) => setGecici((e) => ({ ...e, [acik.id]: x })),
    kodDegistir: (kod) => editor.current?.replaceText(kod),
  };
  const { hataIletisi, olgu, cikti } = props;
  const hataSatiri = props.tanilar[0]?.line ?? null;
  useYardimBaglami(
    () => ({
      yer: `${dil}lab-${acikId}`,
      dil,
      kod: () => editor.current?.getValue() ?? "",
      satir: () => editor.current?.getCursor().line ?? 1,
      secim: () => editor.current?.getSelectedText() ?? "",
      hata: () => hataIletisi,
      hataSatiri: () => hataSatiri,
      olgu: () => olgu ?? null,
      cikti: () => cikti ?? null,
    }),
    [dil, acikId, hataIletisi, hataSatiri, olgu?.neden, cikti],
  );
  const acikAd = `${acik.ad}.${uzanti}`;
  const dugme = (ad: string, is: () => void) => (
    <button type="button" className="pb-metin-dugme" onClick={is}>
      {ad}
    </button>
  );

  return (
    <Shell
      screen={props.ekran}
      trail={[props.baslik, acikAd]}
      unsavedFiles={() => []}
      onBack={() => props.onNavigate("home")}
      onNavigate={props.onNavigate}
      onGecis={(run) => {
        yazdirRef.current();
        void run();
      }}
      status={<span>{props.durumSatiri}</span>}
    >
      <div
        className="pb-js"
        data-solsuz={duzen.sol ? undefined : ""}
        data-genis={duzen.genis ? "" : undefined}
        data-kodlab={dil}
        onKeyDownCapture={(e) => {
          if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          e.stopPropagation();
          calistir(false);
        }}
      >
        <aside aria-label={cev("Dosyalar ve örnekler")}>
          <h2>{cev("Dosyalarım")}</h2>
          <button
            type="button"
            className="pb-button"
            onClick={() => setForm({ is: "yeni", ad: "" })}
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
              <label htmlFor="pb-kod-ad">
                {form.is === "ad" ? cev("Yeni ad") : cev("Dosya adı")}
              </label>
              <input
                id="pb-kod-ad"
                className="pb-input"
                value={form.ad}
                maxLength={40}
                // biome-ignore lint/a11y/noAutofocus: alan kullanıcının isteğiyle açılır
                autoFocus
                onFocus={(e) => e.target.select()}
                onChange={(e) => setForm({ ...form, ad: e.target.value })}
              />
              {form.ad.trim() && (
                <small>
                  {cev(
                    "Kaydedilecek ad: {0}",
                    `${dosyaAdi(
                      form.ad,
                      uzanti,
                      form.is === "ad"
                        ? adlar.filter((x) => x !== acik.ad)
                        : adlar,
                    )}.${uzanti}`,
                  )}
                </small>
              )}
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
                  {x.ad}.{uzanti}
                </button>
                {x.id === acik.id && (
                  <div className="pb-js-islem">
                    {dugme(cev("Yeniden adlandır"), () =>
                      setForm({ is: "ad", ad: x.ad }),
                    )}
                    {dugme(cev("Farklı kaydet"), () =>
                      setForm({ is: "kopya", ad: `${x.ad}_kopya` }),
                    )}
                    {dugme(cev("Sil"), () => setSilinecek(true))}
                  </div>
                )}
                {x.id === acik.id && silinecek && (
                  <div className="pb-notice pb-notice-warn" role="alert">
                    {cev("“{0}” kalıcı olarak silinsin mi?", acikAd)}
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
          <h2>{cev("Hazır örnekler")}</h2>
          <div className="pb-js-ornekler">
            {props.ornekler.map((m) => (
              <details key={m.ad}>
                <summary>{m.ad}</summary>
                <ul>
                  {m.ogeler.map((o) => (
                    <li key={o.ad}>{dugme(o.ad, () => void ornekAc(o))}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </aside>
        <section className="pb-js-ana" aria-labelledby="pb-kod-baslik">
          <div className="pb-js-ust">
            <h1 id="pb-kod-baslik">{acikAd}</h1>
            <small>
              {uyari ? "" : cev("Yazdıkların kendiliğinden kaydedilir")}
            </small>
            <button
              type="button"
              className="pb-button pb-button-primary"
              title={cev("Ctrl+Enter")}
              disabled={!hazir}
              onClick={() => calistir(false)}
            >
              <Icon name="play" size={15} />
              {cev("Çalıştır")}
            </button>
            <button
              type="button"
              className="pb-button"
              disabled={!props.calisiyor}
              onClick={props.onDurdur}
            >
              {cev("Durdur")}
            </button>
            {props.izlenebilir && (
              <button
                type="button"
                className="pb-button"
                disabled={!hazir}
                onClick={() => calistir(true)}
              >
                {cev("Adım adım izle")}
              </button>
            )}
            {props.sonuclu && (
              <button type="button" className="pb-button" onClick={temizle}>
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
                        editor.current?.highlightLine(null);
                        window.clearTimeout(zaman.current);
                        zaman.current = window.setTimeout(
                          () => yazdirRef.current(),
                          700,
                        );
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
                {props.sekmeler.map(([k, ad]) => (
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
                <button
                  type="button"
                  className="pb-button"
                  aria-pressed={sekme === "girdi"}
                  onClick={() => setSekme("girdi")}
                >
                  {cev("Hazır girdi")}
                </button>
              </div>
              <div className="pb-js-panel">
                {props.sekmeler.find(([k]) => k === sekme)?.[2](b)}
                {sekme === "girdi" && (
                  <>
                    <p className="pb-js-durum">
                      {cev(
                        "Program her veri istediğinde önce buradan bir satır okur. Satır kalmayınca yanıtı “Çıktı” bölümünde yazarsın. Boş bırakırsan hepsini çalışırken yazarsın.",
                      )}
                    </p>
                    <textarea
                      aria-label={cev("Hazır yanıtlar, her satırda bir yanıt")}
                      rows={6}
                      spellCheck={false}
                      value={acik.girdi}
                      onChange={(e) =>
                        sakla({ ...yazdir(), girdi: e.target.value })
                      }
                    />
                  </>
                )}
              </div>
            </div>
          </div>
          <details>
            <summary>{cev("Bu ortam neleri destekler?")}</summary>
            {props.destek}
          </details>
        </section>
      </div>
    </Shell>
  );
}
