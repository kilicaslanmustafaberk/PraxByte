import { ASM_KONULARI } from "./asm.ts";
import { ASM_EK } from "./asm-ek.ts";
import { CPP_KONULARI } from "./cpp.ts";
import { CPP_EK } from "./cpp-ek.ts";
import type { KonuId } from "./dersler.ts";
import { SQL_KONULARI } from "./sql.ts";
import { SQL_EK } from "./sql-ek.ts";
import type { Konu } from "./tip.ts";

export const KONULAR: Record<KonuId, Konu<unknown>> = {
  ...CPP_KONULARI,
  ...CPP_EK,
  ...ASM_KONULARI,
  ...ASM_EK,
  ...SQL_KONULARI,
  ...SQL_EK,
};
