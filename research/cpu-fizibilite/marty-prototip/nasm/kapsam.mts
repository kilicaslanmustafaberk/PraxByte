// 0.6C.14D.2: komut kapsamı programları. Her program sabit bir koddur; işlenen değerleri
// başlangıç değerleriyle (init) taranır. Böylece aynı kod bir kez çevrilir, birçok durumda
// iki modelde de çalıştırılır. Değerler sınır durumlarını kapsayacak biçimde seçildi.

export interface Kapsam {
  grup: string;
  ad: string;
  kod: string[];
  init: Record<string, number>;
}

const V8 = [0x00, 0x01, 0x0f, 0x3c, 0x55, 0x7f, 0x80, 0xaa, 0xff];
const V16 = [0x0000, 0x0001, 0x00ff, 0x0f0f, 0x1234, 0x7fff, 0x8000, 0xfedc, 0xffff];
const SAY = [0, 1, 2, 3, 7, 8, 9, 15, 16, 17];

export function* kapsam(): Generator<Kapsam> {
  const p = (grup: string, ad: string, kod: string[], inits: Record<string, number>[]) =>
    inits.map((init, i) => ({ grup, ad: `${ad} #${i}`, kod, init }));
  const ikili = (a: number[], b: number[], ra: string, rb: string, ek: Record<string, number> = {}) =>
    a.flatMap((x) => b.map((y) => ({ [ra]: x, [rb]: y, ...ek })));

  // Veri aktarımı
  yield* p("veri", "mov ve xchg", ["mov ax, 1234h", "mov bl, al", "mov bh, 0FEh", "xchg ax, bx", "xchg cl, ah", "mov dx, cx", "mov si, 0300h", "mov [si], ax", "mov di, [si]", "mov byte [si+2], 7Fh", "mov word [0302h+1], 0A55Ah"], [{}]);
  yield* p("veri", "lea", ["lea ax, [bx+si+12h]", "lea cx, [bp+di-2]", "lea dx, [0400h]"], ikili(V16, [0, 0xfffe], "BX", "SI", { BP: 0x8000, DI: 3 }));
  yield* p("veri", "xlat", ["mov bx, 0300h", "xlatb"], V8.map((v) => ({ AL: v, "b:0x300": 1, [`b:${0x300 + v}`]: v ^ 0x5a })));
  yield* p("veri", "lahf sahf", ["lahf", "mov bl, ah", "mov ah, 0D5h", "sahf", "lahf"], [{ CF: 1, ZF: 1 }, { SF: 1, PF: 1 }, {}]);
  yield* p("veri", "pushf popf", ["pushf", "pop ax", "mov bx, 0FED5h", "push bx", "popf", "pushf", "pop cx"], [{}, { CF: 1, DF: 1 }]);
  yield* p("veri", "cbw cwd", ["cbw", "mov bx, ax", "cwd"], V8.map((v) => ({ AX: 0x1200 | v })));
  yield* p("veri", "segment", ["mov ax, 0300h", "mov es, ax", "mov bx, es", "push es", "pop ds", "mov cx, ds"], [{}]);

  // Aritmetik ve mantık (8 ve 16 bit, değer taraması)
  for (const op of ["add", "sub", "cmp", "and", "or", "xor", "test"]) {
    yield* p("aritmetik-mantik", `${op} 8`, [`${op} al, bl`], ikili(V8, V8, "AL", "BL"));
    yield* p("aritmetik-mantik", `${op} 16`, [`${op} ax, bx`], ikili(V16, V16, "AX", "BX"));
  }
  for (const op of ["adc", "sbb"]) {
    for (const cf of [0, 1]) {
      yield* p("aritmetik-mantik", `${op} 8 CF=${cf}`, [`${op} al, bl`], ikili(V8, V8, "AL", "BL", { CF: cf }));
      yield* p("aritmetik-mantik", `${op} 16 CF=${cf}`, [`${op} ax, bx`], ikili(V16, V16, "AX", "BX", { CF: cf }));
    }
  }
  for (const op of ["inc", "dec", "neg", "not"]) {
    yield* p("aritmetik-mantik", `${op} 8`, [`${op} al`], V8.map((v) => ({ AL: v, CF: 1 })));
    yield* p("aritmetik-mantik", `${op} 16`, [`${op} ax`], V16.map((v) => ({ AX: v })));
  }
  yield* p("aritmetik-mantik", "bellek işlenenli", ["mov si, 0300h", "add word [si], bx", "sub byte [si+2], 5", "inc word [si+4]", "neg byte [si+1]", "and [si+6], bl"], ikili(V16.slice(0, 5), V8.slice(0, 5), "w:0x300", "BX"));

  // Çarpma ve bölme
  yield* p("carpma-bolme", "mul 8", ["mul bl"], ikili(V8, V8, "AL", "BL"));
  yield* p("carpma-bolme", "imul 8", ["imul bl"], ikili(V8, V8, "AL", "BL"));
  yield* p("carpma-bolme", "mul 16", ["mul bx"], ikili(V16, V16, "AX", "BX"));
  yield* p("carpma-bolme", "imul 16", ["imul bx"], ikili(V16, V16, "AX", "BX"));
  const bolen8 = [1, 2, 3, 7, 0x10, 0x7f, 0x80, 0xff];
  const bolunen16 = [0, 1, 0x7f, 0xff, 0x1234, 0x7f00, 0x8000, 0xfffe];
  yield* p("carpma-bolme", "div 8", ["div bl"], ikili(bolunen16, bolen8, "AX", "BL"));
  yield* p("carpma-bolme", "idiv 8", ["idiv bl"], ikili(bolunen16, bolen8, "AX", "BL"));
  yield* p("carpma-bolme", "div 16", ["div bx"], ikili([0, 1, 0x1234, 0xffff], [1, 3, 0x100, 0x7fff, 0xffff], "AX", "BX", { DX: 0x0012 }));
  yield* p("carpma-bolme", "idiv 16", ["idiv bx"], ikili([0, 1, 0x1234, 0xffff], [1, 3, 0x100, 0x7fff, 0xffff], "AX", "BX", { DX: 0xffff }));
  yield* p("carpma-bolme", "sıfıra bölme", ["div bl"], [{ AX: 5, BL: 0 }]);

  // Kaydırma ve döndürme
  for (const op of ["shl", "shr", "sar", "rol", "ror", "rcl", "rcr"]) {
    yield* p("kaydirma", `${op} 1`, [`${op} al, 1`, `${op} bx, 1`], V8.flatMap((v) => [0, 1].map((cf) => ({ AL: v, BX: (v << 8) | v, CF: cf }))));
    yield* p("kaydirma", `${op} cl`, [`${op} al, cl`, `${op} bx, cl`], SAY.flatMap((c) => [0x81, 0x7e].map((v) => ({ AL: v, BX: v * 0x0101, CL: c, CF: 1 }))));
  }

  // Koşullu ve koşulsuz atlamalar
  const jcc = ["je", "jne", "ja", "jae", "jb", "jbe", "jg", "jge", "jl", "jle", "js", "jns", "jo", "jno", "jp", "jnp", "jc", "jnc", "jz", "jnz", "jna", "jnae", "jnb", "jnbe", "jng", "jnge", "jnl", "jnle", "jpe", "jpo"];
  const sec = [0x0000, 0x0001, 0x7fff, 0x8000, 0xffff];
  for (const j of jcc)
    yield* p("atlama", j, ["cmp ax, bx", `${j} evet`, "mov cx, 0", "jmp son", "evet: mov cx, 1", "son: nop"], ikili(sec, sec, "AX", "BX"));

  // Döngüler
  yield* p("dongu", "loop", ["dongu: add ax, cx", "loop dongu"], [1, 2, 5, 10].map((c) => ({ CX: c })));
  yield* p("dongu", "loope", ["dongu: inc si", "cmp byte [si+02FFh], 0", "loope dongu"], [{ CX: 5 }, { CX: 5, "b:0x302": 1 }]);
  yield* p("dongu", "loopne", ["dongu: inc si", "cmp byte [si+02FFh], 9", "loopne dongu"], [{ CX: 5 }, { CX: 5, "b:0x302": 9 }]);
  yield* p("dongu", "jcxz", ["jcxz bos", "mov ax, 1", "bos: nop"], [{ CX: 0 }, { CX: 1 }]);

  // Yığın, CALL ve RET
  yield* p("yigin", "push pop", ["push ax", "push bx", "pop cx", "pop dx", "push word [0300h]", "pop word [0302h]"], [{ AX: 0x1111, BX: 0x2222, "w:0x300": 0xbeef }]);
  yield* p("yigin", "call ret", ["mov ax, 1", "call ikile", "call ikile", "jmp son", "ikile: add ax, ax", "ret", "son: nop"], [{}]);
  yield* p("yigin", "ret n", ["push ax", "push bx", "call yordam", "jmp son", "yordam: mov bp, sp", "mov cx, [bp+2]", "mov dx, [bp+4]", "ret 4", "son: nop"], [{ AX: 7, BX: 9 }]);
  yield* p("yigin", "iç içe call", ["call a", "jmp son", "a: inc ax", "call b", "inc ax", "ret", "b: add ax, 10", "ret", "son: nop"], [{}]);

  // Bellek adresleme
  const modlar = ["[bx]", "[si]", "[di]", "[bx+si]", "[bx+di]", "[bp+si]", "[bp+di]", "[bx+5]", "[si-3]", "[di+0100h]", "[bp+2]", "[bx+si+7]", "[bp+di-0FFh]", "[0310h]"];
  yield* p("adresleme", "modlar", modlar.flatMap((m) => [`mov ax, ${m}`, "add dx, ax"]), [{ BX: 0x300, SI: 0x10, DI: 0x20, BP: 0x340, ...Object.fromEntries(Array.from({ length: 0x240 }, (_, i) => [`b:${0x300 + i}`, (i * 7 + 3) & 0xff])) }]);
  yield* p("adresleme", "kesim önekli", ["mov ax, 0", "mov es, ax", "mov ax, [es:bx]", "mov cx, [ss:bp+2]", "mov [cs:0300h], cl"], [{ BX: 0x310, BP: 0x320, "w:0x310": 0x1234, "w:0x322": 0x5678 }]);

  // Dizi komutları ve REP
  const dizi = Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`b:${0x300 + i}`, i < 6 ? 0x41 + i : 0x41]));
  yield* p("dizi", "rep movsb", ["mov si, 0300h", "mov di, 0400h", "rep movsb"], [{ CX: 0, ...dizi }, { CX: 5, ...dizi }]);
  yield* p("dizi", "rep movsw std", ["std", "mov si, 0308h", "mov di, 0408h", "rep movsw"], [{ CX: 3, ...dizi }]);
  yield* p("dizi", "lods stos", ["mov si, 0300h", "mov di, 0400h", "lodsb", "stosb", "lodsw", "stosw", "mov al, 0EEh", "mov cx, 4", "rep stosb"], [dizi]);
  yield* p("dizi", "repe cmpsb", ["mov si, 0300h", "mov di, 0400h", "repe cmpsb"], [{ CX: 6, ...dizi, "b:0x400": 0x41, "b:0x401": 0x42, "b:0x402": 0x99 }]);
  yield* p("dizi", "repne scasb", ["mov di, 0300h", "repne scasb"], [{ CX: 16, AL: 0x44, ...dizi }, { CX: 16, AL: 0x99, ...dizi }]);

  // BCD
  for (const op of ["daa", "das", "aaa", "aas"])
    yield* p("bcd", op, [op], [0x00, 0x09, 0x0a, 0x0f, 0x19, 0x45, 0x99, 0x9a, 0xa0, 0xff].flatMap((v) => [0, 1].flatMap((af) => [0, 1].map((cf) => ({ AX: 0x0100 | v, AF: af, CF: cf })))));
  yield* p("bcd", "aam", ["aam"], [0, 9, 10, 63, 99, 255].map((v) => ({ AL: v })));
  yield* p("bcd", "aad", ["aad"], [0x0000, 0x0109, 0x0909, 0x0f0f].map((v) => ({ AX: v })));

  // TF dışındaki bütün bayraklar POPF ile kurulur (TF = 1 sim8086'da desteklenmez).
  // Bayrak komutları
  yield* p("bayrak", "clc stc cmc cld std cli sti", ["stc", "cmc", "cmc", "std", "sti", "pushf", "pop ax", "clc", "cld", "cli", "pushf", "pop bx"], [{}]);

  // Sanal portlar
  yield* p("port", "in out", ["in al, 60h", "out 61h, al", "in al, 60h", "add al, 1", "out 61h, al", "mov dx, 0300h", "in ax, dx", "out dx, ax"], [{ "p:60h": 7, "p:60h#1": 9, "p:300h": 0x1234 }]);
}
