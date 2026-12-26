import { ASM_KONULARI } from "./asm.ts";
import { ASM_EK } from "./asm-ek.ts";
import { ASM_EK2 } from "./asm-ek2.ts";
import { ASM_EK3 } from "./asm-ek3.ts";
import { ASM_EK4 } from "./asm-ek4.ts";
import { CPP_KONULARI } from "./cpp.ts";
import { CPP_EK } from "./cpp-ek.ts";
import { CPP_EK2 } from "./cpp-ek2.ts";
import { CPP_EK3 } from "./cpp-ek3.ts";
import { CPP_EK4 } from "./cpp-ek4.ts";
import { CPP_EK5 } from "./cpp-ek5.ts";
import type { KonuId } from "./dersler.ts";
import { JS_KONULARI } from "./js.ts";
import { JS_EK } from "./js-ek.ts";
import { JS_EK2 } from "./js-ek2.ts";
import { JS_EK3 } from "./js-ek3.ts";
import { JS_EK4 } from "./js-ek4.ts";
import { JS_EK5 } from "./js-ek5.ts";
import { SQL_KONULARI } from "./sql.ts";
import { SQL_EK } from "./sql-ek.ts";
import { SQL_EK2 } from "./sql-ek2.ts";
import { SQL_EK3 } from "./sql-ek3.ts";
import { SQL_EK4 } from "./sql-ek4.ts";
import { SQL_EK5 } from "./sql-ek5.ts";
import type { Konu } from "./tip.ts";

export const KONULAR: Record<KonuId, Konu<unknown>> = {
  ...CPP_KONULARI,
  ...CPP_EK,
  ...CPP_EK2,
  ...CPP_EK3,
  ...CPP_EK4,
  ...CPP_EK5,
  ...ASM_KONULARI,
  ...ASM_EK,
  ...ASM_EK2,
  ...ASM_EK3,
  ...ASM_EK4,
  ...SQL_KONULARI,
  ...SQL_EK,
  ...SQL_EK2,
  ...SQL_EK3,
  ...SQL_EK4,
  ...SQL_EK5,
  ...JS_KONULARI,
  ...JS_EK,
  ...JS_EK2,
  ...JS_EK3,
  ...JS_EK4,
  ...JS_EK5,
};

/** Metinleri İngilizceye çevrilmiş konular (dil denemesi). */
export const JS_KONU_KIMLIKLERI = Object.keys({
  ...JS_KONULARI,
  ...JS_EK,
  ...JS_EK2,
  ...JS_EK3,
  ...JS_EK4,
  ...JS_EK5,
}) as KonuId[];
