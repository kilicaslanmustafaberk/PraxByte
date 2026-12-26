import type { ReactNode } from "react";
import {
  type AddDurumu,
  BAYRAKLAR,
  type MovDurumu,
  type YiginDurumu,
} from "./asm";
import type {
  DegiskenDurumu,
  DiziDurumu,
  DonguDurumu,
  KosulDurumu,
} from "./cpp";
import type { KonuId } from "./dersler";
import { Parcalar } from "./Parcalar";
import type { ParcaDurumu, SatirIsareti } from "./parca";
import {
  BOLUM_SATIRLARI,
  type Hucre,
  type JoinDurumu,
  SELECT_SATIRLARI,
  SELECT_SUTUNLARI,
  type SelectDurumu,
  WHERE_SATIRLARI,
  type WhereDurumu,
  yazHucre,
} from "./sql";
import { type Degerler, hex, sayi } from "./tip";

type Rol = "kaynak" | "hedef" | undefined;
/** Vurgu yalnız renkle değil, yazıyla da söylenir. */
const ROL_YAZISI = { kaynak: "Okunan: değişmedi", hedef: "Yazılan yer" };

function Cikti({ metin }: { metin: string }) {
  return (
    <div className="pb-et-cikti">
      <span>Program çıktısı</span>
      <pre>{metin || " "}</pre>
    </div>
  );
}

function Kutu(props: {
  ad: ReactNode;
  u?: string;
  rol?: Rol;
  bos?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className="pb-et-kutu"
      data-u={props.u}
      data-rol={props.rol}
      data-bos={props.bos || undefined}
    >
      <span>{props.ad}</span>
      {props.children}
      {props.rol && <em>{ROL_YAZISI[props.rol]}</em>}
    </div>
  );
}

function Baytlar(props: { baytlar: [string, string][] }) {
  return (
    <span className="pb-et-bayt">
      {props.baytlar.map(([deger, adres]) => (
        <span key={adres}>
          {deger}
          <small>{adres}</small>
        </span>
      ))}
    </span>
  );
}

function Degisken({ d }: { d: DegiskenDurumu }) {
  const rol = (ad: "a" | "b"): Rol =>
    d.hedef === ad ? "hedef" : d.kaynak === ad ? "kaynak" : undefined;
  return (
    <>
      <div className="pb-et-sira">
        {(["a", "b"] as const).map((ad, n) => {
          const v = d[ad];
          return (
            <Kutu
              key={ad}
              u={ad}
              rol={rol(ad)}
              bos={v === null}
              ad={
                <>
                  int <b>{ad}</b>
                </>
              }
            >
              <strong>{v ?? "yok"}</strong>
              <Baytlar
                baytlar={[0, 1, 2, 3].map((b) => [
                  v === null ? "··" : hex((v >> (8 * b)) & 255, 2),
                  `…${hex(0x10 + n * 4 + b, 2)}`,
                ])}
              />
            </Kutu>
          );
        })}
      </div>
      <p className="pb-et-dipnot">
        Alttaki kutular, değerin bellekteki baytlarıdır (onaltılık). Küçük
        değerli bayt önce gelir.
      </p>
      <Cikti metin={d.cikti} />
    </>
  );
}

const e = (kosul: boolean) => kosul || undefined;

/** Akış çizgilerinin ok ucu; rengini çizgiden alır. */
function OkUcu() {
  return (
    <defs>
      <marker
        id="pb-et-ok"
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="14"
        markerHeight="14"
        markerUnits="userSpaceOnUse"
        orient="auto"
      >
        <path d="M0 0L10 5L0 10Z" />
      </marker>
    </defs>
  );
}

function Kosul({ d, p }: { d: KosulDurumu; p: Degerler }) {
  const puan = sayi(p, "puan");
  const sinir = sayi(p, "sinir");
  const x = (n: number) => 60 + n * 6.4;
  return (
    <>
      <svg
        className="pb-et-akis"
        data-ok
        viewBox="0 0 760 344"
        role="img"
        aria-label={`Akış şeması. Koşul ${d.sonuc === null ? "henüz sorulmadı" : d.sonuc ? "doğru, Geçti yolu" : "yanlış, Kaldı yolu"}.`}
      >
        <OkUcu />
        <path data-etkin={e(d.yer !== "bas")} d="M380 50V84" />
        <path data-etkin={e(d.sonuc === true)} d="M260 140H150V200" />
        <path data-etkin={e(d.sonuc === false)} d="M500 140H610V200" />
        <path
          data-etkin={e(d.yer === "son" && d.sonuc === true)}
          d="M150 250V318H310"
        />
        <path
          data-etkin={e(d.yer === "son" && d.sonuc === false)}
          d="M610 250V318H450"
        />
        <g data-etkin={e(d.yer === "bas")}>
          <rect x="290" y="6" width="180" height="44" rx="22" />
          <text x="380" y="29">{`puan = ${puan}`}</text>
        </g>
        <g data-etkin={e(d.yer === "kosul")}>
          <polygon points="380,84 500,140 380,196 260,140" />
          <text x="380" y="141">{`${puan} >= ${sinir} ?`}</text>
        </g>
        <g data-etkin={e(d.yer === "evet")}>
          <rect x="50" y="200" width="200" height="50" rx="8" />
          <text x="150" y="226">
            “Geçti” yaz
          </text>
        </g>
        <g data-etkin={e(d.yer === "hayir")}>
          <rect x="510" y="200" width="200" height="50" rx="8" />
          <text x="610" y="226">
            “Kaldı” yaz
          </text>
        </g>
        <g data-etkin={e(d.yer === "son")}>
          <rect x="310" y="296" width="140" height="44" rx="22" />
          <text x="380" y="319">
            devam
          </text>
        </g>
        <text data-yol data-etkin={e(d.sonuc === true)} x="205" y="124">
          doğru
        </text>
        <text data-yol data-etkin={e(d.sonuc === false)} x="555" y="124">
          yanlış
        </text>
      </svg>
      <svg
        className="pb-et-akis"
        viewBox="0 0 760 74"
        role="img"
        aria-label={`Sayı doğrusu: sınır ${sinir}, puan ${puan}.`}
      >
        <path d="M60 40H700" />
        <path data-etkin d={`M${x(sinir)} 40H700`} />
        <path data-etkin d={`M${x(sinir)} 28V52`} />
        <text data-yol x={x(sinir)} y="66">{`sınır ${sinir}`}</text>
        <circle cx={x(puan)} cy="40" r="9" />
        <text data-yol x={x(puan)} y="14">{`puan ${puan}`}</text>
      </svg>
      <Cikti metin={d.cikti} />
    </>
  );
}

function Dongu({ d, p }: { d: DonguDurumu; p: Degerler }) {
  const bitti = d.yer === "son";
  return (
    <>
      <svg
        className="pb-et-akis"
        data-ok
        viewBox="0 0 820 240"
        role="img"
        aria-label="Döngünün akış şeması: başlangıç, koşul, gövde, artırma ve yeniden koşul."
      >
        <OkUcu />
        <path data-etkin={e(d.yer === "kosul" && !d.tur)} d="M180 70H270" />
        <path data-etkin={e(d.yer === "govde")} d="M490 70H590" />
        <path data-etkin={e(d.yer === "artir")} d="M690 96V174" />
        <path
          data-etkin={e(d.yer === "kosul" && d.tur > 0)}
          d="M530 200H380V126"
        />
        <path data-etkin={e(bitti)} d="M325 98V200H200" />
        <g data-etkin={e(d.yer === "bas")}>
          <rect x="20" y="44" width="160" height="52" rx="26" />
          <text x="100" y="71">{`i = ${p.bas}`}</text>
        </g>
        <g data-etkin={e(d.yer === "kosul")}>
          <polygon points="380,14 490,70 380,126 270,70" />
          <text x="380" y="71">{`${d.i ?? "i"} <= ${p.bit} ?`}</text>
        </g>
        <g data-etkin={e(d.yer === "govde")}>
          <rect x="590" y="44" width="200" height="52" rx="8" />
          <text x="690" y="71">
            i değerini yaz
          </text>
        </g>
        <g data-etkin={e(d.yer === "artir")}>
          <rect x="530" y="174" width="260" height="52" rx="8" />
          <text x="660" y="201">
            i++ (bir artır)
          </text>
        </g>
        <g data-etkin={e(bitti)}>
          <rect x="20" y="174" width="180" height="52" rx="26" />
          <text x="110" y="201">
            döngü biter
          </text>
        </g>
        <text data-yol data-etkin={e(d.yer === "govde")} x="540" y="54">
          doğru
        </text>
        <text data-yol data-etkin={e(d.sonuc === false)} x="284" y="160">
          yanlış
        </text>
      </svg>
      <div className="pb-et-sira">
        <Kutu
          ad={
            <>
              sayaç <b>i</b>
            </>
          }
          rol={d.yer === "bas" || d.yer === "artir" ? "hedef" : undefined}
          bos={d.i === null}
        >
          <strong>{d.i ?? "yok"}</strong>
        </Kutu>
        <Kutu ad="koşul">
          <strong>
            {d.sonuc === null ? "–" : d.sonuc ? "doğru" : "yanlış"}
          </strong>
        </Kutu>
        <Kutu ad="çalışan gövde">
          <strong>{`${d.tur} kez`}</strong>
        </Kutu>
      </div>
      <Cikti metin={d.cikti} />
    </>
  );
}

function Dizi({ d }: { d: DiziDurumu }) {
  const okunan = d.i !== null && d.i < 5;
  return (
    <>
      <div className="pb-et-dizi">
        {d.v.map((v, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: dizi sırası sabit
            key={i}
            data-u={`e${i}`}
            data-rol={d.i === i ? "kaynak" : undefined}
          >
            {v}
            <small>{`d[${i}]`}</small>
          </span>
        ))}
        <span data-disi data-rol={d.i === 5 ? "kaynak" : undefined}>
          ×<small>dizi dışı</small>
        </span>
      </div>
      <div className="pb-et-sira">
        <Kutu
          ad={
            <>
              indis <b>i</b>
            </>
          }
          bos={d.i === null}
        >
          <strong>{d.i ?? "–"}</strong>
        </Kutu>
        <Kutu
          ad="toplam"
          u="toplam"
          rol={okunan ? "hedef" : undefined}
          bos={d.toplam === null}
        >
          <strong>{d.toplam ?? "yok"}</strong>
        </Kutu>
      </div>
      <Cikti metin={d.cikti} />
    </>
  );
}

function Yazmac(props: {
  ad: "AX" | "BX";
  deger: number;
  kaynak: string | null;
  hedef: string | null;
}) {
  const { ad, kaynak, hedef } = props;
  const y = ad[0] as string;
  const yarim = (p: "H" | "L"): Rol =>
    hedef === y + p ? "hedef" : kaynak === y + p ? "kaynak" : undefined;
  const rol: Rol =
    hedef === ad ? "hedef" : kaynak === ad ? "kaynak" : undefined;
  const not = rol ?? yarim("H") ?? yarim("L");
  return (
    <div className="pb-et-yazmac" data-u={ad} data-rol={rol}>
      <b>{ad}</b>
      {(["H", "L"] as const).map((p) => (
        <span key={p} data-u={y + p} data-rol={yarim(p)}>
          <small>{y + p}</small>
          {hex(p === "H" ? props.deger >> 8 : props.deger & 255, 2)}
        </span>
      ))}
      {not && (
        <em>
          {rol
            ? ROL_YAZISI[rol]
            : `${y}${yarim("H") ? "H" : "L"}: ${not === "hedef" ? "yazılan" : "okunan"}`}
        </em>
      )}
    </div>
  );
}

function Mov({ d }: { d: MovDurumu }) {
  return (
    <div className="pb-et-sira">
      <Yazmac ad="AX" deger={d.ax} kaynak={d.kaynak} hedef={d.hedef} />
      <Yazmac ad="BX" deger={d.bx} kaynak={d.kaynak} hedef={d.hedef} />
      <Kutu
        ad="Bellek"
        u="bellek"
        rol={d.hedef === "bellek" ? "hedef" : undefined}
      >
        <Baytlar baytlar={d.bellek.map((b, i) => [hex(b, 2), `020${i}h`])} />
      </Kutu>
    </div>
  );
}

const BITLER = [7, 6, 5, 4, 3, 2, 1, 0];
const BAYRAK_ANLAMI = {
  CF: "Elde taştı",
  ZF: "Sonuç sıfır",
  SF: "En üst bit 1",
  OF: "İşaretli taşma",
  AF: "3. bitten elde",
  PF: "1’lerin sayısı çift",
};
function Add({ d }: { d: AddDurumu }) {
  const satir = (ad: string, deger: (i: number) => ReactNode, tur?: string) => (
    <tr data-tur={tur}>
      <th scope="row">{ad}</th>
      {BITLER.map((i) => (
        <td key={i} data-etkin={e(d.bit === i && tur !== "elde")}>
          {deger(i)}
        </td>
      ))}
    </tr>
  );
  return (
    <>
      <table className="pb-et-bit">
        <caption className="pb-sr">Bit bit toplama</caption>
        <thead>
          <tr>
            <th scope="col">Bit</th>
            {BITLER.map((i) => (
              <th key={i} scope="col">
                {i}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {satir("elde", (i) => d.elde[i] ?? "", "elde")}
          {satir(`AL ${d.x}`, (i) => (d.x >> i) & 1)}
          {satir(`BL ${d.y}`, (i) => (d.y >> i) & 1)}
          {satir("Sonuç", (i) => d.sonuc[i] ?? "?", "sonuc")}
        </tbody>
      </table>
      <dl className="pb-et-bayrak">
        {BAYRAKLAR.map((b) => (
          <div key={b} data-etkin={e(d.bayrak?.[b] === 1)}>
            <dt>
              {b}
              <strong>{d.bayrak ? d.bayrak[b] : "–"}</strong>
            </dt>
            <dd>{BAYRAK_ANLAMI[b]}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Yigin({ d }: { d: YiginDurumu }) {
  return (
    <>
      <div className="pb-et-sira">
        <Yazmac ad="AX" deger={d.ax} kaynak={d.kaynak} hedef={d.hedef} />
        <Yazmac ad="BX" deger={d.bx} kaynak={d.kaynak} hedef={d.hedef} />
        <Kutu ad="SP">
          <strong>{`${hex(d.sp, 4)}h`}</strong>
        </Kutu>
      </div>
      <table className="pb-et-tablo pb-et-yigin">
        <caption>Yığın</caption>
        <thead>
          <tr>
            <th scope="col">Adres</th>
            <th scope="col">Düşük bayt</th>
            <th scope="col">Yüksek bayt</th>
            <th scope="col">Durum</th>
          </tr>
        </thead>
        <tbody>
          {[0xfffe, 0xfffc, 0xfffa].map((adres) => {
            const v = d.bellek[adres];
            const icinde = v !== undefined && adres >= d.sp;
            return (
              <tr
                key={adres}
                data-u={`m${adres}`}
                data-durum={
                  adres === d.sp
                    ? "etkin"
                    : v !== undefined && !icinde
                      ? "elendi"
                      : undefined
                }
              >
                <td>{`${hex(adres, 4)}h`}</td>
                <td>{v === undefined ? "··" : hex(v & 255, 2)}</td>
                <td>{v === undefined ? "··" : hex(v >> 8, 2)}</td>
                <td>
                  {[
                    adres === d.sp && "SP burada",
                    icinde
                      ? "yığında"
                      : adres === 0xfffe
                        ? "başlangıç"
                        : v === undefined
                          ? "boş"
                          : "yığın dışında",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}

function Tablo(props: {
  ad: string;
  sutunlar: string[];
  satirlar: Hucre[][];
  durum?: (i: number) => SatirIsareti | undefined;
  secili?: number[];
  bos?: string;
  /** Uçan sütun adının kaynağı ya da hedefi. */
  u?: (j: number) => string;
}) {
  return (
    <table className="pb-et-tablo">
      <caption>{props.ad}</caption>
      <thead>
        <tr>
          {props.sutunlar.map((s, j) => (
            <th
              key={s}
              scope="col"
              data-u={props.u?.(j)}
              data-secili={e(!!props.secili?.includes(j))}
            >
              {s}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {props.satirlar.length === 0 && (
          <tr>
            <td colSpan={Math.max(1, props.sutunlar.length)} data-bos>
              {props.bos ?? "Henüz satır yok"}
            </td>
          </tr>
        )}
        {props.satirlar.map((r, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabit
          <tr key={i} data-durum={props.durum?.(i)}>
            {r.map((v, j) => (
              <td
                // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabit
                key={j}
                data-null={e(v === null)}
                data-secili={e(!!props.secili?.includes(j))}
              >
                {yazHucre(v)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Select({ d }: { d: SelectDurumu }) {
  return (
    <div className="pb-et-sira">
      <Tablo
        ad="Ogrenci"
        sutunlar={SELECT_SUTUNLARI}
        satirlar={SELECT_SATIRLARI}
        secili={d.secili}
        u={(j) => `s${j}`}
      />
      <Tablo
        ad="Sonuç"
        sutunlar={d.secili.map((i) => SELECT_SUTUNLARI[i] as string)}
        satirlar={
          d.secili.length
            ? SELECT_SATIRLARI.map((r) => d.secili.map((i) => r[i] ?? null))
            : []
        }
        bos="Henüz sütun seçilmedi"
        u={(j) => `r${j}`}
      />
    </div>
  );
}

const MANTIK = (s: boolean | null | undefined) =>
  s === undefined ? "?" : s === null ? "bilinmiyor" : s ? "doğru" : "yanlış";
function Where({ d }: { d: WhereDurumu }) {
  return (
    <div className="pb-et-sira">
      <Tablo
        ad="Ogrenci"
        sutunlar={["OgrenciNo", "Ad", "Ortalama", "Koşul"]}
        satirlar={WHERE_SATIRLARI.map((r, i) => [...r, MANTIK(d.sonuclar[i])])}
        durum={(i) =>
          i === d.i
            ? "etkin"
            : d.sonuclar[i] === undefined
              ? undefined
              : d.sonuclar[i]
                ? "gecti"
                : d.sonuclar[i] === null
                  ? "bilinmez"
                  : "elendi"
        }
      />
      <Tablo
        ad="Sonuç"
        sutunlar={["OgrenciNo", "Ad", "Ortalama"]}
        satirlar={WHERE_SATIRLARI.filter((_, i) => d.sonuclar[i] === true)}
      />
    </div>
  );
}

function Join({ d }: { d: JoinDurumu }) {
  // Bakılmış bölümlerin çizgileri kalır, o an bakılan belirgindir.
  const c = BOLUM_SATIRLARI.slice(0, d.bakilan).flatMap((b, a) => {
    const es = d.ogrenciler.flatMap((o, n) => (o[2] === b[0] ? [n] : []));
    const e = a === d.i;
    return es.length
      ? es.map((n) => ({ a, b: n, e }))
      : [{ a, b: null as number | null, e }];
  });
  return (
    <>
      <Parcalar
        l={[
          {
            t: "esle",
            sol: {
              ad: "Bolum (b), sol",
              s: ["BolumId", "Ad"],
              r: BOLUM_SATIRLARI,
              d: BOLUM_SATIRLARI.map((_, i) => (i === d.i ? "etkin" : null)),
            },
            sag: {
              ad: "Ogrenci (o), sağ",
              s: ["BolumId", "OgrenciNo", "Ad"],
              r: d.ogrenciler.map(([no, ad, b]) => [
                b ?? null,
                no ?? null,
                ad ?? null,
              ]),
              d: d.ogrenciler.map((_, n) =>
                c.some((x) => x.e && x.b === n) ? "etkin" : null,
              ),
            },
            c,
          },
        ]}
      />
      <div className="pb-et-sira">
        <Tablo
          ad="Sonuç"
          sutunlar={["Bolum", "Ogrenci"]}
          satirlar={d.sonuc}
          durum={(i) => (i >= d.sonuc.length - d.yeni ? "etkin" : undefined)}
        />
      </div>
    </>
  );
}

/** Konunun bir adımdaki görünüşü. Hareketsiz de aynı bilgiyi verir. */
export function Sahne(props: { konu: KonuId; durum: unknown; p: Degerler }) {
  const { durum, p } = props;
  switch (props.konu) {
    case "degisken":
      return <Degisken d={durum as DegiskenDurumu} />;
    case "kosul":
      return <Kosul d={durum as KosulDurumu} p={p} />;
    case "for":
      return <Dongu d={durum as DonguDurumu} p={p} />;
    case "dizi":
      return <Dizi d={durum as DiziDurumu} />;
    case "mov":
      return <Mov d={durum as MovDurumu} />;
    case "add":
      return <Add d={durum as AddDurumu} />;
    case "yigin":
      return <Yigin d={durum as YiginDurumu} />;
    case "select":
      return <Select d={durum as SelectDurumu} />;
    case "where":
      return <Where d={durum as WhereDurumu} />;
    case "join":
      return <Join d={durum as JoinDurumu} />;
    default:
      return <Parcalar l={(durum as ParcaDurumu).p} />;
  }
}
