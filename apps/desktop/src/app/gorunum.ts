import { IN_TAURI, setUiZoom } from "./platform.ts";
import type { Settings } from "./settings.ts";

/**
 * 0.8.14 erişilebilirlik tercihlerini belgeye uygular. Yazı boyutu, tarayıcıdaki
 * Ctrl + artı gibi bütün arayüzü yakınlaştırır; yerleşim pencere daralmış gibi davranır.
 * Karşıtlık, style.css içindeki renk değişkenlerini değiştirir.
 */
let uygulanan = 100;

/** Uygulama ayarı ya da Windows tercihi hareketi kapatmış mı? */
export const hareketAz = () =>
  document.documentElement.dataset.hareket === "az" ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export function gorunumUygula(a: Settings["accessibility"]) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.karsitlik = a.contrast;
  document.documentElement.dataset.tema = a.tema;
  document.documentElement.dataset.hareket = a.azHareket ? "az" : "normal";
  if (!IN_TAURI || a.uiScale === uygulanan) return;
  const onceki = uygulanan;
  uygulanan = a.uiScale;
  setUiZoom(a.uiScale).catch(() => {
    // Yakınlaştırılamazsa arayüz normal boyutta kalır; sonraki değişiklikte yeniden denenir.
    uygulanan = onceki;
  });
}
