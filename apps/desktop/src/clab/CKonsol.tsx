import { BilesenDugmesi } from "../bilesen/BilesenDugmesi";
import { cikisKodu, hataBasligi } from "../cpplab/bicim";
import { tuzakAciklamasi } from "../cpplab/tuzak";
import type { Tani } from "../cpplab/types";
import { cev } from "../dil";
import { Terminal } from "../kodlab/Terminal";
import { cHatasi } from "../lessons/c/hataRehberi";
import { diziAnlatimi, diziGozlemi } from "../lessons/diziGozlemi";
import { type CKosusu, cDurumMetni } from "./useCKosu";

const TUZAK_DERSI: Record<string, string> = {
  diziSiniri: "c.k05-diziler",
  sifiraBolme: "c.k02-aritmetik",
  tamsayiTasmasi: "c.k02-tamsayi-turleri",
  bosIsaretci: "c.k06-adres-ve-isaretci",
  gecersizIsaretci: "c.k10-tanimsiz-davranis",
};

function TaniKutusu(p: {
  t: Tani;
  onSatir: (satir: number, sutun?: number) => void;
  onDers: (id: string) => void;
}) {
  const { t } = p;
  const x = cHatasi(t.ileti);
  return (
    <div className="pb-js-hata" role="note" data-uyari={t.tur !== "hata"}>
      <h3>
        {x?.ad ??
          (t.tur === "hata"
            ? cev("Derleyici bu satırı kabul etmedi")
            : cev("Derleyici uyarısı"))}
        {t.satir !== null && (
          <button
            type="button"
            className="pb-button"
            onClick={() => p.onSatir(t.satir as number, t.sutun ?? 1)}
          >
            {cev("{0}. satıra git", t.satir)}
          </button>
        )}
      </h3>
      {x && <p>{x.anlam}</p>}
      {x && (
        <p>
          {cev("Olası neden:")} {x.neden}
        </p>
      )}
      {x?.dogru && (
        <details>
          <summary>{cev("Hatalı ve düzgün örnek")}</summary>
          <pre className="pb-kod-ornek">{x.yanlis}</pre>
          <pre className="pb-kod-ornek">{x.dogru}</pre>
        </details>
      )}
      <p className="pb-js-ozgun">
        {cev("Derleyicinin iletisi")}: <code lang="en">{t.ileti}</code>
      </p>
      {x && (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => p.onDers(x.ders)}
        >
          {cev("Bu konunun dersini aç")}
        </button>
      )}
    </div>
  );
}

export function CKonsol(p: {
  kosu: CKosusu;
  onSatir: (satir: number, sutun?: number) => void;
  onDers: (id: string) => void;
}) {
  const { d, acik, yanitla } = p.kosu;
  const paket = d.hata ?? (acik && acik !== true ? acik : null);
  const tanilar = (d.derleme?.tanilar ?? []).filter((t) => t.tur !== "not");
  const tuzak = d.calisma?.tuzak;
  const g =
    tuzak?.neden === "diziSiniri" ? diziGozlemi(d.kod, tuzak.satir, "c") : null;
  const a = g && diziAnlatimi(g, "c");
  const t = tuzak && tuzakAciklamasi(tuzak, d.calisma?.stderr);
  return (
    <>
      {paket && (
        <div className="pb-js-hata" role="note">
          <h3>
            {hataBasligi(paket)
              .replace("C++ paketi", "derleyici paketi")
              .replace("C++ laboratuvarı", "C laboratuvarı")}
          </h3>
          <p>
            {cev(
              "C programları, C++ laboratuvarının derleyici paketiyle çalışır. Paketi Ayarlar → Bileşenler bölümünden kurabilirsin; dersler ve örnekler paket olmadan da okunur.",
            )}
          </p>
          <p className="pb-js-ozgun">{paket.mesaj}</p>
          {/^(paket|wasi)/.test(paket.tur) && <BilesenDugmesi />}
        </div>
      )}
      {!d.derleme?.basarili &&
        tanilar
          .slice(0, 5)
          .map((x) => (
            <TaniKutusu
              key={`${x.satir}:${x.sutun}:${x.ileti}`}
              t={x}
              onSatir={p.onSatir}
              onDers={p.onDers}
            />
          ))}
      <Terminal
        parcalar={d.parcalar}
        bekliyor={d.durum === "bekliyor"}
        onYanit={yanitla}
        durum={cDurumMetni(p.kosu)}
      >
        {tuzak && t && (
          <div className="pb-js-hata" role="note">
            <h3>
              {t.ad}
              {tuzak.satir !== null && (
                <button
                  type="button"
                  className="pb-button"
                  onClick={() => p.onSatir(tuzak.satir as number)}
                >
                  {cev("{0}. satıra git", tuzak.satir)}
                </button>
              )}
            </h3>
            {a ? (
              <div className="pb-gozlem">
                <p>{a.neden}</p>
                <p>{cev("Şöyle yazabilirsin:")}</p>
                <pre className="pb-kod-ornek">{a.duzeltme}</pre>
              </div>
            ) : (
              <p>
                {t.oneri.replaceAll("nullptr", "NULL").replaceAll("C++", "C")}
              </p>
            )}
            {TUZAK_DERSI[tuzak.neden] && (
              <button
                type="button"
                className="pb-metin-dugme"
                onClick={() => p.onDers(TUZAK_DERSI[tuzak.neden] as string)}
              >
                {cev("Bu konunun dersini aç")}
              </button>
            )}
          </div>
        )}
        {d.calisma && !tuzak && d.calisma.cikis !== 0 && (
          <p>
            {cev(
              "main fonksiyonu {0} döndürdü. 0 dışındaki değer, işin tamamlanmadığını bildirir.",
              cikisKodu(d.calisma.cikis),
            )}
          </p>
        )}
      </Terminal>
      {d.derleme?.basarili && tanilar.length > 0 && (
        <>
          <h3>{cev("Derleyicinin uyarıları")}</h3>
          <p>
            {cev("Program çalıştı, ama derleyici şu satırları kuşkulu buldu.")}
          </p>
          {tanilar.slice(0, 5).map((x) => (
            <TaniKutusu
              key={`${x.satir}:${x.sutun}:${x.ileti}`}
              t={x}
              onSatir={p.onSatir}
              onDers={p.onDers}
            />
          ))}
        </>
      )}
    </>
  );
}
