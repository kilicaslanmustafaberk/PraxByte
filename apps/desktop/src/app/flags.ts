import { CURRENT_DOCUMENT } from "./navigation";
import { appFlags } from "./platform";

/**
 * Çalışma bayrakları. Ölçüm modu (PRAXBYTE_OLCUM=1) yalnız ölçüm betiği içindir: tanılama
 * sekmesini açar ve stil politikasının (CSP) gerçekten uygulandığını denetler.
 */
interface CspReport {
  belge: string;
  nonce_var: boolean;
  /** Nonce'suz satır içi <style> engellendi mi? */
  satir_ici_stil_engellendi: boolean;
  /** Denetimden sonra yakalanan politika ihlali sayısı. */
  ihlal: number;
  ihlal_ornekleri: string[];
}

const flags = { measurement: false, csp: null as CspReport | null };

function probeCsp(): CspReport {
  const meta =
    document.querySelector<HTMLMetaElement>('meta[name="pb-style-nonce"]')
      ?.content ?? "";
  const probe = document.createElement("div");
  probe.id = "pb-csp-probe";
  document.body.append(probe);
  const style = document.createElement("style");
  style.textContent = "#pb-csp-probe{width:7px}";
  document.head.append(style);
  const blocked = getComputedStyle(probe).width !== "7px";
  style.remove();
  probe.remove();
  const report: CspReport = {
    belge: CURRENT_DOCUMENT,
    nonce_var: meta !== "" && !meta.startsWith("__TAURI"),
    satir_ici_stil_engellendi: blocked,
    ihlal: 0,
    ihlal_ornekleri: [],
  };
  // Denetimin kendi ihlali sayılmasın diye dinleyici sonra eklenir.
  window.setTimeout(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      report.ihlal += 1;
      if (report.ihlal_ornekleri.length < 5)
        report.ihlal_ornekleri.push(`${e.violatedDirective} ${e.blockedURI}`);
    });
  }, 200);
  return report;
}

export async function initFlags(): Promise<void> {
  const f = await appFlags();
  flags.measurement = f.measurement;
  if (f.measurement) flags.csp = probeCsp();
}

export const appFlagsSnapshot = () => flags;
