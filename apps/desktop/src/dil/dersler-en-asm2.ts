/**
 * Assembly 8086 eğitiminin sayı sistemi, yazmaç ve MOV derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM2: Record<string, DersCevirisi> = {
  "asm8086.a01-ikilik-onaltilik": {
    baslik: "Binary and hexadecimal numbers",
    ozet: "Convert between decimal, binary and hexadecimal; learn how numbers are written in NASM.",
    neden:
      "The processor works only in binary; debuggers and documents mostly show values in hexadecimal. Someone who cannot move easily between the two bases cannot read what is in the registers.",
    kullanim:
      "Memory dumps, machine code (such as B8 0A 00), addresses and bit masks are always written in hexadecimal. In Assembly code you choose the base of a number.",
    giris: [
      [
        "Place value",
        [
          "In the decimal system every place is a power of 10. The binary system has only the digits 0 and 1; every place is a power of 2. The value of a binary number is the sum of the values of the places that hold a 1.",
        ],
        [
          ["Bit", "7", "6", "5", "4", "3", "2", "1", "0"],
          ["Value", "128", "64", "32", "16", "8", "4", "2", "1"],
        ],
      ],
      [
        "Hexadecimal: a short way to write four bits",
        [
          "The hexadecimal system has 16 digits: 0–9 and A=10, B=11, C=12, D=13, E=14, F=15. Every hexadecimal digit matches exactly four bits. So you turn a binary number into hexadecimal by dividing it into groups of four from the right and changing each group into one digit. A byte is two hexadecimal digits and a word is four.",
          "Example: 1100 1000 → C 8 → hexadecimal C8 = 12 × 16 + 8 = 200.",
        ],
      ],
      [
        "Writing numbers in NASM",
        [
          "In NASM a number without a prefix or suffix is decimal. For hexadecimal you use the prefix 0x or the suffix h: 0xC8 or 0C8h. With the suffix h, a 0 is added in front if the number starts with a letter; otherwise NASM takes it for a name (label). For binary, the prefix 0b or the suffix b: 0b11001000 or 11001000b. In long numbers an underscore can be used as a separator: 1100_1000b.",
        ],
        [
          ["Base", "Written in NASM (200)"],
          ["Decimal", "200"],
          ["Hexadecimal", "0xC8, 0C8h"],
          ["Binary", "0b11001000, 1100_1000b"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Write the binary number 10110110 in both hexadecimal and decimal. Check it in two ways. You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Split it into groups of four bits from the right. 1011 = 11 = B and 0110 = 6. In NASM it is written 0B6h. 11 × 16 + 6 = 182. If you add the bits that are set, 128 + 32 + 16 + 4 + 2 is also 182.",
        ],
      ],
      [
        "From decimal to binary by dividing",
        [
          "If you divide the number by 2 again and again and write the remainders from last to first, you get the binary form. 13 → 6 remainder 1, 3 remainder 0, 1 remainder 1, 0 remainder 1 → 1101. The same method works for hexadecimal if you divide by 16.",
        ],
      ],
      [
        "In other assemblers",
        [
          "Number suffixes depend on the assembler. MASM and TASM use the suffix h for hexadecimal and do not accept the prefix 0x; the AT&T syntax (GNU as) uses 0x. NASM accepts both. NASM also knows the suffix q or o for octal (17q = 15); octal is not used in these lessons.",
        ],
      ],
    ],
    terimler: [
      "The base 2 system, written only with the digits 0 and 1.",
      "The base 16 system, written with the digits 0–9 and A–F.",
      "The base 10 system that we use in daily life.",
      "The multiplier of a digit, depending on where it stands.",
      "The addition that shows the base of a number: the h in 0C8h, the 0x in 0xC8.",
    ],
    hatalar: [
      [
        "Writing FAh",
        "In NASM a word that starts with a letter is a name.",
        "Add a 0 in front: 0FAh. Or write 0xFA.",
      ],
      [
        "Reading the bits from the left as 1, 2, 4",
        "On paper we read from the left, but place value grows from the right.",
        "The rightmost bit is worth 1 and the leftmost one (with 8 bits) is worth 128.",
      ],
      [
        "Forgetting the suffix (writing mov ax, 10 and thinking of hexadecimal 10 = 16)",
        "NASM reads a number without a suffix as decimal.",
        "If you want hexadecimal, write 10h or 0x10.",
      ],
    ],
    gercek: [
      "Colour codes on web pages (such as #FF8800) are three hexadecimal bytes: red, green, blue.",
      "The hardware addresses of network cards (00:1A:2B:…) and memory dumps are written in hexadecimal, because every two digits are exactly one byte.",
    ],
  },
  "asm8086.a02-genel-yazmaclar": {
    baslik: "General-purpose registers",
    ozet: "Learn AX, BX, CX, DX and their 8-bit halves, how registers differ from memory, and their implicit uses.",
    neden:
      "An Assembly program works with registers on almost every line. Without knowing how much data each register holds and how its halves are related, you cannot predict the result of a line.",
    kullanim:
      "AX, BX, CX and DX are where calculations, counters and addresses are kept. Many instructions use a certain register on their own (implicit use).",
    giris: [
      [
        "What is a register?",
        [
          "A register is a very fast, small storage place inside the processor. Memory (RAM) is outside the processor; it is much larger but slower to reach. The processor does its calculations in registers; data is moved from memory to a register when it is needed, and results are moved from a register to memory.",
          "The 8086 has eight general registers of 16 bits. The first four are the data registers: AX, BX, CX, DX.",
        ],
      ],
      [
        "High and low halves",
        [
          "Each of the data registers can also be used as two 8-bit registers: the upper half of AX is AH (high) and the lower half is AL (low). AH and AL are not separate boxes; they are parts of AX. If AL changes, AX changes too; AH stays the same.",
        ],
        [
          ["16 bits", "Upper 8 bits (15–8)", "Lower 8 bits (7–0)", "Name"],
          ["AX", "AH", "AL", "Accumulator"],
          ["BX", "BH", "BL", "Base"],
          ["CX", "CH", "CL", "Count"],
          ["DX", "DH", "DL", "Data"],
        ],
      ],
      [
        "Implicit uses",
        [
          "The data registers are used freely in calculations, but some instructions use certain registers on their own (implicitly). This keeps the encoding of the instructions short.",
        ],
        [
          ["Register", "Where it is used implicitly (Intel Table 2-1)"],
          ["AX", "Word multiply and divide, word I/O"],
          [
            "AL",
            "Byte multiply, divide and I/O, table translation, decimal arithmetic",
          ],
          ["AH", "Byte multiply and divide"],
          ["BX", "Table translation"],
          ["CX", "String operations, loops"],
          ["CL", "Shifts and rotates by a variable count"],
          ["DX", "Word multiply and divide, indirect I/O"],
        ],
      ],
      [
        "Try it yourself",
        [
          "AX = 34FEh. If 02h is written to AL and then 01h is written to AH, what is AX? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "AX shows two independent bytes together. First AH = 34h is kept and AX becomes 3402h. Then AL = 02h is kept and AX becomes 0102h. The decimal check is 1 × 256 + 2 = 258.",
        ],
      ],
      [
        "Why AX, BX… ?",
        [
          'The names come from the jobs: A accumulator, B base, C count, D data. X is read as "extended". You can reach two separate bytes inside AX with the names AH and AL.',
          "Apart from the implicit uses, the four registers can replace each other. In these lessons we recommend, as a good habit, using a register for the job it is meant for.",
        ],
      ],
    ],
    terimler: [
      "A fast, small storage place inside the processor.",
      "AX; the register where the results of calculations are often kept.",
      "The left 8 bits of 16 bits (AH).",
      "The right 8 bits of 16 bits (AL).",
      "A register that an instruction uses even though it is not written.",
      "The large storage area outside the processor, reached by address.",
    ],
    hatalar: [
      [
        "Thinking that AH and AL are registers independent of AX",
        "Three separate names look like three separate boxes.",
        "AH and AL are the two halves of AX; changing one of them changes AX too.",
      ],
      [
        "Thinking that AH grows by 1 when AL overflows",
        "The habit of carrying when adding on paper.",
        "An 8-bit operation changes only AL; the overflow is reported with a flag and does not pass to AH.",
      ],
      [
        "Mixing up H and L",
        "The letters are abbreviations and can be read the wrong way round until you get used to them.",
        "H is high (the upper byte, on the left) and L is low (the lower byte, on the right).",
      ],
    ],
    gercek: [
      "In today's 64-bit x86 processors the lowest 16 bits of the RAX register are still AX, and its halves are still AH and AL. This arrangement from 1978 is kept today for compatibility.",
    ],
  },
  "asm8086.01-mov": {
    baslik: "MOV: destination, source and copying",
    ozet: "Learn how MOV copies a value to the destination, why the source does not change and why the order of lines matters.",
    neden:
      "On almost every line of a program a value is copied from one place to another. MOV is the basic instruction that does this.",
    kullanim:
      "Preparing a counter, storing a result, keeping a copy of a value; in all the lessons that follow.",
    giris: [
      [
        "MOV: copy a value",
        [
          "The MOV (move) instruction copies the value in the source to the destination. It is written MOV destination, source: the destination is on the left of the comma and the source is on the right.",
          "Although its name is “move”, the source is not emptied. After the line MOV CX, AX the value in AX stays as it is and CX takes the same value. The old value in the destination is lost.",
        ],
        [
          ["Written as", "Meaning"],
          ["MOV CX, AX", "Copy the value in AX to CX"],
          ["MOV AX, 10", "Write the number 10 to AX"],
        ],
      ],
      [
        "What can the source be?",
        [
          "In this lesson we use two kinds of source: a register (such as AX) or a number written inside the instruction. A number inside the instruction is called an immediate. An immediate can only be a source; MOV 10, AX is not valid.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AX = 9 and BX = 4. Does MOV BX, AX followed by MOV AX, BX swap them? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The first copy loses the old value 4 of BX. The second line writes 9 to AX again. Both registers become 9. MOV does not change the flags.",
        ],
      ],
      [
        "Why does the order matter?",
        [
          "MOV erases the old value of the destination, so the order of the lines changes the result. If someone who wants to swap two registers writes MOV AX, BX and then MOV BX, AX, the first line erases the old value of AX, so both registers end up with the value of BX. To swap them you need a copy in a third register.",
        ],
      ],
      [
        "Comparison with other languages (optional)",
        [
          "In many programming languages x = y copies the value of y to x. MOV x, y uses the same order: the one that takes the value is on the left. In the AT&T syntax this order is reversed (we saw it in A00).",
        ],
      ],
    ],
    terimler: [
      "The operand that takes the value; on the left of the comma.",
      "The operand that gives the value; on the right of the comma.",
      "A number written directly inside the instruction.",
    ],
    hatalar: [
      [
        "Writing the destination and the source the wrong way round",
        "In speech we think “from AX to CX” and say the source first.",
        "The rule: MOV destination, source. The one that takes the value is always on the left.",
      ],
      [
        "Thinking that MOV empties the source",
        "The name of the instruction means “move”.",
        "MOV copies; the source keeps its value.",
      ],
      [
        "Trying to swap with two MOV instructions",
        "It is easy to miss that the first line erases the old value of the destination.",
        "First keep a copy of one of the values in a third register.",
      ],
    ],
    gercek: [
      "In a measuring device the value that is read is first taken into one register and then copied to another for the calculation, so the original measurement is not lost. This “copy first, then process” pattern is very common in embedded software.",
    ],
    notlar: [
      "Start. No line has run yet.",
      "The destination is AX and the source is 10 (an immediate value). The number 10 is written into AX. CX does not appear on this line, so it does not change.",
      "The destination is CX and the source is AX. The value 10 in AX is copied into CX. AX is still 10: the source does not change.",
    ],
  },
};
