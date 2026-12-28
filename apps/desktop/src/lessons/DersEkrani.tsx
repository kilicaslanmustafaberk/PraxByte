import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { registerEscapeMenu } from "../app/escape";
import type { DersPanelleri } from "../app/settings";
import { updateSettings, useSettings } from "../app/settingsStore";
import { bildirimAc } from "../bildirim/bildirim";
import { cev, dersCevirisi } from "../dil";
import { dersiCevir } from "../dil/dersCeviri.ts";
import { Splitter } from "../prototype/Splitter";
import { Icon } from "../ui/icons";
import type { LessonProgress } from "./api";
import type { LessonMeta } from "./catalog";
import { LessonView } from "./DersGorunumu";
import {
  type DersDurumlari,
  IlerlemeCubugu,
  ModulListesi,
} from "./DersListesi";
import { DERS_OLCU, type DersDuzeni, dersDuzeni } from "./dersDuzeni";
import type { Egitim } from "./egitimler";
import { OrnekPaneli } from "./OrnekPaneli";
import { dersOrnekleri, ilkOrnek } from "./ornekler";

const panelYaz = (p: Partial<DersPanelleri>) =>
  updateSettings((s) => {
    s.layout.ders = { ...s.layout.ders, ...p };
    return s;
  });

/**
 * Paneller arasında taşınan içerik. React ağacında hep aynı yerde durur, yalnız bulunduğu kutu yer
 * değiştirir; böylece izleme adımı ve yazılan not panel açılıp kapanınca kaybolmaz.
 */
function useTasinan(sinif: string) {
  const [kutu] = useState(() => {
    const d = document.createElement("div");
    d.className = sinif;
    return d;
  });
  return kutu;
}
function Yuva({ kutu }: { kutu: HTMLElement }) {
  const yer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    yer.current?.append(kutu);
  }, [kutu]);
  return <div ref={yer} data-tasinan />;
}

export interface DersKabugu {
  duzen: DersDuzeni;
  odak: boolean;
  /** Etkileşimli derste izleme paneli istendi mi; odak modunda yazıdaki izleme buna göre açık gelir. */
  izlemeIstendi: boolean;
  /** Ders listesi, sütun sığmadığında yazının üstünde açılır. */
  cekmece: boolean;
  liste: () => void;
  panel: () => void;
  odakDegistir: () => void;
  cekmeceKapat: () => void;
  boyutla: (p: Partial<DersPanelleri>) => void;
  cerceve: (e: HTMLDivElement | null) => void;
}

/** Ders ekranının panel durumu. Genişlikler profile kaydedilir; odak modu yalnız bu oturumdadır. */
export function useDersKabugu(
  kap: RefObject<HTMLDivElement | null>,
  sagVar: boolean,
  /** Etkileşimli anlatımı olan ders; eski izleme paneli kapalı başlar (K65). */
  etkilesimli?: string,
): DersKabugu {
  const { settings } = useSettings();
  const [genislik, setGenislik] = useState(() => window.innerWidth - 56);
  const [odak, setOdak] = useState(false);
  const [cekmece, setCekmece] = useState(false);
  // Bu derslerde panelin açılması yalnız açık derse aittir; profildeki panel tercihi değişmez.
  const [acilan, setAcilan] = useState<string | null>(null);
  const p = etkilesimli
    ? { ...settings.layout.ders, sagAcik: acilan === etkilesimli }
    : settings.layout.ders;
  const duzen = dersDuzeni(genislik, p, sagVar, odak);
  const gozcu = useRef<ResizeObserver | null>(null);
  const cerceve = useCallback((e: HTMLDivElement | null) => {
    gozcu.current?.disconnect();
    if (!e) return;
    setGenislik(e.clientWidth);
    gozcu.current = new ResizeObserver(() => setGenislik(e.clientWidth));
    gozcu.current.observe(e);
  }, []);

  // Panel açılıp kapanınca satırlar yeniden kırılır; ekranın üstündeki paragraf yerinde kalır.
  const capa = useRef<{ e: Element; ust: number } | null>(null);
  const tut = () => {
    const alan = kap.current;
    if (!alan) return;
    const ust = alan.getBoundingClientRect().top;
    const e = [
      ...alan.querySelectorAll(
        ".pb-lesson-page > :not([data-tasinan], .pb-lesson-section, .pb-et), .pb-lesson-section > *, .pb-et > :not(.pb-et-ic), .pb-et-ic > *",
      ),
    ].find((x) => x.getBoundingClientRect().bottom > ust + 1);
    capa.current =
      e && alan.scrollTop > 0
        ? { e, ust: e.getBoundingClientRect().top - ust }
        : null;
  };
  const kilit = `${duzen.sol > 0}|${duzen.sag > 0}|${odak}`;
  // biome-ignore lint/correctness/useExhaustiveDependencies: kilit, düzen değişimini bildirir
  useLayoutEffect(() => {
    const c = capa.current;
    const alan = kap.current;
    capa.current = null;
    if (!c?.e.isConnected || !alan) return;
    alan.scrollTop +=
      c.e.getBoundingClientRect().top -
      alan.getBoundingClientRect().top -
      c.ust;
  }, [kilit, kap]);

  const cekmeceKapat = useCallback(() => setCekmece(false), []);
  // Pencere genişleyip liste sütuna dönünce çekmece kapanır.
  if (cekmece && (duzen.tur === "genis" || odak)) setCekmece(false);
  return {
    duzen,
    odak,
    izlemeIstendi: !!etkilesimli && p.sagAcik,
    cekmece,
    cerceve,
    cekmeceKapat,
    boyutla: panelYaz,
    liste: () => {
      if (duzen.tur !== "genis") {
        setCekmece(!cekmece);
        return;
      }
      tut();
      panelYaz({ solAcik: !p.solAcik });
    },
    panel: () => {
      tut();
      if (etkilesimli) setAcilan(p.sagAcik ? null : etkilesimli);
      else panelYaz({ sagAcik: !p.sagAcik });
    },
    odakDegistir: () => {
      tut();
      setOdak(!odak);
    },
  };
}

/** Başlık satırındaki panel düğmeleri. */
export function DersDenetimleri({
  k,
  sagVar,
}: {
  k: DersKabugu;
  sagVar: boolean;
}) {
  const dugme = (
    ad: string,
    simge: "panelLeft" | "panelRight",
    acik: boolean,
    is: () => void,
  ) => (
    <button
      type="button"
      className="pb-icon-button"
      aria-label={ad}
      title={ad}
      aria-pressed={acik}
      onClick={is}
    >
      <Icon name={simge} size={18} />
    </button>
  );
  if (k.odak)
    return (
      <button
        type="button"
        className="pb-button pb-odak-cik"
        onClick={k.odakDegistir}
      >
        <Icon name="close" size={16} />
        {cev("Odak modundan çık")}
      </button>
    );
  return (
    <>
      {dugme(
        cev("Ders listesi"),
        "panelLeft",
        k.duzen.tur === "genis" ? k.duzen.sol > 0 : k.cekmece,
        k.liste,
      )}
      {sagVar &&
        k.duzen.tur !== "dar" &&
        dugme(cev("Çalışma paneli"), "panelRight", k.duzen.sag > 0, k.panel)}
      <button type="button" className="pb-button" onClick={k.odakDegistir}>
        {cev("Odak modu")}
      </button>
    </>
  );
}

type GorunumProps = Omit<
  Parameters<typeof LessonView>[0],
  "yazida" | "ornek" | "onIzle" | "altCubuk" | "dersler"
>;

export function DersEkrani(
  props: GorunumProps & {
    k: DersKabugu;
    kap: RefObject<HTMLDivElement | null>;
    egitim: Egitim;
    satir: DersDurumlari;
    /** Yazının üstündeki uyarılar (hata, projeye dönüş). */
    ust: ReactNode;
    not: ReactNode;
    progress: LessonProgress;
    canMark: boolean;
    onMark: (c: Partial<LessonProgress>) => void;
    onDers: (l: LessonMeta) => void;
    onMerkez: () => void;
    /** Hazır SQL örneklerinin ortamı. */
    onOpenSql?: () => void;
  },
) {
  const { k, kap, egitim: e, satir, meta, lesson, progress } = props;
  const { duzen } = k;
  const c = dersCevirisi(meta.id);
  const gorunen = useMemo(
    () => (c ? dersiCevir(lesson, c) : lesson),
    [c, lesson],
  );
  const ornekler = useMemo(
    () => dersOrnekleri(gorunen, meta, c?.baslik),
    [gorunen, meta, c],
  );
  const ilk = ilkOrnek(ornekler);
  const [secili, setSecili] = useState(ilk?.id ?? "");
  const izKutusu = useTasinan("pb-tasinan");
  const notKutusu = useTasinan("pb-tasinan");
  const panelde = duzen.sag > 0;
  const liste = (
    <DersListesiPaneli
      egitim={e}
      satir={satir}
      acik={meta.id}
      onDers={(l) => {
        k.cekmeceKapat();
        props.onDers(l);
      }}
      onMerkez={props.onMerkez}
    />
  );
  const alt = (
    <AltCubuk
      egitim={e}
      meta={meta}
      progress={progress}
      canMark={props.canMark}
      onMark={props.onMark}
      onDers={props.onDers}
    />
  );
  const calisma = useRef<HTMLElement>(null);
  return (
    <div className="pb-ders-cerceve" ref={k.cerceve} data-odak={k.odak}>
      {duzen.sol > 0 && (
        <>
          <aside
            id="pb-ders-sol"
            className="pb-ders-sol"
            aria-label={cev("Ders listesi")}
            style={{ width: duzen.sol }}
          >
            {liste}
          </aside>
          <Splitter
            orientation="vertical"
            label={cev("Ders listesinin genişliği")}
            controls="pb-ders-sol"
            value={duzen.sol}
            min={DERS_OLCU.sol.enAz}
            max={duzen.solEnCok}
            panelSide="before"
            onChange={(v) => k.boyutla({ sol: sinirla(v, "sol", duzen) })}
          />
        </>
      )}
      <div className="pb-lessons" ref={kap} data-odak={k.odak || undefined}>
        {props.ust}
        <LessonView
          {...props}
          dersler={e.dersler}
          ornek={ilk}
          yazida={
            panelde
              ? null
              : {
                  izleme: ornekler.length > 0 && <Yuva kutu={izKutusu} />,
                  izlemeAcik: k.izlemeIstendi,
                  not: props.not && <Yuva kutu={notKutusu} />,
                }
          }
          onIzle={
            panelde
              ? (b) => {
                  setSecili(`bolum:${b}`);
                  calisma.current?.scrollTo({ top: 0 });
                }
              : undefined
          }
          altCubuk={k.odak && alt}
        />
      </div>
      {panelde && (
        <>
          <Splitter
            orientation="vertical"
            label={cev("Çalışma panelinin genişliği")}
            controls="pb-ders-sag"
            value={duzen.sag}
            min={DERS_OLCU.sag.enAz}
            max={duzen.sagEnCok}
            panelSide="after"
            onChange={(v) => k.boyutla({ sag: sinirla(v, "sag", duzen) })}
          />
          <aside
            id="pb-ders-sag"
            ref={calisma}
            className="pb-ders-sag"
            aria-label={cev("Çalışma paneli")}
            style={{ width: duzen.sag }}
          >
            <Yuva kutu={izKutusu} />
            {props.onOpenSql && e.lab?.tur === "sql" && (
              <button
                type="button"
                className="pb-button"
                onClick={props.onOpenSql}
              >
                {cev("Adım adım izlenen SQL örneklerini aç")}
              </button>
            )}
            {props.not && <Yuva kutu={notKutusu} />}
          </aside>
        </>
      )}
      {!k.odak && alt}
      {k.cekmece && <Cekmece onKapat={k.cekmeceKapat}>{liste}</Cekmece>}
      {createPortal(
        <OrnekPaneli
          lesson={gorunen}
          ornekler={ornekler}
          secili={secili}
          onSec={setSecili}
        />,
        izKutusu,
      )}
      {createPortal(props.not, notKutusu)}
    </div>
  );
}

const sinirla = (v: number, yan: "sol" | "sag", d: DersDuzeni) =>
  Math.round(
    Math.min(
      Math.max(v, DERS_OLCU[yan].enAz),
      yan === "sol" ? d.solEnCok : d.sagEnCok,
    ),
  );

function DersListesiPaneli(props: {
  egitim: Egitim;
  satir: DersDurumlari;
  acik: string;
  onDers: (l: LessonMeta) => void;
  onMerkez: () => void;
}) {
  const { egitim: e, satir } = props;
  const alan = useRef<HTMLDivElement>(null);
  // Açık ders, listede aranmadan görünür.
  // biome-ignore lint/correctness/useExhaustiveDependencies: ders değişince yeniden bulunur
  useLayoutEffect(() => {
    const el = alan.current;
    const acik = el?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!el || !acik) return;
    acik.closest("details")?.setAttribute("open", "");
    const r = acik.getBoundingClientRect();
    const k = el.getBoundingClientRect();
    if (r.top < k.top || r.bottom > k.bottom)
      el.scrollTop += r.top - k.top - el.clientHeight / 3;
  }, [props.acik]);
  const modul = e.dersler.find((l) => l.id === props.acik)?.module.code;
  return (
    <>
      <div className="pb-ders-sol-bas">
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={props.onMerkez}
        >
          {cev("{0} merkezi", e.ad)}
        </button>
        <IlerlemeCubugu
          ad={e.ad}
          biten={satir.d.biten.size}
          sayi={e.dersler.length}
        />
      </div>
      <div className="pb-ders-sol-liste" ref={alan}>
        <ModulListesi
          {...satir}
          moduller={e.moduller}
          acikMi={(m) => m.kod === modul}
          acikDers={props.acik}
          onDers={props.onDers}
        />
      </div>
    </>
  );
}

/** Dar pencerede ders listesi yazının üstünde açılır; ESC, dışarı basmak ve ders seçmek kapatır. */
function Cekmece(props: { onKapat: () => void; children: ReactNode }) {
  const kutu = useRef<HTMLElement>(null);
  const { onKapat } = props;
  useEffect(() => {
    const once = document.activeElement;
    kutu.current?.focus();
    const birak = registerEscapeMenu(onKapat);
    return () => {
      birak();
      if (once instanceof HTMLElement && once.isConnected) once.focus();
    };
  }, [onKapat]);
  return (
    <>
      <div className="pb-cekmece-arka" onPointerDown={onKapat} />
      <aside
        ref={kutu}
        className="pb-ders-sol pb-cekmece"
        aria-label={cev("Ders listesi")}
        tabIndex={-1}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
            onKapat();
        }}
      >
        <button
          type="button"
          className="pb-icon-button pb-cekmece-kapat"
          aria-label={cev("Ders listesini kapat")}
          onClick={onKapat}
        >
          <Icon name="close" size={18} />
        </button>
        {props.children}
      </aside>
    </>
  );
}

function AltCubuk(props: {
  egitim: Egitim;
  meta: LessonMeta;
  progress: LessonProgress;
  canMark: boolean;
  onMark: (c: Partial<LessonProgress>) => void;
  onDers: (l: LessonMeta) => void;
}) {
  const { egitim: e, meta, progress: p } = props;
  const i = e.dersler.findIndex((l) => l.id === meta.id);
  const komsu = (l: LessonMeta | undefined, yon: "onceki" | "sonraki") =>
    l ? (
      <button
        type="button"
        className="pb-komsu-ders"
        data-yon={yon}
        data-sirada={(yon === "sonraki" && p.completed) || undefined}
        onClick={() => props.onDers(l)}
      >
        {yon === "onceki" && <Icon name="back" size={17} />}
        <span>
          <small>
            {yon === "onceki" ? cev("Önceki ders") : cev("Sonraki ders")}
          </small>
          <span>{l.title}</span>
        </span>
        {yon === "sonraki" && <Icon name="forward" size={17} />}
      </button>
    ) : (
      <span className="pb-komsu-ders" />
    );
  return (
    <nav className="pb-ders-alt" aria-label={cev("Ders sonu")}>
      {komsu(e.dersler[i - 1], "onceki")}
      <div className="pb-lesson-marks">
        <button
          type="button"
          className={p.completed ? "pb-button" : "pb-button pb-button-primary"}
          aria-pressed={p.completed}
          disabled={!props.canMark}
          onClick={() => props.onMark({ completed: !p.completed })}
        >
          {p.completed ? cev("✓ Tamamlandı") : cev("Dersi tamamla")}
        </button>
        <button
          type="button"
          className="pb-button"
          aria-pressed={p.review}
          disabled={!props.canMark}
          onClick={() => props.onMark({ review: !p.review })}
        >
          {p.review ? cev("✓ Tekrar çalışacağım") : cev("Tekrar çalışacağım")}
        </button>
        <button
          type="button"
          className="pb-button pb-button-sade"
          onClick={() => bildirimAc({ kategori: "ders" })}
        >
          {cev("Hata bildir")}
        </button>
      </div>
      {komsu(e.dersler[i + 1], "sonraki")}
    </nav>
  );
}
