import { useState } from "react";
import { cev } from "../dil";
import type { LabBaglami } from "../kodlab/KodLab";
import { csvTablosu, dosyaYolu } from "./veri";

/** Yeni dosyanın başlangıç içeriği; türün biçimini gösterir. */
const BASLANGIC: Record<string, string> = {
  csv: "ad,puan\nAda,90\nBora,75\n",
  json: '{\n  "ad": "Ada",\n  "puanlar": [90, 85]\n}\n',
  txt: "İlk satır\nİkinci satır\n",
};
const uzanti = (ad: string) => ad.split(".").at(-1)?.toLowerCase() ?? "";
/** CSV tablo, JSON ise geçerlilik iletisiyle gösterilir. */
function Onizleme({ ad, metin }: { ad: string; metin: string }) {
  if (uzanti(ad) === "json" && metin.trim()) {
    try {
      JSON.parse(metin);
      return <p className="pb-js-durum">{cev("JSON biçimi doğru.")}</p>;
    } catch (e) {
      return (
        <p className="pb-notice pb-notice-warn">
          {cev(
            "JSON okunamıyor. Tırnakları, virgülleri ve ayraçları denetle: {0}",
            e instanceof Error ? e.message : "",
          )}
        </p>
      );
    }
  }
  if (uzanti(ad) !== "csv") return null;
  const [baslik, ...satirlar] = csvTablosu(metin);
  if (!baslik) return null;
  return (
    <details>
      <summary>
        {cev("Tablo olarak göster ({0} satır)", satirlar.length)}
      </summary>
      <div className="pb-veri-tablo">
        <table className="pb-js-yerel">
          <thead>
            <tr>
              {baslik.map((x, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabittir
                <th key={i} scope="col">
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {satirlar.slice(0, 50).map((s, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: satır sırası sabittir
              <tr key={i} data-eksik={s.length !== baslik.length || undefined}>
                {s.map((x, j) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: sütun sırası sabittir
                  <td key={j}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {satirlar.some((s) => s.length !== baslik.length) && (
        <p>{cev("Kimi satırlarda sütun sayısı başlıktan farklı.")}</p>
      )}
    </details>
  );
}

/** Programın okuyup yazabildiği veri dosyaları. Gerçek diskteki dosyalar değildir. */
export function VeriDosyalari({ b }: { b: LabBaglami }) {
  const [ad, setAd] = useState("");
  const veri = b.dosya.yerel;
  const { gecici } = b;
  const temiz = dosyaYolu(ad);
  const engel = !temiz
    ? null
    : temiz in veri || temiz in gecici
      ? cev("Bu adda bir dosya var.")
      : temiz.endsWith(".py")
        ? cev("Python dosyasını soldaki “Yeni dosya” ile oluştur.")
        : null;
  const cikar = (o: Record<string, string>, ad: string) =>
    Object.fromEntries(Object.entries(o).filter(([x]) => x !== ad));
  const sakla = (adlar: string[]) => {
    b.veriYaz({
      ...veri,
      ...Object.fromEntries(adlar.map((x) => [x, gecici[x] ?? ""])),
    });
    b.geciciYaz(
      Object.fromEntries(
        Object.entries(gecici).filter(([x]) => !adlar.includes(x)),
      ),
    );
  };
  const klasorler = [
    ...new Set(
      Object.keys(veri).map((x) => x.split("/").slice(0, -1).join("/")),
    ),
  ].sort();
  return (
    <div>
      <p className="pb-js-durum">
        {cev(
          "Programın open() ile açabildiği dosyalar. Bilgisayarındaki gerçek dosyalar değildir; laboratuvarın kendi klasöründe durur.",
        )}
      </p>
      {Object.keys(gecici).length > 0 && (
        <section className="pb-veri pb-veri-gecici">
          <h3>{cev("Programın yazdıkları (geçici)")}</h3>
          <p>
            {cev(
              "Program bunları sonraki çalıştırmada görür. Laboratuvardan çıkınca silinir; tutmak istediğini sakla.",
            )}
          </p>
          {Object.entries(gecici).map(([k, v]) => (
            <details key={k}>
              <summary>{k in veri ? cev("{0} (değiştirildi)", k) : k}</summary>
              <pre>{v || cev("(boş)")}</pre>
              <Onizleme ad={k} metin={v} />
              <div className="pb-js-dugmeler">
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => sakla([k])}
                >
                  {cev("{0} dosyasını sakla", k)}
                </button>
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => b.geciciYaz(cikar(gecici, k))}
                >
                  {k in veri
                    ? cev("Saklı hâline dön")
                    : cev("Geçici dosyayı sil")}
                </button>
              </div>
            </details>
          ))}
          {Object.keys(gecici).length > 1 && (
            <button
              type="button"
              className="pb-button"
              onClick={() => sakla(Object.keys(gecici))}
            >
              {cev("Hepsini sakla")}
            </button>
          )}
        </section>
      )}
      <h3>{cev("Saklanan dosyalar")}</h3>
      {!Object.keys(veri).length && (
        <p>{cev("Bu programla birlikte saklanan veri dosyası yok.")}</p>
      )}
      {klasorler.map((kl) => (
        <div key={kl}>
          {kl && <h4>{cev("{0} klasörü", kl)}</h4>}
          {Object.entries(veri)
            .filter(([k]) => k.split("/").slice(0, -1).join("/") === kl)
            .map(([k, v]) => (
              <section key={k} className="pb-veri">
                <h3>{k.split("/").at(-1)}</h3>
                <textarea
                  aria-label={cev("{0} içeriği", k)}
                  rows={Math.min(10, v.split("\n").length + 1)}
                  spellCheck={false}
                  value={v}
                  onChange={(e) => {
                    b.veriYaz({ ...veri, [k]: e.target.value });
                    if (k in gecici) b.geciciYaz(cikar(gecici, k));
                  }}
                />
                <Onizleme ad={k} metin={v} />
                <button
                  type="button"
                  className="pb-metin-dugme"
                  onClick={() => b.veriYaz(cikar(veri, k))}
                >
                  {cev("{0} dosyasını sil", k)}
                </button>
              </section>
            ))}
        </div>
      ))}
      <form
        className="pb-term-yanit"
        onSubmit={(e) => {
          e.preventDefault();
          if (!temiz || engel) return;
          b.veriYaz({ ...veri, [temiz]: BASLANGIC[uzanti(temiz)] ?? "" });
          setAd("");
        }}
      >
        <label htmlFor="pb-veri-ad">{cev("Yeni veri dosyası")}</label>
        <input
          id="pb-veri-ad"
          className="pb-input"
          value={ad}
          maxLength={60}
          placeholder="veri/notlar.csv"
          aria-describedby="pb-veri-aciklama"
          onChange={(e) => setAd(e.target.value)}
        />
        <button type="submit" className="pb-button" disabled={!!engel}>
          {cev("Ekle")}
        </button>
      </form>
      <p id="pb-veri-aciklama" className="pb-js-durum">
        {engel ??
          cev(
            "TXT, CSV ve JSON dosyası örnek içerikle açılır. Klasör için “veri/notlar.csv” gibi yaz.",
          )}
      </p>
    </div>
  );
}
