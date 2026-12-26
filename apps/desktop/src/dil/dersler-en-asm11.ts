/**
 * Assembly eğitiminin yönerge, süre, BCD, bayrak ve eşzamanlama derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM11: Record<string, DersCevirisi> = {
  "asm8086.a17-yonerge": {
    baslik: "Assembler directives",
    ozet: "Use the BITS, CPU, ORG and EQU directives, procedure labels and local labels.",
    neden:
      "A real 8086 program does not consist only of instructions: the assembler is told for which processor it is, at which address it will run and what the constants are called. If you do not know these lines, you get stuck on the first lines of example programs.",
    kullanim:
      "DOS .COM programs (ORG 100h), boot sectors (ORG 7C00h, BITS 16), named constants for readable code, local labels in large programs.",
    giris: [
      [
        "What is a directive?",
        [
          "A directive is an order to the assembler; it does not become machine code. The processor never sees it.",
          "BITS 16: produce 16-bit code. CPU 8086: allow only 8086 instructions. ORG 100h: calculate label addresses starting from 100h. NAME EQU value: bind the name to the value; no memory is reserved.",
        ],
      ],
      [
        "Procedures and local labels",
        [
          "In NASM a procedure is only a label; there is no directive like PROC/ENDP in MASM (NASM documentation, differences for MASM users). A label that starts with a dot (.dongu) is local: it belongs to the nearest normal label above it. So every procedure can use its own .dongu.",
        ],
      ],
      [
        "Try it yourself",
        [
          "How many bytes are reserved in total by N EQU 3 followed by N items of DW? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "EQU defines a constant and reserves no memory cell. Three DW items take 3 × 2 = 6 bytes. Do not take the label N for a variable that can be read from memory.",
        ],
      ],
      [
        "Directives supported in this app",
        [
          "The checker knows BITS, CPU, ORG, EQU, DB, DW, TIMES and local labels. In constants you can use the four operations, the remainder (%), shifts and brackets. $ works only after data lines; it cannot be used between instructions. A SECTION line is accepted but changes nothing.",
          "In this app data always starts at DS:0200h; ORG does not change label addresses (teaching model, K37).",
        ],
      ],
      [
        "Changing a number in one place",
        [
          "ADET sets both the length of the array and the number of rounds. TIMES ADET DB 4 puts ADET bytes with the value 4 next to each other. If you change ADET to 6 and assemble again, both change together; no forgotten 5 stays in the code.",
          "The EQU line takes no memory and does not enter the machine code as an instruction. The assembler writes 5 wherever it sees ADET.",
        ],
      ],
      [
        "Letting the assembler count the length: $",
        [
          'A length counted by hand becomes wrong when the text changes. In NASM $ means "the current address". If you write $ - metin right after the text, you get the number of bytes from its start to here.',
          "This line must stand right behind the text. If you put other data in between, its bytes are added to the length as well. For an array of words the result is the number of bytes; divide by 2 for the number of items: ($ - dizi) / 2.",
        ],
      ],
    ],
    terimler: [
      "An order to the assembler that produces no machine code.",
      "The starting offset that the assembler uses to calculate label addresses.",
      "Binds a name to a constant value.",
      "A label that starts with a dot and belongs to the label above it.",
      "In NASM the sign $ is the address of the line on which it is written. $ - metin gives the number of bytes of the text.",
    ],
    hatalar: [
      [
        "Using DB for a constant",
        "Both seem to write a value.",
        "DB reserves memory and the name becomes an address; use EQU for a constant.",
      ],
      [
        "Thinking that the directive ORG moves the code",
        'Its name reads like "origin".',
        "ORG only changes how addresses are calculated; the operating system does the loading.",
      ],
      [
        "Writing a local label without the dot",
        "The name looks the same.",
        ".dongu and dongu are different names.",
      ],
    ],
    gercek: [
      "DOS .COM programs start with ORG 100h, because DOS reserves the first 100h bytes for information about the program (PSP).",
    ],
    notlar: [
      "Start.",
      "MOV AX, SON: SON = 16 + 4 = 20.",
      "CX = UZUN = 4.",
      "INC BX: 1.",
      "LOOP .d (ilk.d): CX = 3.",
      "INC BX: 2.",
      "LOOP: CX = 2.",
      "INC BX: 3.",
      "LOOP: CX = 1.",
      "INC BX: 4.",
      "LOOP: CX = 0, the loop ends.",
    ],
  },
  "asm8086.a17-sure": {
    baslik: "Instruction timing and simple improvements",
    ozet: "Compare code that does the same job using the clock counts of Table 2-21; make simple improvements such as a shift instead of MUL.",
    neden:
      "Instructions with the same result can take very different times: a 16-bit MUL takes at least 118 clocks, SHL register, 1 takes 2. In a loop that runs often, choosing the right instruction makes the program several times faster.",
    kullanim:
      "Loops that run often, interrupt procedures, timing in old games and embedded systems.",
    giris: [
      [
        "Clock periods",
        [
          "Table 2-21 gives the number of clock periods for every form of an instruction. At 5 MHz one period is 200 ns. Forms with a memory operand need extra time for calculating the address (EA); this lesson compares only forms with registers and immediate values.",
        ],
        [
          ["Form", "Clocks", "Bytes"],
          ["MOV register, register", "2", "2"],
          ["MOV register, immediate", "4", "2–3"],
          ["ADD/SUB/CMP/XOR register, register", "3", "2"],
          ["ADD/SUB/CMP register, immediate", "4", "2–4 (2 with AL)"],
          ["INC/DEC register16", "2", "1"],
          ["SHL register, 1", "2", "2"],
          ["SHL register, CL", "8 + 4/bit", "2"],
          ["MUL register8 / register16", "70–77 / 118–133", "2"],
          ["Conditional jump", "16 if it jumps, 4 if not", "2"],
          ["LOOP", "17 if it jumps, 5 if not", "2"],
          ["XCHG AX, register16", "3", "1"],
        ],
      ],
      [
        "Simple improvements",
        [
          "Setting to zero: XOR AX, AX (3 clocks, 2 bytes) is shorter than MOV AX, 0 (4 clocks, 3 bytes) but changes the flags.",
          "A small increase: INC CX (2 clocks, 1 byte) is shorter than ADD CX, 1 (4 clocks).",
          "Multiplying by a power of 2: with SHL; by numbers such as 10 with shifts and additions. In a loop LOOP (17) instead of DEC CX + JNZ (2 + 16) saves one clock.",
        ],
      ],
      [
        "Try it yourself",
        [
          "CF is needed for a later ADC. Is it safe to choose XOR AX, AX to set AX to zero? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "XOR sets the result to zero but also clears CF. If the waiting carry is 1, ADC adds one too little. MOV AX, 0 keeps the carry. Compare the behaviour first and the time after that.",
        ],
      ],
      [
        "The number of clocks is not everything",
        [
          "On the 8086 the real time can differ from the table because of the prefetch queue and memory accesses; on the 8088 the 8-bit data bus slows down transfers of words. The table is not an upper limit but a measure for comparing.",
          "On modern processors the times are completely different; these values are only for the 8086. This app does not measure time; the questions are calculated with the values of the table.",
        ],
      ],
    ],
    terimler: [
      "One clock pulse of the processor; the unit for the time of an instruction.",
      "The time added for calculating the address of a memory operand.",
      "A queue of 6 bytes that reads instruction bytes in advance (8086).",
    ],
    hatalar: [
      [
        "Using XOR AX, AX everywhere",
        "You learn that it is faster.",
        "XOR changes the flags; if they are used later, you need MOV AX, 0.",
      ],
      [
        "Thinking that short code is always fast",
        "The number of bytes is confused with the time.",
        "SHL AX, CL is short but takes 8 + 4n clocks; a few SHL AX, 1 can be faster.",
      ],
      [
        "Applying times of modern processors to the 8086",
        "Current sources are read.",
        "For the 8086 only Table 2-21.",
      ],
    ],
    gercek: [
      "PC games of the 1980s calculated clocks when they updated the screen; using shifts and tables instead of MUL was common.",
    ],
    notlar: [
      "Start.",
      "AX = 12 (MOV register, immediate: 4 clocks).",
      "AX × 2 = 24 (2 clocks).",
      "BX = 24 (2 clocks).",
      "AX = 48 (2 clocks).",
      "AX = 96 (2 clocks).",
      "AX = 96 + 24 = 120 = 12 × 10 (3 clocks). With MUL it would take at least 118 clocks.",
      "XOR CX, CX: CX = 0 (3 clocks).",
    ],
  },
  "asm8086.a18-bcd": {
    baslik: "BCD representation",
    ozet: "Learn packed and unpacked BCD, which store decimal digits in 4 bits, their relation to ASCII digits and invalid bytes.",
    neden:
      "When decimal values such as money, counters and clocks are turned into binary, some decimal fractions cannot be shown exactly, and printing them needs a division every time. BCD (binary-coded decimal) keeps every decimal digit in its own 4 bits; the digits can be read directly.",
    kullanim:
      "Tills and calculators, date and time registers of clock chips (RTC), seven-segment displays, financial calculations that need decimal precision.",
    giris: [
      [
        "Storing a decimal digit in 4 bits",
        [
          "A nibble (4 bits) can hold values from 0 to 15; BCD uses only 0–9. The values A–F are not valid in BCD.",
          "Packed BCD: two digits go into one byte. The upper nibble is the tens digit and the lower one the ones digit. The number 47 is stored in the byte 47h; the hexadecimal form looks the same as the decimal digits. One byte holds 0–99.",
          "Unpacked BCD: every digit is in its own byte, in the lower nibble. 47 → 04h, 07h. One byte holds 0–9.",
        ],
        [
          ["Byte", "Binary value", "Packed BCD", "Unpacked BCD"],
          ["07h", "7", "07", "7"],
          ["89h", "137", "89", "not valid (upper nibble is not 0)"],
          ["C5h", "197", "not valid (C > 9)", "not valid"],
        ],
      ],
      [
        "ASCII digits and unpacked BCD",
        [
          "The characters '0'–'9' that come from the keyboard or go to the screen have the codes 30h–39h. If you drop the upper nibble, the unpacked digit is left: AND AL, 0Fh. In the other direction it is enough to set the upper nibble to 3: OR AL, 30h.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Do 58h as packed BCD and 58h as a binary number stand for the same decimal value? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The BCD nibbles are the digits 5 and 8. The result is 5 × 10 + 8 = 58. Read as binary, the same bits are 5 × 16 + 8 = 88.",
        ],
      ],
      [
        "Why BCD and not binary?",
        [
          "To print a binary number you have to divide by 10 for every digit (the example of the last digit in A13). In BCD the digits are already separate; you only add 30h. The price: a byte holds 0–255 in binary but only 0–99 in packed BCD.",
          "Decimal fractions such as 0.1 have infinitely many digits in binary; with BCD the decimal digits are stored exactly. That is why old calculators and some financial formats use BCD.",
        ],
      ],
      [
        "Valid and invalid bytes",
        [
          "In packed BCD both nibbles must be 0–9: 00h–09h, 10h–19h, …, 90h–99h. 1Ah, A0h and FFh are not valid.",
          "In unpacked BCD the upper nibble must be 0 for multiplication and division; for addition and subtraction it does not matter (Intel: that is why ASCII digits can be added directly).",
        ],
      ],
      [
        "Fitting two key presses into one byte",
        [
          "The user pressed '4' first and then '7'. AND clears the upper nibble of each digit. The first digit is shifted left by four bits with SHL, that is to the place of the tens. OR combines the two.",
          "47h in AL is forty-seven as packed BCD. Read as a binary number it is 71; if you do not write in a comment which format you used, the next reader will be misled.",
        ],
      ],
    ],
    terimler: [
      "A notation in which every decimal digit is stored in its own 4 bits.",
      "Two digits in a byte: tens in the upper nibble, ones in the lower.",
      "One digit in every byte, in the lower nibble.",
      "4 bits; one hexadecimal digit.",
    ],
    hatalar: [
      [
        "Taking the byte 47h for 47 in a binary calculation",
        "The hexadecimal form looks decimal.",
        "47h is 71 in binary. If you do not know that a byte is BCD, it is a binary number.",
      ],
      [
        "Adding an ASCII digit directly as a number",
        "'3' and 3 are taken for the same thing.",
        "'3' = 33h. First turn it into a digit with AND AL, 0Fh or SUB AL, 30h.",
      ],
      [
        "Writing OR AL, 30",
        "30h is confused with 30.",
        "In NASM 30 is decimal (1Eh). For ASCII write 30h or '0'.",
      ],
    ],
    gercek: [
      "The clock chips of computers (e.g. the MC146818 compatible RTC of PCs) give the time 13:45 in most settings with the bytes 13h and 45h, that is as packed BCD; when it is printed, every byte is split into two characters.",
    ],
    notlar: [
      "Start.",
      "AL = 47h: packed BCD 47.",
      "AH = 47h: a copy of the byte.",
      "AND AL, 0Fh clears the upper nibble: AL = 07h, the ones digit.",
      "CL = 4: the shift count (on the 8086 a number above 1 is given in CL).",
      "SHR AH, CL: 47h → 04h, the tens digit. AX = 0407h is now 47 in unpacked form.",
    ],
  },
  "asm8086.a18-duzeltme": {
    baslik: "DAA, DAS, AAA, AAS, AAM and AAD",
    ozet: "Learn the six instructions that correct a BCD result after a binary operation, when to use them and their effect on the flags.",
    neden:
      "The processor adds, subtracts, multiplies and divides only in binary. To fit the result to decimal when you work with BCD numbers, the 8086 has six adjustment instructions; without them you would have to write the correction by hand after every operation.",
    kullanim:
      "Programs for tills and counters, calculating directly with ASCII digits (keyboard input and screen output), date calculations with the BCD values of an RTC.",
    giris: [
      [
        "A binary operation, a decimal result",
        [
          "38h + 45h gives 7Dh in binary; but packed 38 + 45 must be 83. The lower nibble (D = 13) went above 9: in decimal there should be a carry at 10, in binary it comes at 16. The difference is 6; 7Dh + 6 = 83h.",
          "The adjustment instructions take no operand and work on AL. The order is always the same: first the operation (ADD, SUB, MUL), then the adjustment. The only exception is AAD: it is used BEFORE the division.",
        ],
        [
          ["Instruction", "When", "What it does"],
          [
            "DAA",
            "After a packed ADD/ADC",
            "Adjusts AL to two decimal digits; the carry to the hundreds is CF",
          ],
          ["DAS", "After a packed SUB/SBB", "Adjusts AL; the borrow is CF"],
          [
            "AAA",
            "After an unpacked ADD",
            "AL = ones, AH + 1 if there is a carry; upper nibble of AL is 0",
          ],
          [
            "AAS",
            "After an unpacked SUB",
            "AL = ones, AH − 1 if there is a borrow",
          ],
          ["AAM", "After an unpacked MUL", "AH = AL ÷ 10, AL = AL mod 10"],
          ["AAD", "Before DIV", "AL = AH × 10 + AL, AH = 0"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Packed 59 and 41 are added. What are AL and CF before and after DAA? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "59h + 41h = 9Ah. The binary addition does not overflow the byte, so CF = 0. The lower nibble is Ah, so 06h is added and gives A0h. The upper adjustment adds another 60h. AL = 00h and CF = 1, that is 100 in decimal.",
        ],
      ],
      [
        "The rule of DAA and DAS",
        [
          "1) If the lower nibble of AL is greater than 9 or AF = 1, 6 is added to AL (subtracted with DAS) and AF = 1. 2) If AL was greater than 99h before the operation or CF = 1, 60h is added (subtracted) and CF = 1; otherwise CF = 0.",
          "Packed numbers of several bytes are processed from the lowest byte with ADC + DAA (SBB + DAS for subtraction); CF carries to the next byte. INC and DEC do not change CF, so they are safe for the loop counter.",
        ],
      ],
      [
        "Undefined flags",
        [
          "Intel calls OF, PF, SF and ZF undefined after AAA/AAS; OF, AF and CF after AAM/AAD; and OF after DAA/DAS. Do not jump on an undefined flag. The checker of this app shows these flags as empty.",
          "This lesson uses only AAM and AAD without operands (base 10). 9800722-03 defines no other form.",
        ],
      ],
      [
        "Adding two numbers of four digits",
        [
          "1275 + 0846 is added as packed BCD. First the low bytes: 75h + 46h = BBh, DAA turns this into 21h, and the carry stays in CF. The high bytes are added with ADC: 12h + 08h + 1 = 1Bh, and DAA makes the result 21h.",
          "The MOVs in between do not change flags, so the carry is kept until ADC. If you put an instruction such as ADD in between that writes CF again, the carry is lost and the result is 100 too small.",
        ],
      ],
    ],
    terimler: [
      "Fits AL to decimal after an operation with packed BCD.",
      "Adjusts AL/AH in operations with unpacked BCD and ASCII digits.",
      "A carry or borrow from the lower to the upper nibble; DAA and AAA read it.",
      "Its value after the instruction is not known; it is not used in a program.",
    ],
    hatalar: [
      [
        "Writing DAA before the addition",
        "The adjustment is thought to prepare the input.",
        "DAA, DAS, AAA, AAS and AAM come after the operation; only AAD comes before the division.",
      ],
      [
        "Using DAA for an unpacked addition",
        'Both look like a "decimal adjustment".',
        "DAA is for packed (two digits per byte), AAA for unpacked numbers (one digit per byte).",
      ],
      [
        "Thinking that DAA adjusts a register other than AL",
        "DAA is written after ADD BL, CL.",
        "The adjustment instructions look only at AL; do the operation on AL.",
      ],
    ],
    gercek: [
      "A till keeps prices in BCD: for 19.99 + 0.01 every byte is added with ADC + DAA, and 20.00 is printed without a conversion.",
    ],
    notlar: [
      "Start.",
      "AL = 79h: packed 79.",
      "The binary sum is 79h + 35h = AEh. In decimal 79 + 35 must be 114.",
      "DAA: the lower nibble E > 9 → +6 (B4h); the byte was above 99h → +60h: AL = 14h, CF = 1 (the hundreds digit). The result is 114.",
      "BL = 14h: save the result.",
      "AL = 8 (an unpacked digit). AH is still 0.",
      "8 + 9 = 17 = 11h. There was a carry out of the lower nibble, so AF = 1.",
      "AAA: AF = 1 → AL + 6, AH + 1, the upper nibble of AL is cleared: AX = 0107h, that is 1 and 7. CF = AF = 1.",
    ],
  },
  "asm8086.a19-bayrak": {
    baslik: "Flag control instructions",
    ozet: "Set flags directly with CLC, STC, CMC, CLD, STD, CLI and STI; move five status flags through AH with LAHF and SAHF.",
    neden:
      "Some instructions use a flag as input (ADC, RCL, string instructions), and some jobs must finish without an interruption. Without instructions that set a flag directly, these situations could only be handled with indirect tricks.",
    kullanim:
      "Clearing CF before an addition of several bytes, choosing the direction of a string copy, switching interrupts off for a short time in an interrupt procedure or for a shared counter, saving and restoring flags.",
    giris: [
      [
        "Seven flag instructions",
        [
          "ST… makes the flag 1 (set), CL… makes it 0 (clear). CMC (complement carry) flips CF. Each of them changes only the flag in its name.",
          "CLI does not switch interrupts off completely: it only blocks maskable interrupts from the INTR line. NMI and INT instructions go on working. A waiting interrupt is recognised one instruction after STI.",
        ],
        [
          ["Instruction", "Flag", "Result"],
          ["STC / CLC / CMC", "CF", "1 / 0 / flipped"],
          ["STD / CLD", "DF", "1 (backward) / 0 (forward)"],
          ["STI / CLI", "IF", "1 (INTR on) / 0 (INTR off)"],
        ],
      ],
      [
        "LAHF and SAHF",
        [
          "LAHF (load AH from flags) copies SF, ZF, AF, PF and CF into bits 7, 6, 4, 2 and 0 of AH. SAHF (store AH into flags) does the reverse; it does not touch OF, DF, IF and TF.",
          "These two instructions exist for compatibility with the 8080. To save all flags use PUSHF and POPF.",
        ],
      ],
      [
        "Try it yourself",
        [
          "If you run SAHF after LAHF without changing AH, has OF been saved? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "LAHF copies only SF, ZF, AF, PF and CF. OF is not in this copy. If OF changed in between, SAHF cannot bring the old OF back.",
        ],
      ],
      [
        "There is no instruction for TF",
        [
          "No instruction changes the trap flag (TF); PUSHF, OR 0100h or AND FEFFh on the word on the stack and POPF are used (A16). There is no direct instruction for OF either; it changes with POPF or an arithmetic operation.",
          "Bits 1, 3 and 5 of LAHF are undefined according to Intel. The checker of this app gives 1 for bit 1 and 0 for the other two; in the questions these bits are cleared with AND 0D5h.",
        ],
      ],
    ],
    terimler: [
      "Makes CF 1 if it is 0 and 0 if it is 1.",
      "Switches interrupts from the INTR line on or off.",
      "A short piece of code that must finish without an interruption.",
      "Copies five status flags into AH.",
    ],
    hatalar: [
      [
        "Thinking that CLI switches off all interrupts",
        'Its name reads like "clear interrupts".',
        "CLI only blocks the INTR line; NMI and INT work.",
      ],
      [
        "Not preparing CF before RCL",
        "CF is left over from the previous operation.",
        "Use STC or CLC at the start of a chain of RCL/RCR or ADC.",
      ],
      [
        "Thinking that LAHF also carries OF",
        'The name "load flags" is misleading.',
        "LAHF takes only the low byte; use PUSHF for OF.",
      ],
    ],
    gercek: [
      "When you read a 32-bit counter that a timer interrupt also updates, an interrupt between the two words gives a value that is half old and half new; the read is done between CLI and STI.",
    ],
    notlar: [
      "Start.",
      "STC: CF = 1.",
      "CMC: CF was flipped, 0.",
      "STD: DF = 1, string instructions go backward.",
      "CLD: DF = 0.",
      "AL = 80h.",
      "80h + 80h = 100h: AL = 00h, CF = 1, ZF = 1, SF = 0, PF = 1 (zero has an even number of ones), AF = 0.",
      "LAHF: AH = the low byte of the flags.",
      "AND AH, 0D5h: the undefined bits were cleared. AH = 0100 0101b = 45h (ZF, PF, CF). AND also sets CF to 0; the copy in AH does not change.",
    ],
  },
  "asm8086.a19-eszaman": {
    baslik: "HLT, WAIT, LOCK and ESC",
    ozet: "Get to know stopping the processor, synchronising with a coprocessor and building a semaphore with the bus lock.",
    neden:
      "The processor does not work alone: it waits for interrupts, synchronises with a coprocessor (8087) and shares memory with other processors. HLT, WAIT, ESC and LOCK handle these relations.",
    kullanim:
      "An embedded program that waits idle for an interrupt, floating-point calculations with the 8087, shared queues and counters in a system with several processors.",
    giris: [
      [
        "HLT and NOP",
        [
          "HLT (halt) puts the processor into the halt state. The ways out: RESET, NMI or, while IF = 1, INTR. It does not change flags. When a program has to wait for an interrupt, this is better than an endless loop.",
          "NOP (no operation) does nothing and does not change flags either; it only takes one byte and lets a short time pass.",
        ],
      ],
      [
        "WAIT, ESC and LOCK",
        [
          "WAIT makes the processor wait until the TEST pin is active. The 8087 activates this pin when it has finished an operation; so the 8086 waits before it reads the result.",
          "ESC (escape) passes an instruction to the coprocessor. If the operand is in memory, the 8086 reads it and throws it away; the coprocessor catches it from the data bus.",
          "LOCK is a prefix: it locks the bus during the next instruction; no other processor can reach memory in that time. It does not affect interrupts. LOCK XCHG makes a test-and-set.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Is it right to say that the line after HLT is never executed on a real processor? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "HLT stops the execution of instructions. For example, an external interrupt accepted while IF = 1 can wake the processor up. If the procedure returns with IRET, the next instruction can run. In the model of the lesson HLT is the end of the run.",
        ],
      ],
      [
        "The limit of the checker",
        [
          "This app has no external hardware, no 8087 and no second processor. If you write WAIT, ESC or LOCK, the checker reports it with a message and does not run it. HLT ends the program; a real processor waits for an interrupt or RESET.",
          "The floating-point instructions of the 8087 (FADD, FLD and so on) are outside this curriculum.",
        ],
      ],
    ],
    terimler: [
      "Stops the processor until an interrupt or RESET comes.",
      "Waits until the TEST pin is active.",
      "Passes the instruction to the coprocessor.",
      "Keeps other processors from reaching memory during the next instruction.",
      "A variable that shows whether a shared resource is free or taken.",
    ],
    hatalar: [
      [
        "Taking HLT for the instruction that ends a program",
        "In teaching environments the program stops at HLT.",
        "On a real system HLT waits for an interrupt; a DOS program ends with INT 21h, an embedded program with an endless loop or HLT.",
      ],
      [
        "Reading the lock first and then writing it with a separate MOV",
        "Two steps seem to be enough.",
        "Another processor can come in between; do it in one step with LOCK XCHG.",
      ],
      [
        "Thinking that the LOCK prefix switches off interrupts",
        'Both "protect".',
        "LOCK only locks the bus; for interrupts use CLI.",
      ],
    ],
    gercek: [
      "On today's processors with several cores locks are built on the same idea: XCHG or instructions with the LOCK prefix (e.g. LOCK CMPXCHG) make an indivisible read and write.",
    ],
    notlar: [
      "Start.",
      "AL = 1.",
      "XCHG: AL = 0 (the lock was free), [0200h] = 1 (now taken).",
      "BL = 0: we got the lock.",
      "NOP: nothing changes.",
      "The lock was released: [0200h] = 0.",
      "HLT: the processor stopped; in this model the program ends.",
    ],
  },
  "asm8086.birlesik-ileri": {
    baslik: "Interrupts, I/O, BCD and processor control together",
    ozet: "Small controller programs with ports, BCD counters, interrupt procedures, a lock and HLT: counter, cash register, scale, display.",
    neden:
      "A real embedded program has to talk to devices (IN/OUT), respond to events (interrupts), keep numbers in a form that people read (BCD) and protect shared data (CLI, locks, HLT) at the same time. These exercises combine A16, A18 and A19.",
    kullanim:
      "Small control programs such as tills, visitor counters, readers for scales and sensors, clock displays.",
    giris: [
      [
        "Putting the parts together",
        [
          "Devices are read and written through ports; the values go to a display, so they are mostly kept as packed BCD and adjusted with DAA after every addition. Events are counted by an interrupt procedure; it saves the registers it uses and returns with IRET.",
          "A shared counter is protected with a lock if it is shared with another processor and with CLI/STI if it is shared with an interrupt. When the work is done, the processor can wait for the next event with HLT.",
        ],
        [
          ["Exercise", "Lessons used"],
          ["Visitor counter", "IN/OUT, DAA"],
          ["Counting with an interrupt", "INT, IRET, PUSH/POP, DAA"],
          ["Clock display", "Splitting BCD, ASCII, OUT"],
          ["Sum of a scale", "Polling, IN, DAA, LOOP"],
          ["Shared counter", "XCHG lock, DAA"],
          ["One measurement and stop", "Polling, HLT"],
        ],
      ],
      [
        "Try it yourself",
        [
          "The packed counter is 99h, and CF of the interrupted code is not known. Why do you choose ADD followed by DAA instead of INC? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "ADD gives 99h + 1 = 9Ah, and the carry of this addition replaces the earlier CF. DAA makes the result 00h, and CF = 1 reports the hundreds. INC keeps the old CF, so in general it can mislead the adjustment.",
        ],
      ],
      [
        "The limits of these exercises",
        [
          "The ports are virtual: IN reads the starting data of the question, OUT only records what is written. The interrupt table is in the memory at DS = 0; the value of a code label is the position of the instruction (teaching model).",
          "For real devices the port numbers and status bits are in the documentation of the device; the numbers here are only examples.",
        ],
      ],
      [
        "A program that combines three topics",
        [
          "The program reads three measurements from memory, finds their average and sends it to the virtual port number 70h. It contains a loop, a 16-bit addition, a division and writing to a port.",
          "The sum is kept in BX, because three bytes together can be more than 255. AH is cleared in every round; so the value added to BX is only the byte that was read. The remainder of the division is in AH and is not used here.",
        ],
      ],
    ],
    terimler: [
      "A small computer program that controls a particular device.",
      "A device that shows a number as digits; it mostly wants BCD.",
    ],
    hatalar: [
      [
        "Not saving a register used in an interrupt procedure",
        "The procedure looks short.",
        "The interrupted program may be using AX: PUSH AX, and POP AX before IRET.",
      ],
      [
        "Reading the value of a port with [port]",
        "It is a habit from reading memory.",
        "Ports are in a separate address space: IN AL, port.",
      ],
      [
        "Ending an interrupt procedure with RET",
        "Procedures called with CALL end with RET.",
        "INT puts the flags, CS and IP on the stack; RET takes only IP and spoils the stack. IRET restores all three.",
      ],
    ],
    gercek: [
      "In devices such as tills, petrol pumps and floor displays of lifts, numbers are kept in BCD and events are counted with interrupts.",
    ],
    notlar: [
      "Start.",
      "IN AL, 40h: AL = 99h (the counter is 99).",
      "99h + 1 = 9Ah (binary).",
      "DAA: AL = 00h, CF = 1 (overflow into the hundreds).",
      "OUT 40h, AL: 00 was written to the display.",
      "LAHF: CF was copied to bit 0 of AH.",
      "AND AH, 1: only the bit of CF is left, AH = 1. AND also sets CF to 0.",
      "AL = 1.",
      "OUT 50h, AL: 1 to the warning port (the counter overflowed).",
    ],
  },
};
