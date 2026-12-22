import { Bolum, Ogrenci } from "../lessons/tsql/veri";

export type LabId = "asm8086" | "cpp" | "tsql";

function Kod(props: { satirlar: string[]; etkin: number }) {
  return (
    <pre className="pb-oniz-kod">
      {props.satirlar.map((s, i) => (
        <span key={s} data-etkin={i === props.etkin || undefined}>
          {`${s}\n`}
        </span>
      ))}
    </pre>
  );
}

const YAZMACLAR = [
  ["AX", "1234"],
  ["BX", "1234"],
  ["CX", "0000"],
  ["SP", "FFFE"],
] as const;

const ogrenciler = Ogrenci.satirlar.slice(0, 2);
const bolumAdi = (id: unknown) =>
  String(Bolum.satirlar.find((b) => b[0] === id)?.[1] ?? "");

/**
 * Laboratuvarların gerçek ekranından sadeleştirilmiş görünüş. Baytlar NASM çıktısıdır, tablo
 * değerleri dersteki veritabanından okunur. Yalnız tanıtım içindir; ekran okuyucu atlar.
 */
export function Onizleme({ lab }: { lab: LabId }) {
  return (
    <div className="pb-oniz" data-lab={lab} aria-hidden="true">
      {lab === "asm8086" && (
        <>
          <Kod
            satirlar={[
              "mov ax, 1234h",
              "mov bx, ax",
              "add ax, 2",
              "push ax",
              "hlt",
            ]}
            etkin={1}
          />
          <dl className="pb-oniz-yazmac">
            {YAZMACLAR.map(([ad, deger]) => (
              <div key={ad} data-etkin={ad === "BX" || undefined}>
                <dt>{ad}</dt>
                <dd>{`${deger}h`}</dd>
              </div>
            ))}
          </dl>
          <pre className="pb-oniz-kod">
            {"0100  B8 34 12 89 C3 83\n0106  C0 02 50 F4"}
          </pre>
        </>
      )}
      {lab === "cpp" && (
        <>
          <Kod
            satirlar={[
              "#include <iostream>",
              "int main() {",
              "  for (int i = 1; i <= 3; i++)",
              '    std::cout << "Tur " << i << "\\n";',
              "}",
            ]}
            etkin={2}
          />
          <pre className="pb-oniz-kod" data-terminal>
            {"Tur 1\nTur 2\nTur 3\n\nÇıkış kodu: 0"}
          </pre>
        </>
      )}
      {lab === "tsql" && (
        <>
          <Kod
            satirlar={[
              "SELECT o.Ad, b.Ad AS Bolum",
              "FROM Ogrenci AS o",
              "INNER JOIN Bolum AS b",
              "  ON o.BolumId = b.BolumId;",
            ]}
            etkin={2}
          />
          <table>
            <tbody>
              <tr>
                <th>Ad</th>
                <th>BolumId</th>
              </tr>
              {ogrenciler.map((o, i) => (
                <tr key={String(o[0])} data-etkin={!i || undefined}>
                  <td>{o[1]}</td>
                  <td>{o[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <tbody>
              <tr>
                <th>Ad</th>
                <th>Bolum</th>
              </tr>
              {ogrenciler.map((o, i) => (
                <tr key={String(o[0])} data-etkin={!i || undefined}>
                  <td>{o[1]}</td>
                  <td>{bolumAdi(o[3])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
