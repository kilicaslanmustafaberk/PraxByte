/** Gerçek MySQL ve SQL Server laboratuvarının Rust köprüsü (0.9.7). */
import { IN_TAURI } from "../app/platform.ts";
import type { Calisma, TabloBilgisi } from "../sqlortam/motor.ts";

export type GercekMotor = "mysql" | "sqlserver";
export interface MotorDurumu {
  mysql: "yok" | "kapali" | "acik";
  mysqlSurum: string;
  mysqlBoyut: number;
  mysqlPort: number | null;
  sqlserver: "yok" | "kapali" | "acik";
  sqlserverSurum: string | null;
  sqlserverKlasor: boolean;
  sqlserverSurucu: boolean;
  indirme: {
    kimlik: string;
    durum: "iniyor" | "denetleniyor" | "durdu" | "hata" | "bitti";
    toplam: number;
    inen: number;
    hata: { kod: string; ileti: string } | null;
  } | null;
}
async function cagir<T>(komut: string, a: Record<string, unknown> = {}) {
  const { invoke } = await import("@tauri-apps/api/core");
  return invoke<T>(komut, a);
}
export const motorDurumu = () =>
  IN_TAURI ? cagir<MotorDurumu>("motor_durum") : Promise.resolve(null);
export interface MotorYedegi {
  ad: string;
  boyut: number;
  zaman: number;
}
/** `ac` var olan alanı açar, yoksa kurar. Öteki ikisi alanı değiştirmeden önce yedeğini alır. */
export type AcmaKipi = "ac" | "sifirla" | { yedekten: string };
export const motorAc = (
  motor: GercekMotor,
  alan: string,
  kurulum: string,
  kip: AcmaKipi,
) =>
  cagir<{ surum: string; tablolar: TabloBilgisi[]; onceki: boolean }>(
    "motor_ac",
    { motor, alan, kurulum, kip },
  );
export const motorYedekle = (motor: GercekMotor, alan: string) =>
  cagir<MotorYedegi[]>("motor_yedekle", { motor, alan });
export const motorYedekler = (motor: GercekMotor, alan: string) =>
  cagir<[klasor: string, yedekler: MotorYedegi[]]>("motor_yedekler", {
    motor,
    alan,
  });
export const motorCalistir = (motor: GercekMotor, betik: string) =>
  cagir<Calisma>("motor_calistir", { motor, betik });
export const motorIptal = () => cagir<void>("motor_iptal");
export const motorKapat = (motor: GercekMotor) =>
  cagir<void>("motor_kapat", { motor });
export const motorIndir = () => cagir<void>("motor_indir");
export const motorIndirmeDurdur = () => cagir<void>("motor_indirme_durdur");
export const motorKaldir = (veri: boolean) =>
  cagir<void>("motor_kaldir", { veri });
