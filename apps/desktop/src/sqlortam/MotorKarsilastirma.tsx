import { useEffect, useState } from "react";
import { cev } from "../dil";
import denendi from "./denendi.json";
import { type YerelMotor, yerelMotorlar } from "./motor.ts";
import { MOTOR_ADI, MOTOR_FARKLARI, type MotorId } from "./motorFarklari.ts";

const MOTORLAR: MotorId[] = ["sqlite", "sqlserver", "mysql"];

/** Aynı işin üç motordaki yazımı ve bu bilgisayarda hangi motorların bulunduğu (0.9.6). */
export function MotorKarsilastirma(props: { onMotor?: () => void }) {
  const [id, setId] = useState(MOTOR_FARKLARI[0]?.id ?? "");
  const [yerel, setYerel] = useState<YerelMotor[] | null>(null);
  useEffect(() => {
    let canli = true;
    void yerelMotorlar().then((l) => canli && setYerel(l));
    return () => {
      canli = false;
    };
  }, []);
  const f = MOTOR_FARKLARI.find((x) => x.id === id) ?? MOTOR_FARKLARI[0];
  if (!f) return null;
  return (
    <>
      <h2>{cev("Üç motorda aynı iş")}</h2>
      <label>
        {cev("Konu")}
        <select
          className="pb-select"
          value={f.id}
          onChange={(e) => setId(e.target.value)}
        >
          {MOTOR_FARKLARI.map((x) => (
            <option key={x.id} value={x.id}>
              {x.ad}
            </option>
          ))}
        </select>
      </label>
      <p>{f.aciklama}</p>
      {MOTORLAR.map((m) => (
        <section key={m} aria-label={MOTOR_ADI[m]} className="pb-so-motor">
          <h3>{MOTOR_ADI[m]}</h3>
          <pre className="pb-code">
            <code>{f.yazim[m]}</code>
          </pre>
        </section>
      ))}
      <p className="pb-demo-note">
        <strong>{cev("Dikkat:")}</strong> {f.tuzak}
      </p>
      <p className="pb-demo-note">
        {cev(
          "SQLite ve MySQL yazımları gerçek motorda denenmiştir ({0}). SQL Server yazımları Microsoft belgelerine göredir.",
          denendi.mysql.surum,
        )}
      </p>
      {props.onMotor && (
        <button type="button" className="pb-button" onClick={props.onMotor}>
          {cev("Gerçek MySQL ya da SQL Server’da dene")}
        </button>
      )}
      {yerel && (
        <>
          <h2>{cev("Bu bilgisayardaki motorlar")}</h2>
          <ul>
            {yerel.map((x) => (
              <li key={x.kimlik}>
                <strong>{MOTOR_ADI[x.kimlik]}</strong>:{" "}
                {x.kimlik === "sqlite"
                  ? cev(
                      "{0}, PraxByte ile gelir ve sorguların burada çalışır",
                      x.surum ?? "",
                    )
                  : x.bulundu
                    ? cev(
                        "{0} kurulu. PraxByte var olan sunuculara ve verilere bağlanmaz; kendi ayrı örneğini açar.",
                        x.surum ?? "",
                      )
                    : cev("bulunamadı; dersler ve görevler için gerekmez")}
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
