// Cevap denetleyicisi: Intel 9800722-03 Bölüm 2.7'deki davranışlar ve NASM sözdizimi.
import assert from "node:assert/strict";
import { test } from "node:test";
import { check, parseNumber, read, run } from "../../src/lessons/sim8086.ts";

const go = (code, init = {}) => {
  const r = run(code, init);
  assert.equal(r.error, null, r.error?.message);
  return (k) => read(r.state, k);
};
const err = (code) => check(code)?.kind;

test("NASM sayı biçimleri (3.4.1)", () => {
  for (const [t, v] of [
    ["200", 200],
    ["0x1F", 31],
    ["1Fh", 31],
    ["0FFh", 255],
    ["0b101", 5],
    ["101b", 5],
    ["17q", 15],
    ["'A'", 65],
    ["1_000", 1000],
  ])
    assert.equal(parseNumber(t), v, t);
  assert.equal(
    parseNumber("FFh"),
    null,
    "harfle başlayan onaltılık sayı ad sayılır",
  );
});

test("ADD/SUB bayrakları: elde, taşma, sıfır, işaret, yardımcı elde, eşlik", () => {
  let v = go(["mov ax, 0FFFFh", "add ax, 1"]);
  assert.deepEqual(
    ["AX", "CF", "ZF", "SF", "OF", "AF", "PF"].map(v),
    [0, 1, 1, 0, 0, 1, 1],
  );
  v = go(["mov al, 7Fh", "add al, 1"]);
  assert.deepEqual(["AL", "CF", "OF", "SF"].map(v), [128, 0, 1, 1]);
  v = go(["mov ax, 5", "sub ax, 7"]);
  assert.deepEqual(["AX", "CF", "SF", "OF"].map(v), [65534, 1, 1, 0]);
  v = go(["mov al, 80h", "sub al, 1"]);
  assert.deepEqual(["AL", "OF", "CF"].map(v), [0x7f, 1, 0]);
});

test("INC/DEC CF'yi değiştirmez; NEG CF'yi sıfır olmayan işlenende kurar", () => {
  let v = go(["stc", "mov ax, 0FFFFh", "inc ax"]);
  assert.deepEqual(["AX", "CF", "ZF"].map(v), [0, 1, 1]);
  v = go(["clc", "mov ax, 0", "dec ax"]);
  assert.deepEqual(["AX", "CF", "SF"].map(v), [0xffff, 0, 1]);
  v = go(["mov ax, 5", "neg ax"]);
  assert.deepEqual(["AX", "CF"].map(v), [0xfffb, 1]);
  v = go(["mov ax, 0", "neg ax"]);
  assert.equal(v("CF"), 0);
});

test("mantık komutları CF ve OF'yi sıfırlar, AF tanımsız; NOT bayrak değiştirmez", () => {
  let v = go(["stc", "mov al, 0F0h", "and al, 3Ch"]);
  assert.deepEqual(["AL", "CF", "OF", "AF", "ZF"].map(v), [
    0x30,
    0,
    0,
    null,
    0,
  ]);
  v = go(["stc", "mov al, 0F0h", "not al"]);
  assert.deepEqual(["AL", "CF"].map(v), [0x0f, 1]);
  v = go(["mov al, 5", "test al, 2"]);
  assert.deepEqual(["AL", "ZF"].map(v), [5, 1]);
});

test("MUL/IMUL: sonuç yeri ve CF=OF; SF ZF AF PF tanımsız", () => {
  let v = go(["mov ax, 300", "mov bx, 300", "mul bx"]);
  assert.deepEqual(["AX", "DX", "CF", "OF", "ZF"].map(v), [
    90000 & 0xffff,
    1,
    1,
    1,
    null,
  ]);
  v = go(["mov al, -2", "mov bl, 3", "imul bl"]);
  assert.deepEqual(["AX", "CF"].map(v), [0xfffa, 0]);
});

test("DIV/IDIV: bölüm ve kalan; sıfır bölen ve 8086 sınırı (-32767, -127) hata", () => {
  let v = go(["mov ax, 300", "mov bl, 7", "div bl"]);
  assert.deepEqual(["AL", "AH"].map(v), [42, 6]);
  v = go(["mov ax, -7", "cwd", "mov bx, 2", "idiv bx"]);
  assert.deepEqual(["AX", "DX"].map(v), [0xfffd, 0xffff]);
  assert.equal(
    run(["mov ax, 5", "mov bl, 0", "div bl"]).error?.kind,
    "runtime",
  );
  assert.equal(
    run(["mov ax, 1000", "mov bl, 2", "div bl"]).error?.kind,
    "runtime",
  );
  assert.equal(
    run(["mov ax, -128", "mov bl, 1", "idiv bl"]).error?.kind,
    "runtime",
  );
  assert.equal(run(["mov ax, -127", "mov bl, 1", "idiv bl"]).error, null);
});

test("kaydırma ve döndürme: CF, tek bitte OF, CL sayısı", () => {
  let v = go(["mov al, 81h", "shl al, 1"]);
  assert.deepEqual(["AL", "CF", "OF"].map(v), [2, 1, 1]);
  v = go(["mov al, 81h", "sar al, 1"]);
  assert.deepEqual(["AL", "CF", "OF"].map(v), [0xc0, 1, 0]);
  v = go(["mov al, 81h", "mov cl, 3", "shr al, cl"]);
  assert.deepEqual(["AL", "CF", "OF"].map(v), [0x10, 0, null]);
  v = go(["clc", "mov al, 80h", "rcl al, 1"]);
  assert.deepEqual(["AL", "CF"].map(v), [0, 1]);
  v = go(["mov al, 1", "ror al, 1"]);
  assert.deepEqual(["AL", "CF"].map(v), [0x80, 1]);
});

test("döngü, atlama, yığın, yordam", () => {
  let v = go(["mov cx, 3", "mov ax, 0", "l: add ax, 2", "loop l"]);
  assert.deepEqual(["AX", "CX"].map(v), [6, 0]);
  v = go(["mov cx, 0", "jcxz son", "mov ax, 1", "son: nop"]);
  assert.equal(v("AX"), 0);
  v = go(["mov ax, 5", "cmp ax, 3", "jg b", "mov bx, 1", "b: nop"]);
  assert.equal(v("BX"), 0);
  v = go(["mov ax, 0FFFFh", "cmp ax, 3", "ja b", "mov bx, 1", "b: nop"]);
  assert.equal(v("BX"), 0, "işaretsiz karşılaştırmada FFFFh büyüktür");
  v = go(["mov ax, 1234h", "push ax", "pop bx"]);
  assert.deepEqual(["BX", "SP"].map(v), [0x1234, 0xfffe]);
  v = go(["call f", "mov bx, ax", "hlt", "f: mov ax, 9", "ret"]);
  assert.deepEqual(["AX", "BX", "SP"].map(v), [9, 9, 0xfffe]);
  assert.match(run(["l: jmp l"]).error?.message ?? "", /Sonsuz döngü/);
});

test("bellek: veri tanımı, küçük uçlu düzen, adresleme, LEA, XCHG, XLAT", () => {
  let v = go([
    "sayi dw 1234h",
    "mov ax, [sayi]",
    "mov bl, [sayi]",
    "lea si, [sayi+1]",
  ]);
  assert.deepEqual(
    ["AX", "BL", "SI", "b:0x200", "b:0x201"].map(v),
    [0x1234, 0x34, 0x201, 0x34, 0x12],
  );
  v = go([
    "dizi dw 10, 20, 30",
    "mov bx, dizi",
    "mov si, 4",
    "mov ax, [bx+si]",
  ]);
  assert.equal(v("AX"), 30);
  v = go(["tablo db 5, 6, 7", "mov bx, tablo", "mov al, 2", "xlatb"]);
  assert.equal(v("AL"), 7);
  v = go(["mov ax, 1", "mov bx, 2", "xchg ax, bx"]);
  assert.deepEqual(["AX", "BX"].map(v), [2, 1]);
});

test("dizi komutları: SI kaynak, DI hedef, DF yönü, REP ve koşullu tekrar", () => {
  let v = go(
    ["mov si, 200h", "mov di, 210h", "mov cx, 3", "cld", "rep movsb"],
    { "b:0x200": 65, "b:0x201": 66, "b:0x202": 67 },
  );
  assert.deepEqual(
    ["b:0x210", "b:0x212", "SI", "DI", "CX"].map(v),
    [65, 67, 0x203, 0x213, 0],
  );
  v = go(["mov di, 200h", "mov al, 'C'", "mov cx, 5", "cld", "repne scasb"], {
    "b:0x200": 65,
    "b:0x201": 66,
    "b:0x202": 67,
  });
  assert.deepEqual(["DI", "CX", "ZF"].map(v), [0x203, 2, 1]);
  v = go(["mov si, 202h", "mov di, 212h", "mov cx, 3", "std", "rep movsb"], {
    "b:0x200": 1,
    "b:0x201": 2,
    "b:0x202": 3,
  });
  assert.deepEqual(
    ["b:0x210", "b:0x212", "SI", "DI"].map(v),
    [1, 3, 0x1ff, 0x20f],
  );
  v = go(["mov cx, 0", "rep stosb"]);
  assert.equal(v("DI"), 0, "CX = 0 iken hiç tekrar yok");
});

test("8086 dışı ve geçersiz biçimler reddedilir", () => {
  assert.equal(err(["mov eax, 1"]), "not8086");
  assert.equal(err(["shl ax, 2"]), "not8086");
  assert.equal(err(["push 5"]), "not8086");
  assert.equal(err(["pusha"]), "not8086");
  assert.equal(err(["imul ax, bx, 3"]), "not8086");
  assert.equal(err(["mov [bx], 5"]), "invalid");
  assert.equal(err(["mov [bx], [si]"]), "invalid");
  assert.equal(err(["mov 10, ax"]), "invalid");
  assert.equal(err(["mov ax, bl"]), "invalid");
  assert.equal(err(["mov ds, 100h"]), "invalid");
  assert.equal(err(["mov cs, ax"]), "invalid");
  assert.equal(err(["mov ax, [bx+bp]"]), "invalid");
  assert.equal(err(["mov ax, [cx]"]), "invalid");
  assert.equal(err(["mov al, 300"]), "invalid");
  assert.equal(err(["mov ax, word ptr [bx]"]), "syntax");
  assert.equal(err(["CPU 386"]), "not8086");
  assert.equal(check(["CPU 8086", "BITS 16", "mov word [bx], 5"]), null);
});

test("8086 PUSH SP azalmış değeri iter", () => {
  assert.equal(go(["push sp", "pop ax"])("AX"), 0xfffc);
});

test("XCHG bellek adresini yazmaç değişmeden hesaplar", () => {
  const get = go(["xchg bx, [bx]"], { BX: 512, "w:512": 768 });
  assert.equal(get("BX"), 768);
  assert.equal(get("w:512"), 512);
  assert.equal(get("w:768"), 0);
});

test("RET temizleme miktarı 16 bite sığmalı", () => {
  assert.equal(err(["ret 65536"]), "invalid");
});

test("veri yönergeleri 0200h başlangıcından segment sonunu aşamaz", () => {
  for (const line of [
    "times 33000 dw 0",
    "times -1 db 0",
    "resw 32513",
    "resb -1",
  ]) {
    assert.equal(err([line]), "invalid", line);
  }
  assert.equal(check(["resb 65024"]), null);
});

test("tırnak içindeki boşluk, artı ve eksi karakter sabiti olarak okunur", () => {
  for (const [yazim, deger] of [
    ["' '", 0x20],
    ['" "', 0x20],
    ["'+'", 0x2b],
    ["'-'", 0x2d],
    ["'a'+1", 0x62],
    ["'9' - '0'", 9],
    ["'A'", 0x41],
  ]) {
    const r = run([`mov al, ${yazim}`, "hlt"], {});
    assert.equal(r.error, null, yazim);
    assert.equal(read(r.state, "al"), deger, yazim);
  }
});

test("sabit ifadeler NASM önceliğiyle hesaplanır", () => {
  for (const [yazim, deger] of [
    ["2+3*4", 14],
    ["(2+3)*4", 20],
    ["20-5-3", 12],
    ["17/5", 3],
    ["17 % 5", 2],
    ["1<<3|1", 9],
    ["6 & 3 ^ 1", 3],
    ["~1", 0xfffe],
    ["-5+2", 0xfffd],
    ["$0ff", 255],
    ["BOY*2+1", 7],
  ])
    assert.equal(go(["BOY equ 3", `mov ax, ${yazim}`])("ax"), deger, yazim);
});

test("$ veri satırının ardında uzunluk verir, komutun ardında açıklanır", () => {
  const veri = ["mov cx, uz", "mov bx, m", "hlt", "m db 'abc', 0"];
  assert.equal(go([...veri, "uz equ $ - m"])("cx"), 4);
  assert.equal(go(["mov cx, uz", "hlt", "m: db 'ab'", "uz: equ $-m"])("cx"), 2);
  const r = run(["mov cx, uz", "hlt", "uz equ $ - 2"], {});
  assert.equal(r.error?.kind, "unsupported");
  assert.match(r.error.message, /boy equ \$ - metin/);
});

test("boyut sözcüğü bitişik yazılabilir ya da sabitin yanında durabilir", () => {
  assert.equal(go(["mov byte[200h], 7", "mov al, [200h]"])("al"), 7);
  assert.equal(go(["mov [200h], word 300", "mov ax, [200h]"])("ax"), 300);
  assert.equal(run(["mov [200h], 5"], {}).error?.kind, "invalid");
  assert.equal(
    go(["mov bx, 1", "mov al, [bx + v + 2*1 - 1]", "hlt", "v: db 1, 2, 3"])(
      "al",
    ),
    3,
  );
});

test("modelde olmayan geçerli yazım ne yapılacağını söyler", () => {
  for (const [satir, ileti] of [
    ["%define X 5", /EQU/],
    ["call ax", /etiket kullan/],
    ["jmp word [200h]", /etiket kullan/],
    ["retf", /RET kullan/],
    ["int3", /adım adım/],
    ["align 2", /silebilirsin/],
  ]) {
    const r = run([satir], {});
    assert.equal(r.error?.kind, "unsupported", satir);
    assert.match(r.error.message, ileti);
  }
  assert.match(
    run(["mov al, v[bx]", "v: db 1"], {}).error.message,
    /\[v\+bx\]/,
  );
});

test("NASM'in kendine ayırdığı adlar etiket olamaz", () => {
  for (const ad of [
    "dil",
    "sil",
    "at",
    "times",
    "cl",
    "FAR",
    "k1",
    "tr3",
    "r8",
  ]) {
    const r = run(["mov ax, 1", "hlt", `${ad}: db 1`]);
    assert.match(r.error?.message ?? "", /etiket olamaz/, ad);
  }
  for (const ad of [
    "dil_no",
    "silme",
    "atla",
    "cla",
    "k8",
    "r7",
    "a1",
    "bnd4",
    "tr8",
  ])
    assert.equal(
      run(["mov ax, 1", "hlt", `${ad}: db 1`]).error ?? null,
      null,
      ad,
    );
});
