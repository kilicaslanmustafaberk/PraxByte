import { cev } from "../dil";
import { Terminal } from "../kodlab/Terminal";
import { pyHatasi } from "../lessons/python/hataRehberi";
import { gozlemMetni } from "./gozlemMetni";
import type { PyHatasi } from "./tip";
import { type PyKosusu, pyDurumMetni } from "./usePyKosu";

export const pyIleti = (h: PyHatasi) =>
  h.ileti ? `${h.ad}: ${h.ileti}` : h.ad;

export function PyHataKutusu(p: {
  hata: PyHatasi;
  onSatir?: ((satir: number, sutun?: number) => void) | undefined;
  onDers?: ((id: string) => void) | undefined;
}) {
  const { hata: h } = p;
  const x = pyHatasi(pyIleti(h));
  const g = gozlemMetni(h);
  return (
    <div className="pb-js-hata" role="note">
      <h3>
        {x?.ad ?? cev("Program bir hatayla durdu")}
        {h.satir !== null && p.onSatir && (
          <button
            type="button"
            className="pb-button"
            onClick={() => p.onSatir?.(h.satir as number, h.sutun ?? 1)}
          >
            {cev("{0}. satıra git", h.satir)}
          </button>
        )}
      </h3>
      {g && (
        <div className="pb-gozlem">
          <p>{g.neden}</p>
          {g.duzeltme && (
            <>
              <p>{cev("Şöyle yazabilirsin:")}</p>
              <pre className="pb-kod-ornek">{g.duzeltme}</pre>
            </>
          )}
        </div>
      )}
      {x && <p>{x.anlam}</p>}
      {x && !g && (
        <p>
          {cev("Olası neden:")} {x.neden}
        </p>
      )}
      {h.yigin.length > 1 && (
        <p>
          {cev("Çağrı sırası:")}{" "}
          {h.yigin
            .map(([ad, s]) =>
              ad === "<module>"
                ? cev("ana program, {0}. satır", s)
                : cev("{0} fonksiyonu, {1}. satır", ad, s),
            )
            .join(" → ")}
        </p>
      )}
      {x && !g?.duzeltme && (
        <details>
          <summary>{cev("Hatalı ve düzgün örnek")}</summary>
          <pre className="pb-kod-ornek">{x.yanlis}</pre>
          <pre className="pb-kod-ornek">{x.dogru}</pre>
        </details>
      )}
      <p className="pb-js-ozgun">
        {cev("Python’un iletisi")}
        {h.dosya
          ? ` (${h.dosya})`
          : h.satir
            ? ` (${cev("satır {0}", h.satir)})`
            : ""}
        : <code lang="en">{pyIleti(h)}</code>
      </p>
      {x && p.onDers && (
        <button
          type="button"
          className="pb-metin-dugme"
          onClick={() => p.onDers?.(x.ders)}
        >
          {cev("Bu konunun dersini aç")}
        </button>
      )}
    </div>
  );
}

export function PyKonsol(p: {
  kosu: PyKosusu;
  onSatir?: (satir: number, sutun?: number) => void;
  onDers?: (id: string) => void;
}) {
  const { d, yanitla } = p.kosu;
  return (
    <Terminal
      parcalar={d.parcalar}
      bekliyor={d.durum === "bekliyor"}
      onYanit={yanitla}
      durum={pyDurumMetni(d)}
    >
      {d.sonuc?.hata && d.sonuc.bitis === "hata" && (
        <PyHataKutusu
          hata={d.sonuc.hata}
          onSatir={p.onSatir}
          onDers={p.onDers}
        />
      )}
    </Terminal>
  );
}
