import { cev } from "../dil";
import { Bolum, Ogrenci } from "../lessons/tsql/veri";

export type LabId =
  | "asm8086"
  | "cpp"
  | "tsql"
  | "javascript"
  | "web"
  | "git"
  | "python"
  | "c"
  | "elektronik";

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
            {cev("Tur 1\nTur 2\nTur 3\n\nÇıkış kodu: 0")}
          </pre>
        </>
      )}
      {lab === "javascript" && (
        <>
          <Kod
            satirlar={[
              "let toplam = 0;",
              "for (const n of [1, 2, 3, 4, 5]) {",
              "  toplam += n;",
              "}",
              "console.log(toplam);",
            ]}
            etkin={2}
          />
          <pre className="pb-oniz-kod" data-terminal>
            {cev("15\n\nProgram bitti.")}
          </pre>
        </>
      )}
      {lab === "elektronik" && (
        <>
          <Kod
            satirlar={[
              "void loop() {",
              "  digitalWrite(13, HIGH);",
              "  delay(1000);",
              "  digitalWrite(13, LOW);",
              "  delay(500);",
              "}",
            ]}
            etkin={1}
          />
          <svg viewBox="0 0 150 60" className="pb-oniz-devre">
            <title>{cev("Devre")}</title>
            <path d="M10 50V20H34M74 20H96M124 20H140V50H10" />
            <rect x="34" y="12" width="40" height="16" rx="6" />
            <circle cx="110" cy="20" r="13" />
          </svg>
        </>
      )}
      {lab === "c" && (
        <>
          <Kod
            satirlar={[
              "int sayi = 7;",
              "int *adres = &sayi;",
              "*adres = 12;",
              'printf("%d\\n", sayi);',
            ]}
            etkin={2}
          />
          <pre className="pb-oniz-kod" data-terminal>
            {cev("12\n\nProgram başarıyla bitti.")}
          </pre>
        </>
      )}
      {lab === "python" && (
        <>
          <Kod
            satirlar={[
              "toplam = 0",
              "for n in [1, 2, 3, 4, 5]:",
              "    toplam += n",
              'print("Toplam:", toplam)',
            ]}
            etkin={2}
          />
          <pre className="pb-oniz-kod" data-terminal>
            {cev("Toplam: 15\n\nProgram bitti.")}
          </pre>
        </>
      )}
      {lab === "git" && (
        <>
          <Kod
            satirlar={[
              "git switch -c menu",
              "git add menu.txt",
              "git commit -m 'Menü'",
              "git switch main",
              "git merge menu",
            ]}
            etkin={4}
          />
          <svg className="pb-oniz-dal" aria-hidden="true" viewBox="0 0 150 90">
            <path d="M15 65H135M15 65Q40 65 45 25H95Q105 65 135 65" />
            {[
              [15, 65],
              [60, 25],
              [95, 25],
              [80, 65],
              [135, 65],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="7" />
            ))}
          </svg>
        </>
      )}
      {lab === "web" && (
        <>
          <Kod
            satirlar={[
              ".kart {",
              "  width: 120px;",
              "  padding: 12px;",
              "  border: 4px solid;",
              "}",
            ]}
            etkin={2}
          />
          <div className="pb-oniz-kutu">
            <span>
              <b>{"120"}</b>
            </span>
          </div>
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
                <th>{cev("Ad")}</th>
                <th>{"BolumId"}</th>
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
                <th>{cev("Ad")}</th>
                <th>{"Bolum"}</th>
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
