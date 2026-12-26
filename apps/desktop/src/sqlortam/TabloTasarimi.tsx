import { useState } from "react";
import { cev } from "../dil";
import { Icon } from "../ui/icons";
import { MOTOR_ADI, type MotorId } from "./motorFarklari.ts";
import {
  BOS_TASARIM,
  ORNEK_TASARIM,
  type Sutun,
  type Tablo,
  TUR_ADI,
  type Tur,
  tasarimSorunlari,
  tasarimSql,
} from "./tasarim.ts";

/**
 * Görsel tablo tasarımı (0.9.6): tablo, sütun, tür, birincil ve yabancı anahtar seçilir; SQL kodu yanında
 * oluşur. Kod yalnız öğrenci isterse editöre geçer ve yalnız bellekteki çalışma veritabanında çalışır.
 */
export function TabloTasarimi(p: { onKullan: (sql: string) => void }) {
  const [l, setL] = useState<Tablo[]>(ORNEK_TASARIM);
  const [motor, setMotor] = useState<MotorId>("sqlite");
  const sorun = tasarimSorunlari(l);
  const tablo = (i: number, y: Partial<Tablo>) =>
    setL((e) => e.map((t, n) => (n === i ? { ...t, ...y } : t)));
  const sutun = (i: number, k: number, y: Partial<Sutun>) =>
    tablo(i, {
      sutunlar: (l[i]?.sutunlar ?? []).map((s, n) =>
        n === k ? { ...s, ...y } : s,
      ),
    });
  return (
    <div className="pb-tt">
      <p>
        {cev(
          "Tabloları burada kur; SQL kodu aşağıda oluşur. Her tablonun satırlarını ayıran bir birincil anahtarı olmalı. Başka tabloya bağlanan sütun yabancı anahtardır.",
        )}
      </p>
      {l.map((t, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: tablolar yalnız sonda eklenir, yerleri değişmez
        <fieldset key={i} className="pb-tt-tablo">
          <legend>{t.ad || cev("Adsız tablo")}</legend>
          <div className="pb-tt-bas">
            <label>
              {cev("Tablo adı")}
              <input
                className="pb-input"
                value={t.ad}
                maxLength={40}
                onChange={(e) => tablo(i, { ad: e.target.value })}
              />
            </label>
            <button
              type="button"
              className="pb-button"
              onClick={() => setL((e) => e.filter((_, n) => n !== i))}
            >
              {cev("{0} tablosunu sil", t.ad || i + 1)}
            </button>
          </div>
          {t.sutunlar.map((s, k) => {
            const ad = s.ad || cev("{0}. sütun", k + 1);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: sütunlar sırasıyla düzenlenir
              <div key={k} className="pb-tt-sutun">
                <input
                  className="pb-input"
                  aria-label={cev("{0}: sütun adı", ad)}
                  value={s.ad}
                  maxLength={40}
                  onChange={(e) => sutun(i, k, { ad: e.target.value })}
                />
                <select
                  className="pb-select"
                  aria-label={cev("{0}: tür", ad)}
                  value={s.tur}
                  onChange={(e) => sutun(i, k, { tur: e.target.value as Tur })}
                >
                  {Object.entries(TUR_ADI).map(([id, x]) => (
                    <option key={id} value={id}>
                      {x}
                    </option>
                  ))}
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={s.birincil}
                    onChange={(e) =>
                      tablo(i, {
                        sutunlar: t.sutunlar.map((x, n) => ({
                          ...x,
                          birincil: n === k && e.target.checked,
                        })),
                      })
                    }
                  />{" "}
                  {cev("Birincil anahtar")}
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={s.zorunlu || s.birincil}
                    disabled={s.birincil}
                    onChange={(e) => sutun(i, k, { zorunlu: e.target.checked })}
                  />{" "}
                  {cev("Boş olamaz")}
                </label>
                <select
                  className="pb-select"
                  aria-label={cev("{0}: bağlandığı tablo", ad)}
                  value={s.hedef ?? ""}
                  onChange={(e) =>
                    sutun(i, k, { hedef: e.target.value || null })
                  }
                >
                  <option value="">{cev("Bağlantı yok")}</option>
                  {l
                    .filter((x) => x.ad)
                    .map((x) => (
                      <option key={x.ad} value={x.ad}>
                        {cev("{0} tablosuna bağlı", x.ad)}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  className="pb-icon-button"
                  aria-label={cev("{0} sütununu sil", ad)}
                  title={cev("{0} sütununu sil", ad)}
                  onClick={() =>
                    tablo(i, {
                      sutunlar: t.sutunlar.filter((_, n) => n !== k),
                    })
                  }
                >
                  <Icon name="close" size={14} />
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className="pb-button"
            onClick={() =>
              tablo(i, {
                sutunlar: [
                  ...t.sutunlar,
                  {
                    ad: "",
                    tur: "metin",
                    birincil: false,
                    zorunlu: false,
                    hedef: null,
                  },
                ],
              })
            }
          >
            <Icon name="plus" size={14} />
            {cev("Sütun ekle")}
          </button>
        </fieldset>
      ))}
      <div className="pb-ex-actions">
        <button
          type="button"
          className="pb-button"
          disabled={l.length >= 8}
          onClick={() => setL((e) => [...e, structuredClone(BOS_TASARIM)])}
        >
          <Icon name="plus" size={14} />
          {cev("Tablo ekle")}
        </button>
      </div>
      <div role="status">
        {sorun.length > 0 && (
          <ul className="pb-tt-sorun">
            {sorun.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        )}
      </div>
      <label>
        {cev("SQL yazımı")}
        <select
          className="pb-select"
          value={motor}
          onChange={(e) => setMotor(e.target.value as MotorId)}
        >
          {Object.entries(MOTOR_ADI).map(([id, x]) => (
            <option key={id} value={id}>
              {x}
            </option>
          ))}
        </select>
      </label>
      <pre className="pb-code">
        <code>{tasarimSql(l, motor)}</code>
      </pre>
      <button
        type="button"
        className="pb-button pb-button-primary"
        disabled={motor !== "sqlite" || sorun.length > 0 || !l.length}
        onClick={() => p.onKullan(tasarimSql(l, "sqlite"))}
      >
        {cev("Kodu yeni sorguda aç")}
      </button>
      {motor !== "sqlite" && (
        <p className="pb-demo-note">
          {cev(
            "Çalışma alanındaki motor SQLite olduğu için yalnız SQLite yazımı burada çalıştırılabilir.",
          )}
        </p>
      )}
    </div>
  );
}
