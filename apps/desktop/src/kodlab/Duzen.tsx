import { type RefObject, useEffect, useRef, useState } from "react";
import { registerEscapeMenu } from "../app/escape";
import { cev } from "../dil";
import { Splitter } from "../prototype/Splitter";

/** Editörün iki sütunlu görünümdeki payı, yüzde. */
const PAY = { ilk: 53, enAz: 30, enCok: 75 };
interface Sakli {
  /** Dosya listesi açık mı. */
  sol: boolean;
  pay: number;
}
const ILK: Sakli = { sol: true, pay: PAY.ilk };
const sinirla = (n: number) =>
  Math.min(PAY.enCok, Math.max(PAY.enAz, Math.round(n)));

function oku(anahtar: string): Sakli {
  try {
    const x = JSON.parse(localStorage.getItem(anahtar) ?? "null");
    if (typeof x?.sol === "boolean" && Number.isFinite(x.pay))
      return { sol: x.sol, pay: sinirla(x.pay) };
  } catch {
    // Bozuk kayıtta ilk düzen açılır.
  }
  return ILK;
}

export interface LabDuzeni extends Sakli {
  /** Yalnız editör görünür; kaydedilmez. */
  genis: boolean;
  degistir: (y: Partial<Sakli & { genis: boolean }>) => void;
  kutu: RefObject<HTMLDivElement | null>;
}

/** Laboratuvarın düzeni profil ve ekran başına hatırlanır (0.9.8). */
export function useLabDuzeni(profil: string, ekran: string): LabDuzeni {
  const anahtar = `lab-duzen-${profil}/${ekran}`;
  const [d, setD] = useState(() => oku(anahtar));
  const [genis, setGenis] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  useEffect(
    () => (genis ? registerEscapeMenu(() => setGenis(false)) : undefined),
    [genis],
  );
  return {
    ...d,
    genis,
    kutu,
    degistir: ({ genis: g, ...y }) => {
      if (g !== undefined) setGenis(g);
      if (!("sol" in y) && !("pay" in y)) return;
      const yeni = { ...d, ...y };
      yeni.pay = sinirla(yeni.pay);
      setD(yeni);
      try {
        localStorage.setItem(anahtar, JSON.stringify(yeni));
      } catch {
        // Yer yoksa düzen yalnız bu açılışta geçerlidir.
      }
    },
  };
}

export function DuzenDugmeleri({ d }: { d: LabDuzeni }) {
  return (
    <>
      {!d.genis && (
        <button
          type="button"
          className="pb-button"
          aria-expanded={d.sol}
          onClick={() => d.degistir({ sol: !d.sol })}
        >
          {d.sol ? cev("Dosyaları gizle") : cev("Dosyaları göster")}
        </button>
      )}
      <button
        type="button"
        className="pb-button"
        aria-pressed={d.genis}
        title={cev(
          "Yalnız editör kalır. Çalıştırınca ya da editör dışında Esc’e basınca eski düzene döner.",
        )}
        onClick={() => d.degistir({ genis: !d.genis })}
      >
        {d.genis ? cev("Editörü küçült") : cev("Editörü büyüt")}
      </button>
      {!d.genis && (!d.sol || d.pay !== PAY.ilk) && (
        <button
          type="button"
          className="pb-button"
          onClick={() => d.degistir(ILK)}
        >
          {cev("Düzeni sıfırla")}
        </button>
      )}
    </>
  );
}

/** Editör ile sonuç paneli arasındaki ayırıcı; yalnız iki sütunlu görünümde vardır. */
export function EditorAyirici({ d }: { d: LabDuzeni }) {
  const en = d.kutu.current?.clientWidth || 1000;
  return (
    <Splitter
      orientation="vertical"
      label={cev("Editör ile sonuç arasındaki sınır")}
      controls="pb-lab-editor"
      value={(d.pay * en) / 100}
      min={(PAY.enAz * en) / 100}
      max={(PAY.enCok * en) / 100}
      panelSide="before"
      onChange={(n) => d.degistir({ pay: (n * 100) / en })}
    />
  );
}
