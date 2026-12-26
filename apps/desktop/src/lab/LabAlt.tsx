import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { LabBottomTab } from "../app/settings";
import { cev, metinler } from "../dil";
import { CATALOG } from "../lessons/catalog";
import { Icon } from "../ui/icons";
import type { LabServisi } from "./api";
import { veri } from "./api";
import { adresCoz, fiziksel, gecmisFarki, hex, portMetni, sayi } from "./bicim";
import { asmCalismaYardimi, asmHatasi } from "./hataRehberi.ts";
import { Anahtarlar, SanalPano } from "./SanalPano.tsx";
import type {
  GecmisAdimi,
  Gorunum,
  LabAsama,
  LabHata,
  LabNeden,
  NasmTanisi,
  PortIslemi,
  SatirEslesmesi,
  YiginSozcugu,
} from "./types";

/** Kullanıcının son yürütme komutunun türü ("Son işlem" açıklaması için). */
export type YurutmeTuru = "adim" | "uzerinden" | "geri" | "durdu" | "sifir";

interface Props {
  servis: LabServisi;
  asama: LabAsama | null;
  gorunum: Gorunum | null;
  /** Son yürütmeden önceki gerçek görünüm (yığın farkı için). */
  onceki: Gorunum | null;
  /** Her yeni gerçek görünümde artar; açık sekme yalnız bu değişince yeniden okur. */
  tazele: number;
  sekme: LabBottomTab;
  onSekme: (s: LabBottomTab) => void;
  satirlar: SatirEslesmesi[];
  kaynak: string[];
  tanilar: NasmTanisi[];
  derlemeOzeti: string | null;
  /** Makine kodu sekmesi sıradaki komutu görünür alanda tutar. */
  takip: boolean;
  onTakip: (t: boolean) => void;
  onSatiraGit: (satir: number) => void;
  neden: LabNeden | null;
  onDers: (ders: string) => void;
}

const SEKMELER: { id: LabBottomTab; ad: string }[] = [
  { id: "bellek", ad: cev("Bellek") },
  { id: "yigin", ad: cev("Yığın") },
  { id: "makine", ad: cev("Makine kodu") },
  { id: "port", ad: cev("Sanal portlar") },
  { id: "sorunlar", ad: cev("Sorunlar") },
  { id: "gecmis", ad: cev("Geçmiş") },
];

const okunabilir = (a: LabAsama | null) =>
  a === "hazir" || a === "duraklatildi" || a === "bitti";

const hataMetni = (e: unknown) =>
  (e as LabHata)?.mesaj ?? cev("Veri okunamadı.");

export const LabAlt = memo(function LabAlt(p: Props) {
  const sorun = p.tanilar.length;
  return (
    <div className="lab-alt">
      <div
        className="pb-tabs lab-sekmeler"
        role="tablist"
        aria-label={cev("Alt panel")}
      >
        {SEKMELER.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`lab-sekme-${s.id}`}
            aria-selected={p.sekme === s.id}
            aria-controls="lab-sekme-icerik"
            className="pb-tab"
            onClick={() => p.onSekme(s.id)}
          >
            {s.ad}
            {s.id === "sorunlar" && sorun > 0 && (
              <span className="lab-sayac">{sorun}</span>
            )}
          </button>
        ))}
      </div>
      <div
        id="lab-sekme-icerik"
        role="tabpanel"
        aria-labelledby={`lab-sekme-${p.sekme}`}
        className="lab-sekme-icerik"
      >
        {p.sekme === "bellek" && <Bellek {...p} />}
        {p.sekme === "yigin" && <Yigin {...p} />}
        {p.sekme === "makine" && <Makine {...p} />}
        {p.sekme === "port" && <Portlar {...p} />}
        {p.sekme === "sorunlar" && <Sorunlar {...p} />}
        {p.sekme === "gecmis" && <Gecmis {...p} />}
      </div>
    </div>
  );
});

// ------------------------------------------------------------------ Bellek

const SATIR = 16;
const SATIR_PX = 20;
/** Bir kesim 64 KiB: 4096 satır. Yalnız görünen satırlar okunur. */
const KESIM_SATIR = 0x10000 / SATIR;

function Bellek(p: Props) {
  const g = p.gorunum;
  const [segment, setSegment] = useState<number | null>(null);
  const [ilk, setIlk] = useState(0x100 / SATIR);
  const [gorunen, setGorunen] = useState(8);
  const [veriler, setVeriler] = useState<{
    ofset: number;
    baytlar: number[];
  } | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [adres, setAdres] = useState("");
  const kutu = useRef<HTMLElement>(null);
  const seg = segment ?? g?.yazmaclar.ds ?? 0;

  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e)
        setGorunen(Math.max(1, Math.ceil(e.contentRect.height / SATIR_PX) + 1));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Yalnız görünen aralık okunur (en çok 4096 bayt, kesim içinde); kaydırmada kısa bekleme.
  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama)) return;
    const ofset = ilk * SATIR;
    const uzunluk = Math.min(gorunen * SATIR, 0x10000 - ofset, 4096);
    if (uzunluk <= 0) return;
    const t = window.setTimeout(() => {
      p.servis.bellek({ segment: seg, ofset, uzunluk }).then(
        (y) => {
          setVeriler({ ofset, baytlar: veri(y, "bellek").baytlar });
          setHata(null);
        },
        (e) => setHata(hataMetni(e)),
      );
    }, 60);
    return () => window.clearTimeout(t);
  }, [p.servis, p.asama, p.tazele, seg, ilk, gorunen]);

  const git = (s: number, o: number) => {
    setSegment(s);
    const satir = Math.floor(o / SATIR);
    setIlk(satir);
    if (kutu.current) kutu.current.scrollTop = satir * SATIR_PX;
  };
  const degisen = new Map(
    (g?.bellekDegisen ?? []).map((d) => [d.adres, d] as const),
  );
  const y = g?.yazmaclar;
  const satirlar: number[] = [];
  for (let i = 0; i < gorunen && ilk + i < KESIM_SATIR; i++)
    satirlar.push(ilk + i);

  return (
    <div className="lab-bellek">
      <form
        className="lab-arac-satir"
        onSubmit={(e) => {
          e.preventDefault();
          const a = adresCoz(adres, seg);
          if (!a) {
            setHata(cev("Adres biçimi: 1234:0100 ya da 0100 (onaltılık)."));
            return;
          }
          git(a.segment, a.ofset);
        }}
      >
        <label>
          <span className="pb-sr">{cev("Adres (kesim:ofset)")}</span>
          <input
            className="lab-girdi"
            value={adres}
            placeholder={`${hex(seg)}:0100`}
            onChange={(e) => setAdres(e.target.value)}
            spellCheck={false}
            aria-label={cev("Adres (kesim:ofset, onaltılık)")}
          />
        </label>
        <button type="submit" className="pb-button lab-kucuk">
          {cev("Adrese git")}
        </button>
        {y && (
          <>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.ds, y.si)}
            >
              {cev("DS:SI")}
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.es, y.di)}
            >
              {cev("ES:DI")}
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.ss, y.sp)}
            >
              {cev("SS:SP")}
            </button>
            <button
              type="button"
              className="pb-button lab-kucuk"
              onClick={() => git(y.cs, y.ip)}
            >
              {cev("CS:IP")}
            </button>
          </>
        )}
        <span className="lab-not">
          {cev("Kesim")} {hex(seg)} {cev("· fiziksel")}{" "}
          {hex(fiziksel(seg, ilk * SATIR), 5)}h
        </span>
        {!okunabilir(p.asama) && (
          <span className="lab-not">
            {p.asama === "calisiyor"
              ? cev("Çalışırken bellek okunmaz; duraklatınca güncellenir.")
              : cev("Program derlenince bellek okunur.")}
          </span>
        )}
        {hata && <span className="lab-hata-metin">{hata}</span>}
      </form>
      {(g?.bellekDegisen.length ?? 0) > 0 && (
        <div className="lab-arac-satir lab-bellek-degisen">
          <span className="lab-not">{cev("Son adımda değişen:")}</span>
          {g?.bellekDegisen.slice(0, 8).map((d) => {
            // Gösterilen kesimde kalıyorsa o kesimle, değilse fiziksel adresle gidilir.
            const ofs = d.adres - seg * 16;
            const [s2, o2] =
              ofs >= 0 && ofs <= 0xffff
                ? [seg, ofs]
                : [d.adres >> 4, d.adres & 0xf];
            return (
              <button
                key={d.adres}
                type="button"
                className="pb-button lab-kucuk lab-degisim"
                data-degisim={hex(d.adres, 5)}
                onClick={() => git(s2, o2)}
              >
                {hex(s2)}:{hex(o2)} {hex(d.eski, 2)}h → {hex(d.yeni, 2)}h
              </button>
            );
          })}
          {(g?.bellekDegisen.length ?? 0) > 8 && (
            <span className="lab-not">
              +{(g?.bellekDegisen.length ?? 0) - 8} {cev("bayt")}
            </span>
          )}
        </div>
      )}
      <div className="lab-bellek-bas" aria-hidden="true">
        <span className="lab-b-adr">{cev("Adres")}</span>
        <span className="lab-b-hex">
          {Array.from({ length: SATIR }, (_, i) => hex(i, 2)).join(" ")}
        </span>
        <span className="lab-b-asc">{cev("ASCII")}</span>
      </div>
      <section
        ref={kutu}
        className="lab-bellek-kutu"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: kaydırılabilir bölge klavyeyle de kaydırılabilmeli
        tabIndex={0}
        aria-label={cev("Bellek tablosu")}
        onScroll={(e) =>
          setIlk(
            Math.min(
              KESIM_SATIR - 1,
              Math.floor(e.currentTarget.scrollTop / SATIR_PX),
            ),
          )
        }
      >
        <div style={{ height: KESIM_SATIR * SATIR_PX, position: "relative" }}>
          <div
            style={{
              position: "absolute",
              top: ilk * SATIR_PX,
              left: 0,
              right: 0,
            }}
          >
            {satirlar.map((r) => {
              const ofset = r * SATIR;
              const bas = veriler ? ofset - veriler.ofset : -1;
              const baytlar =
                veriler && bas >= 0 && bas < veriler.baytlar.length
                  ? veriler.baytlar.slice(bas, bas + SATIR)
                  : null;
              return (
                <div key={r} className="lab-bellek-satir">
                  <span className="lab-b-adr">
                    {hex(seg)}:{hex(ofset)}
                  </span>
                  <span className="lab-b-hex">
                    {baytlar
                      ? baytlar.map((b, i) => {
                          const d = degisen.get(fiziksel(seg, ofset + i));
                          return (
                            <span
                              // biome-ignore lint/suspicious/noArrayIndexKey: satırdaki sütun konumu sabittir
                              key={i}
                              className={d ? "lab-degisti" : undefined}
                              title={
                                d
                                  ? `${hex(d.eski, 2)}h → ${hex(d.yeni, 2)}h`
                                  : undefined
                              }
                            >
                              {hex(b, 2)}
                            </span>
                          );
                        })
                      : "·· ".repeat(SATIR)}
                  </span>
                  <span className="lab-b-asc">
                    {baytlar
                      ? baytlar
                          .map((b) =>
                            b >= 0x20 && b < 0x7f
                              ? String.fromCharCode(b)
                              : ".",
                          )
                          .join("")
                      : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ Yığın

function Yigin(p: Props) {
  const [sozcukler, setSozcukler] = useState<YiginSozcugu[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const onceki = useRef<Map<number, number> | null>(null);
  const [degisen, setDegisen] = useState<Set<number>>(new Set());
  const g = p.gorunum;

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama)) return;
    let canli = true;
    p.servis.yigin(16).then(
      (y) => {
        if (!canli) return;
        const s = veri(y, "yigin").sozcukler;
        const eski = onceki.current;
        const yeni = new Set<number>();
        if (eski)
          for (const w of s)
            if (eski.get(w.ofset) !== w.deger) yeni.add(w.ofset);
        setDegisen(yeni);
        onceki.current = new Map(s.map((w) => [w.ofset, w.deger]));
        setSozcukler(s);
        setHata(null);
      },
      (e) => canli && setHata(hataMetni(e)),
    );
    return () => {
      canli = false;
    };
  }, [p.servis, p.asama, p.tazele]);

  if (!g)
    return (
      <p className="lab-soluk">{cev("Program derlenince yığın görünür.")}</p>
    );
  const sp = g.yazmaclar.sp;
  // SP farkı son yürütmeden önceki gerçek görünümden gelir (sekme sonradan açılsa da).
  const spFark = p.onceki ? sp - p.onceki.yazmaclar.sp : 0;
  return (
    <div className="lab-tablo-kutu">
      <p className="lab-not">
        {cev("SS:SP =")} {hex(g.yazmaclar.ss)}:{hex(sp)} {cev("· fiziksel")}{" "}
        {hex(fiziksel(g.yazmaclar.ss, sp), 5)}h
        {spFark === -2 &&
          cev(" · son adımda bir sözcük yığına yazıldı (SP 2 azaldı)")}
        {spFark === 2 &&
          cev(" · son adımda bir sözcük yığından alındı (SP 2 arttı)")}
      </p>
      {hata && <p className="lab-hata-metin">{hata}</p>}
      {sozcukler && sozcukler.length === 0 && (
        <p className="lab-soluk">{cev("Yığın boş (SP kesimin sonunda).")}</p>
      )}
      {sozcukler && sozcukler.length > 0 && (
        <table className="lab-tablo">
          <thead>
            <tr>
              <th scope="col">{cev("Adres (SS:ofset)")}</th>
              <th scope="col">{cev("Değer")}</th>
              <th scope="col">{cev("Not")}</th>
            </tr>
          </thead>
          <tbody>
            {sozcukler.map((w) => (
              <tr
                key={w.ofset}
                className={
                  degisen.has(w.ofset) || (spFark === -2 && w.ofset === sp)
                    ? "lab-degisti"
                    : undefined
                }
              >
                <td>
                  {hex(g.yazmaclar.ss)}:{hex(w.ofset)}
                </td>
                <td>{hex(w.deger)}h</td>
                <td>
                  {w.ofset === sp && (
                    <strong>{cev("◀ yığının tepesi (SP)")} </strong>
                  )}
                  {w.donusSatiri !== null && (
                    <button
                      type="button"
                      className="lab-baglanti"
                      title={cev(
                        "Bu değer bir CALL komutunun hemen sonrasını gösteriyor. Yığında dönüş adresi olabilir; aynı değer başka bir veri de olabilir, kesin değildir.",
                      )}
                      onClick={() =>
                        w.donusSatiri && p.onSatiraGit(w.donusSatiri)
                      }
                    >
                      {cev("olası dönüş adresi →")} {w.donusSatiri}
                      {cev(". satır")}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Makine kodu

function Makine(p: Props) {
  const [kod, setKod] = useState<{ bas: number; baytlar: number[] } | null>(
    null,
  );
  const [hata, setHata] = useState<string | null>(null);
  const g = p.gorunum;
  const sat = p.satirlar;
  const kutu = useRef<HTMLDivElement>(null);
  /** Son otomatik kaydırmanın zamanı: ardından gelen kaydırma olayları elle sayılmaz. */
  const otomatik = useRef(0);
  const [elle, setElle] = useState(false);

  // Sıradaki komut görünür alanda tutulur; kullanıcı elle kaydırdıysa zorla geri çekilmez.
  // biome-ignore lint/correctness/useExhaustiveDependencies: yeni görünümde ve tercih değişince çalışır
  useEffect(() => {
    if (!p.takip || elle) return;
    const el = kutu.current?.querySelector<HTMLElement>("tr.lab-simdiki");
    const k = kutu.current;
    if (!el || !k) return;
    const a = el.getBoundingClientRect();
    const b = k.getBoundingClientRect();
    if (a.top >= b.top + 24 && a.bottom <= b.bottom) return;
    otomatik.current = performance.now();
    el.scrollIntoView({ block: "center" });
  }, [p.tazele, p.takip, elle, kod]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama) || sat.length === 0 || !g) return;
    const bas = Math.min(...sat.map((s) => s.ofset));
    const son = Math.max(...sat.map((s) => s.ofset + s.uzunluk));
    const uzunluk = Math.min(son - bas, 4096, 0x10000 - bas);
    let canli = true;
    p.servis.bellek({ segment: g.yazmaclar.cs, ofset: bas, uzunluk }).then(
      (y) => {
        if (!canli) return;
        setKod({ bas, baytlar: veri(y, "bellek").baytlar });
        setHata(null);
      },
      (e) => canli && setHata(hataMetni(e)),
    );
    return () => {
      canli = false;
    };
  }, [p.servis, p.asama, p.tazele, sat]);

  if (sat.length === 0 || !g)
    return (
      <p className="lab-soluk">
        {cev("Program derlenince makine kodu burada görünür.")}
      </p>
    );
  const ip = g.yazmaclar.ip;
  return (
    <div
      ref={kutu}
      className="lab-tablo-kutu"
      onScroll={() => {
        if (performance.now() - otomatik.current > 400 && p.takip)
          setElle(true);
      }}
    >
      <div className="lab-arac-satir lab-makine-arac">
        <label className="lab-onay">
          <input
            type="checkbox"
            checked={p.takip}
            onChange={(e) => {
              p.onTakip(e.target.checked);
              setElle(false);
            }}
          />
          {cev("Sıradaki komutu takip et")}
        </label>
        {p.takip && elle && (
          <button
            type="button"
            className="pb-button lab-kucuk"
            onClick={() => setElle(false)}
          >
            {cev("Elle kaydırıldı · sıradakine dön")}
          </button>
        )}
      </div>
      {hata && <p className="lab-hata-metin">{hata}</p>}
      <table className="lab-tablo lab-makine">
        <thead>
          <tr>
            <th scope="col">{cev("Satır")}</th>
            <th scope="col">{cev("CS:IP")}</th>
            <th scope="col">{cev("Baytlar")}</th>
            <th scope="col">{cev("Komut")}</th>
          </tr>
        </thead>
        <tbody>
          {sat.map((s) => {
            const b = kod
              ? kod.baytlar.slice(
                  s.ofset - kod.bas,
                  s.ofset - kod.bas + s.uzunluk,
                )
              : [];
            const simdi = s.ofset === ip;
            return (
              <tr
                key={s.satir}
                className={simdi ? "lab-simdiki" : undefined}
                aria-current={simdi ? "step" : undefined}
                onClick={() => p.onSatiraGit(s.satir)}
              >
                <td>{s.satir}</td>
                <td>
                  {hex(g.yazmaclar.cs)}:{hex(s.ofset)}
                </td>
                <td className="lab-bayt">
                  {b.map((x) => hex(x, 2)).join(" ")}
                </td>
                <td>
                  {simdi && (
                    <span className="lab-ok" title={cev("Sıradaki komut")}>
                      ▶<span className="pb-sr">
                        {" "}
                        {cev("sıradaki komut")}
                      </span>{" "}
                    </span>
                  )}
                  <code>
                    {(p.kaynak[s.satir - 1] ?? "").replace(/;.*$/, "").trim()}
                  </code>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ------------------------------------------------------------------ Sanal portlar

function Portlar(p: Props) {
  const [islemler, setIslemler] = useState<PortIslemi[] | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [bilgi, setBilgi] = useState<string | null>(null);
  const [port, setPort] = useState("60");
  const [baytlar, setBaytlar] = useState("41");

  const oku = useCallback(() => {
    p.servis.portIslemleri(0).then(
      (y) => {
        setIslemler(veri(y, "portIslemleri").islemler);
        setHata(null);
      },
      (e) => setHata(hataMetni(e)),
    );
  }, [p.servis]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (okunabilir(p.asama)) oku();
  }, [oku, p.asama, p.tazele]);

  const gonder = () => {
    const pn = Number.parseInt(port.replace(/h$/i, ""), 16);
    const bs = baytlar
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((b) => Number.parseInt(b.replace(/h$/i, ""), 16));
    if (!Number.isInteger(pn) || pn < 0 || pn > 0xffff) {
      setHata(cev("Port 0–FFFF arasında onaltılık olmalı."));
      return;
    }
    if (
      bs.length === 0 ||
      bs.some((b) => !Number.isInteger(b) || b < 0 || b > 0xff)
    ) {
      setHata(cev("Baytlar 00–FF arasında onaltılık olmalı (ör. 41, 42)."));
      return;
    }
    p.servis.portGirdisi(pn, bs).then(
      () => {
        setBilgi(
          cev(
            "{0} bayt {1}h portunun giriş kuyruğuna eklendi.",
            bs.length,
            hex(pn),
          ),
        );
        setHata(null);
      },
      (e) => setHata(hataMetni(e)),
    );
  };

  // Tek bayt yazılıysa anahtarlar onu gösterir; anahtarla değişen bayt kutuya yazılır.
  const tek = /^\s*[0-9a-f]{1,2}h?\s*$/i.test(baytlar)
    ? Number.parseInt(baytlar, 16)
    : 0;

  return (
    <div className="lab-tablo-kutu">
      {islemler && <SanalPano islemler={islemler} />}
      <p className="lab-not">
        {cev(
          "Portlar yalnız laboratuvarın sanal kaydıdır; gerçek donanıma erişilmez. IN komutu kuyrukta değer yoksa FFh okur. Genişlik yürütülen IN/OUT komutunun işlem kodundan alınır; 16 bitlik işlem port ve port+1 baytlarını birlikte kullanır.",
        )}
      </p>
      <form
        className="lab-arac-satir"
        onSubmit={(e) => {
          e.preventDefault();
          gonder();
        }}
      >
        <label>
          {cev("Port")}{" "}
          <input
            className="lab-girdi lab-dar"
            value={port}
            onChange={(e) => setPort(e.target.value)}
            spellCheck={false}
          />
        </label>
        <label>
          {cev("Baytlar")}{" "}
          <input
            className="lab-girdi"
            value={baytlar}
            onChange={(e) => setBaytlar(e.target.value)}
            spellCheck={false}
          />
        </label>
        <Anahtarlar deger={tek} degistir={(d) => setBaytlar(hex(d, 2))} />
        <button
          type="submit"
          className="pb-button lab-kucuk"
          disabled={!okunabilir(p.asama) || p.asama === "duraklatildi"}
        >
          {cev("Sanal girdi ekle")}
        </button>
        {p.asama === "duraklatildi" && (
          <span className="lab-not">
            {cev(
              "Girdi, program başlamadan önce eklenir. Önce Sıfırla’ya bas.",
            )}
          </span>
        )}
        {bilgi && <span className="lab-not">{bilgi}</span>}
        {hata && <span className="lab-hata-metin">{hata}</span>}
      </form>
      {islemler && islemler.length === 0 && (
        <p className="lab-soluk">{cev("Henüz IN/OUT işlemi yok.")}</p>
      )}
      {islemler && islemler.length > 0 && (
        <table className="lab-tablo lab-port-tablo">
          <thead>
            <tr>
              <th scope="col">{cev("Sıra")}</th>
              <th scope="col">{cev("Adım")}</th>
              <th scope="col">{cev("Yön")}</th>
              <th scope="col">{cev("Port")}</th>
              <th scope="col">{cev("Değer")}</th>
              <th scope="col">{cev("Genişlik")}</th>
            </tr>
          </thead>
          <tbody>
            {islemler.map((o, i) => (
              <tr key={o.sira} data-port-sira={i + 1}>
                <td>{i + 1}</td>
                <td>{o.adim ?? "—"}</td>
                <td>
                  {o.yon === "cikis" ? cev("OUT (çıkış)") : cev("IN (giriş)")}
                </td>
                <td>
                  {hex(o.port)}h
                  {o.genislik === 16 && (
                    <span className="lab-soluk">
                      {" "}
                      {cev("ve")} {hex(o.port + 1)}h
                    </span>
                  )}
                </td>
                <td>
                  {sayi(o.deger, o.genislik === 16 ? 16 : 8, "hex")}
                  {o.yon === "giris" && !o.tanimli && (
                    <span className="lab-soluk"> {cev("· kuyruk boştu")}</span>
                  )}
                </td>
                <td className={o.genislik ? undefined : "lab-soluk"}>
                  {o.genislik
                    ? cev("{0} bit", o.genislik)
                    : cev("bilinmiyor (geçmişten düştü)")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Sorunlar

function Sorunlar(p: Props) {
  const y = asmCalismaYardimi(p.neden, p.kaynak);
  if (p.tanilar.length === 0 && y)
    return (
      <section className="lab-calisma-yardimi" aria-label={y.baslik}>
        <h3>{y.baslik}</h3>
        <p>
          <b>{metinler().hatalar.neden}:</b> {y.neden}
        </p>
        <p>
          <b>{metinler().hatalar.hatirla}:</b> {y.hatirla}
        </p>
        {y.satir && (
          <button
            type="button"
            className="pb-link"
            onClick={() => p.onSatiraGit(y.satir ?? 1)}
          >
            {cev("{0}. satıra git", y.satir)}
          </button>
        )}
        <DersDugmesi ders={y.ders} onDers={p.onDers} />
      </section>
    );
  if (p.tanilar.length === 0)
    return (
      <p className={p.derlemeOzeti ? "lab-basari" : "lab-soluk"}>
        {p.derlemeOzeti ?? cev("Derleme sonucu burada görünür (F7).")}
      </p>
    );
  return (
    <ul className="lab-sorunlar">
      {p.tanilar.map((t, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: tanı sırası derleme çıktısındaki sıradır
        <li key={i}>
          <button
            type="button"
            className={`lab-sorun ${t.uyari ? "lab-uyari" : "lab-hata"}`}
            onClick={() => t.satir > 0 && p.onSatiraGit(t.satir)}
          >
            <Icon name="warning" size={14} />
            <span className="lab-sorun-tur">
              {t.uyari ? cev("Uyarı") : cev("Hata")}
            </span>
            <span className="lab-sorun-satir">
              {t.satir > 0 ? cev("{0}. satır", t.satir) : "—"}
            </span>
            <span className="lab-sorun-mesaj">{t.mesaj}</span>
            <code
              className="lab-sorun-ozgun"
              title={
                t.kaynak === "nasm"
                  ? cev("Özgün NASM iletisi")
                  : cev("PraxByte ön denetim kodu")
              }
            >
              {t.ozgun}
            </code>
          </button>
          <AsmYardimi ozgun={t.ozgun} onDers={p.onDers} />
        </li>
      ))}
    </ul>
  );
}

/** Rehberde bulunan ileti için neden ve küçük örnek. */
function AsmYardimi(p: { ozgun: string; onDers: (ders: string) => void }) {
  const m = asmHatasi(p.ozgun);
  if (!m) return null;
  const t = metinler().hatalar;
  return (
    <details className="lab-sorun-yardim">
      <summary>{t.nasil}</summary>
      <p>
        <b>{t.hatirla}:</b> {m.hatirla}
      </p>
      <p>
        <b>{t.neden}:</b> {m.neden}
      </p>
      <div className="lab-sorun-ornek">
        <div>
          <span>{t.hatali}</span>
          <pre>{m.yanlis}</pre>
        </div>
        <div>
          <span>{t.dogru}</span>
          <pre>{m.dogru}</pre>
        </div>
      </div>
      <DersDugmesi ders={m.ders} onDers={p.onDers} />
    </details>
  );
}

function DersDugmesi(p: { ders: string; onDers: (ders: string) => void }) {
  const ders = CATALOG.find((d) => d.id === p.ders);
  return (
    ders && (
      <button
        type="button"
        className="pb-link"
        onClick={() => p.onDers(ders.id)}
      >
        {metinler().hatalar.ders(ders.title)}
      </button>
    )
  );
}

// ------------------------------------------------------------------ Geçmiş

const GECMIS_SATIR_PX = 24;
/** Görünen pencere için istenen kayıt sayısı (arka uç sınırı 200). */
const GECMIS_PENCERE = 60;

/** Arka uçtaki gerçek adım geçmişi; en yeni adım üstte, yalnız görünen pencere okunur. */
function Gecmis(p: Props) {
  const [bilgi, setBilgi] = useState<{ enEski: number; son: number } | null>(
    null,
  );
  const [kayitlar, setKayitlar] = useState<Map<number, GecmisAdimi>>(new Map());
  const [ilk, setIlk] = useState(0);
  const [gorunen, setGorunen] = useState(10);
  const [hata, setHata] = useState<string | null>(null);
  const kutu = useRef<HTMLElement>(null);
  const son = p.gorunum?.adim ?? 0;

  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e)
        setGorunen(
          Math.max(1, Math.ceil(e.contentRect.height / GECMIS_SATIR_PX) + 1),
        );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Görünen satırlar: r. satır = (son - r). adım. Yalnız bu pencere istenir (≤ 60 kayıt).
  // biome-ignore lint/correctness/useExhaustiveDependencies: tazele yeni görünümde yeniden okuma tetikleyicisidir
  useEffect(() => {
    if (!okunabilir(p.asama) || son === 0) {
      setKayitlar(new Map());
      setBilgi(null);
      return;
    }
    const ust = son - ilk;
    const adet = Math.min(GECMIS_PENCERE, Math.max(gorunen, 1));
    const baslangic = Math.max(1, ust - adet + 1);
    let canli = true;
    const t = window.setTimeout(() => {
      p.servis.gecmis(baslangic, ust - baslangic + 1).then(
        (y) => {
          if (!canli) return;
          const v = veri(y, "gecmis");
          setBilgi({ enEski: v.enEski, son: v.son });
          setKayitlar(new Map(v.kayitlar.map((k) => [k.adim, k])));
          setHata(null);
        },
        (e) => canli && setHata(hataMetni(e)),
      );
    }, 40);
    return () => {
      canli = false;
      window.clearTimeout(t);
    };
  }, [p.servis, p.asama, p.tazele, son, ilk, gorunen]);

  const enEski = bilgi?.enEski ?? 1;
  const toplam = Math.max(0, son - enEski + 1);
  const satirlar: number[] = [];
  for (let r = ilk; r < ilk + gorunen && r < toplam; r++)
    satirlar.push(son - r);

  return (
    <div className="lab-gecmis">
      <p className="lab-not">
        {cev("Arka uçtaki gerçek geçmiş:")} {toplam} {cev("adım")}
        {enEski > 1 &&
          cev(" (ilk {0} adım geçmiş sınırı nedeniyle düştü)", enEski - 1)}
        {cev(
          ". En yeni adım üstte. Kayda tıklamak kaynak satırını gösterir; işlemci durumu değişmez.",
        )}
        {p.asama === "calisiyor" &&
          cev(" Çalışırken okunmaz; duraklatınca güncellenir.")}
      </p>
      {hata && <p className="lab-hata-metin">{hata}</p>}
      <div className="lab-gecmis-bas" aria-hidden="true">
        <span>{cev("Adım")}</span>
        <span>{cev("CS:IP")}</span>
        <span>{cev("Satır")}</span>
        <span>{cev("Komut")}</span>
        <span>{cev("Değişenler")}</span>
      </div>
      <section
        ref={kutu}
        className="lab-gecmis-kutu"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: kaydırılabilir bölge klavyeyle de kaydırılabilmeli
        tabIndex={0}
        aria-label={cev("İşlem geçmişi")}
        onScroll={(e) =>
          setIlk(
            Math.max(
              0,
              Math.floor(e.currentTarget.scrollTop / GECMIS_SATIR_PX),
            ),
          )
        }
      >
        {toplam === 0 ? (
          <p className="lab-soluk">{cev("Henüz yürütülen adım yok.")}</p>
        ) : (
          <div
            style={{ height: toplam * GECMIS_SATIR_PX, position: "relative" }}
          >
            <div
              style={{
                position: "absolute",
                top: ilk * GECMIS_SATIR_PX,
                left: 0,
                right: 0,
              }}
            >
              {satirlar.map((adim) => {
                const k = kayitlar.get(adim);
                if (!k)
                  return (
                    <div key={adim} className="lab-gecmis-satir lab-soluk">
                      <span>{adim}</span>
                      <span>…</span>
                    </div>
                  );
                const f = gecmisFarki(k);
                const degisen = [
                  ...f.yazmaclar,
                  ...f.bayraklar,
                  ...f.bellek.map((b) => `[${b}]`),
                  ...k.portlar.map(portMetni),
                ].join(" · ");
                const komut = k.satir
                  ? (p.kaynak[k.satir - 1] ?? "").replace(/;.*$/, "").trim()
                  : "";
                return (
                  <button
                    key={adim}
                    type="button"
                    className="lab-gecmis-satir"
                    data-gecmis-adim={adim}
                    title={degisen || cev("Görünür değişiklik yok")}
                    onClick={() => k.satir && p.onSatiraGit(k.satir)}
                  >
                    <span>{adim}</span>
                    <span>
                      {hex(k.once.cs)}:{hex(k.once.ip)}
                    </span>
                    <span>{k.satir ?? "—"}</span>
                    <code>{komut || "—"}</code>
                    <span className="lab-gecmis-degisen">
                      {degisen || cev("değişiklik yok")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
