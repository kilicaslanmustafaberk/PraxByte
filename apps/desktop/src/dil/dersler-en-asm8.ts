/**
 * Assembly eğitiminin döndürme, geniş aritmetik, çarpma, bölme ve yığın derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM8: Record<string, DersCevirisi> = {
  "asm8086.a12-dondurme": {
    baslik: "Rotate instructions",
    ozet: "Learn the path of the bits and CF in ROL, ROR, RCL and RCR, and preparing CF with CLC, STC and CMC.",
    neden:
      "In a rotation no bit is lost: it is used to move bits into CF one by one and test them, to swap nibbles and to shift numbers larger than 16 bits.",
    kullanim:
      "Counting bits, sending bit by bit over a serial line, 32-bit shifts, swapping bytes.",
    giris: [
      [
        "Four rotations",
        [
          "ROL (rotate left) rotates to the left: bit 7 (bit 15 in a word) goes both to bit 0 and to CF. ROR (rotate right) rotates to the right: bit 0 goes both to the highest bit and to CF.",
          "RCL and RCR (rotate through carry) treat CF as a part of the operand: the old CF enters the empty end, and the bit that leaves becomes the new CF. As with shifts, the count is 1 or CL.",
        ],
        [
          ["Instruction", "What enters the empty end", "What goes to CF"],
          ["ROL", "the bit that leaves (bit 7)", "bit 7"],
          ["ROR", "the bit that leaves (bit 0)", "bit 0"],
          ["RCL", "the old CF", "bit 7"],
          ["RCR", "the old CF", "bit 0"],
        ],
      ],
      [
        "Preparing CF: CLC, STC, CMC",
        [
          "Before RCL/RCR you have to bring CF to a known value. CLC (clear carry) makes CF = 0, STC (set carry) CF = 1, and CMC (complement carry) flips CF. All three have no operand and touch no other flag.",
          "Rotations change only CF and OF; ZF, SF and PF are left over from the previous instruction.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 80h and CF = 0. Find the difference between ROL and RCL by one bit. You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "In both cases the old bit 7 leaves and CF = 1. ROL takes this bit back in on the right and produces 01h. RCL takes in the old CF on the right and produces 00h. ZF does not change, so you cannot read from it that the result is zero.",
        ],
      ],
      [
        "OF and long numbers",
        [
          "When you rotate by one bit, OF = 1 if the sign bit changes; with CL and several bits OF is undefined.",
          "SHL AX, 1 followed by RCL DX, 1 shifts the pair DX:AX like a single 32-bit number: the bit that leaves AX passes into DX through CF. For a shift to the right the order is reversed: SHR DX, 1 and RCR AX, 1.",
        ],
      ],
      [
        "Counting the 1s in a byte",
        [
          "ROL puts the top bit into CF. ADC is the instruction that adds CF together with its operands and is covered in the section on wide arithmetic; ADC BL, 0 adds only CF to BL. After eight rounds every bit has passed through CF once, and BL holds the number of 1s.",
          "Eight rotations turn the byte once all the way round, so AL returns to its value at the start. If you used SHL, you would still find the number, but AL would be 0 at the end.",
        ],
      ],
    ],
    terimler: [
      "A shift where the bit that leaves comes back in at the other end.",
      "A rotation in which CF takes part like a bit of the operand (RCL, RCR).",
      "Instructions that change the carry flag directly.",
    ],
    hatalar: [
      [
        "Not preparing CF before RCL",
        "The CF left over from the previous instruction enters bit 0.",
        "Start with CLC or STC.",
      ],
      [
        "Testing ZF after a rotation",
        "Rotations do not change ZF.",
        "Test the bit that left with CF (JC/JNC).",
      ],
      [
        "Confusing ROL and RCL",
        "ROL puts the bit that leaves into bit 0, RCL the old CF.",
        "Remember the table: RC = through CF.",
      ],
    ],
    gercek: [
      "When a byte is sent bit by bit over a serial line, every bit is rotated into CF and written to the line; after 8 rotations the byte is back in its old state.",
    ],
    notlar: [
      "Start.",
      "AL = 1000 0001.",
      "ROL: bit 7 goes both to bit 0 and to CF.",
      "CLC: CF = 0.",
      "RCL: the old CF (0) goes to bit 0, bit 7 (0) to CF.",
      "STC: CF = 1.",
      "RCR: the old CF (1) goes to bit 7, bit 0 (0) to CF.",
    ],
  },
  "asm8086.a13-adc-sbb": {
    baslik: "ADC and SBB",
    ozet: "Learn addition with carry, subtraction with borrow, and 32-bit addition and subtraction with two words.",
    neden:
      "The registers of the 8086 have 16 bits: numbers larger than 65535 are kept in two words. To add and subtract them you have to carry from the low word to the high word.",
    kullanim:
      "32-bit counters, file sizes, clock ticks, large amounts of money.",
    giris: [
      [
        "Adding with carry, subtracting with borrow",
        [
          "ADC (add with carry) calculates destination + source + CF; SBB (subtract with borrow) destination − source − CF. As you saw in A04, CF is the bit that overflows in an unsigned addition and the borrow in a subtraction.",
          "A 32-bit number is kept in two registers: in the notation DX:AX, DX is the high word and AX the low one. First the low words are processed with ADD (or SUB); the carry waits in CF; then the high words are processed with ADC (or SBB).",
        ],
        [
          ["Step", "Addition", "Subtraction"],
          ["1. low words", "ADD AX, CX", "SUB AX, CX"],
          ["2. high words + CF", "ADC DX, BX", "SBB DX, BX"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Subtract 1 from the pair 0002h:0000h. How do the low and the high word change? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The low word is 0000h − 1 = FFFFh with a borrow, CF = 1. In the high word SBB gives 0002h − 0 − 1 = 0001h. The result is 0001h:FFFFh. If you put an instruction in between that changes CF, the borrow is lost.",
        ],
      ],
      [
        "Do not lose the carry on the way",
        [
          "If you put an instruction that changes CF (CMP, ADD, SUB, AND …) between ADD and ADC, the carry is lost. MOV, INC, DEC and LOOP do not touch CF; so it is safe to move indexes forward with INC in loops.",
          "For longer numbers the chain goes on: ADD, ADC, ADC … Every ADC takes the carry of the previous step.",
        ],
      ],
      [
        "Adding two 32-bit numbers",
        [
          "When a counter passes 65,535, it does not fit in a single register. The number is split in two: the high word is in DX and the low word in AX. First the low parts are added with ADD, then the high parts with ADC.",
          "In 0001FFFFh + 00000002h the low part overflows and leaves 0001h. ADC adds this overflow to the high part. The result is 00020001h. If ADD were written on the second line as well, DX would stay 1 and the result would be 65,536 too small.",
        ],
      ],
    ],
    terimler: [
      "Destination + source + CF.",
      "Destination − source − CF.",
      "32 bits; kept in two words such as DX:AX.",
    ],
    hatalar: [
      [
        "Adding the high words with ADD too",
        "The carry of the low word is lost.",
        "Add the low words with ADD and the high words with ADC. ADC also adds the waiting carry.",
      ],
      [
        "Processing the high word first",
        "Numbers are read from the left, so people start at the top; but there is no carry yet.",
        "Start at the bottom as you do on paper: first the low word, then the high word.",
      ],
      [
        "Increasing a 32-bit number with INC",
        "INC does not change CF; no carry reaches the high word.",
        "Add 1 to the low word with ADD, then 0 to the high word with ADC.",
      ],
    ],
    gercek: [
      "The daily tick counter of a computer clock has 32 bits; at every tick 1 is added to the low word and the carry to the high word.",
    ],
    notlar: [
      "Start.",
      "The high word is 0001h.",
      "The low word is FFFFh: DX:AX = 0001FFFFh.",
      "AX overflowed: AX = 0, CF = 1.",
      "DX = 1 + 0 + 1 = 2: DX:AX = 00020000h.",
    ],
  },
  "asm8086.a13-carpma": {
    baslik: "MUL and IMUL",
    ozet: "Learn unsigned and signed multiplication, that the product is in AX or DX:AX, and the single-operand rule of the 8086.",
    neden:
      "Shifts multiply only by powers of 2. To multiply any two numbers the 8086 has the instructions MUL and IMUL; the result has double the width.",
    kullanim:
      "Areas, price × quantity, the address of an array item (index × item size), converting units.",
    giris: [
      [
        "One operand, an implicit factor",
        [
          "MUL (multiply) multiplies without a sign, IMUL (integer multiply) with a sign. On the 8086 they have a single operand: the other factor is always in the accumulator (AL for bytes, AX for words). The operand can be a register or memory but not a constant.",
          "The result has double the width: byte × byte → AX; word × word → DX:AX. A word multiplication always writes DX anew.",
        ],
        [
          ["Instruction", "What is multiplied", "Result"],
          ["MUL BL", "AL × BL", "AX"],
          ["MUL BX", "AX × BX", "DX:AX"],
          ["IMUL CL", "AL × CL (signed)", "AX"],
          ["MUL byte [x]", "AL × [x]", "AX"],
        ],
      ],
      [
        "Flags",
        [
          "If the upper half (AH or DX) is significant, CF = OF = 1: with MUL if the upper half is not zero, with IMUL if it is not the sign extension of the lower half. AF, PF, SF and ZF are undefined; do not rely on ZF after a multiplication.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 200 and BL = 3. Over which registers is 600 spread after MUL BL? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "200 × 3 = 600 = 2 × 256 + 88. AX = 0258h, AH = 02h and AL = 58h. The high byte is not zero, so CF = OF = 1. Do not rely on ZF. In a word multiplication the same split is made over DX:AX.",
        ],
      ],
      [
        "Why a single operand on the 8086?",
        [
          "Forms with several operands such as IMUL AX, BX, 3 came with later processors; they do not exist on the 8086 and are not assembled with CPU 8086.",
          "Multiplication is much slower than a shift: in Table 2-21 a word MUL with a register takes 118–133 clock cycles, while SHL register, 1 takes only 2. That is why shifts are preferred for powers of 2.",
        ],
      ],
      [
        "The area of a rectangle",
        [
          "An area 300 units wide and 400 long is 120,000. Both factors fit in 16 bits, but the result does not. MUL BX writes the result to the pair DX:AX: 120,000 = 1 × 65,536 + 54,464.",
          "A program that looks only at AX takes the area for 54,464. CF and OF are 1, which shows that the upper half is filled; this must be checked before the result is used.",
        ],
      ],
    ],
    terimler: [
      "AL/AX, used implicitly in multiplication and division.",
      "A register that is not written in the instruction but is used.",
      "Copying the sign bit into the upper half.",
    ],
    hatalar: [
      [
        "Writing MUL AX, BX",
        "ADD and SUB take two operands, so the same is expected; on the 8086 MUL takes one.",
        "Put one factor into AX and write the other in the instruction: MUL BX. The result is in DX:AX.",
      ],
      [
        "Writing MUL 10",
        "ADD AX, 10 can be written, so it seems possible; MUL accepts no constant.",
        "Put the constant into a register first: MOV BX, 10, then MUL BX.",
      ],
      [
        "Using the value in DX after MUL",
        "DX is not written in the instruction, so it seems unchanged; a word multiplication writes to DX too.",
        "If you need a value in DX, save it to another register or the stack before the multiplication.",
      ],
      [
        "Multiplying a negative number with MUL",
        "MUL reads the byte without a sign: it multiplies by 255 instead of −1.",
        "Use IMUL for signed numbers.",
      ],
    ],
    gercek: [
      "The address of record i of an array is calculated with i × record size; if the record size is not a power of 2, MUL is needed.",
    ],
    notlar: [
      "Start.",
      "AX = 03E8h (1000).",
      "BX = 1000.",
      "1,000,000 = 000F4240h: DX = 000Fh, AX = 4240h, CF = 1.",
      "AL = FCh (−4).",
      "CL = 3.",
      "−12 = FFF4h: written to AX; AH is the sign extension of the lower half, CF = 0. DX did not change.",
    ],
  },
  "asm8086.a13-bolme": {
    baslik: "DIV, IDIV, CBW and CWD",
    ozet: "Learn to prepare the dividend, where the quotient and remainder go, and how to avoid division by zero and overflow.",
    neden:
      "Division gives both a quotient and a remainder: averages, unit conversions and splitting a number into decimal digits are done with it. Preparing the dividend wrongly or dividing by zero stops the program.",
    kullanim:
      "Averages, turning seconds into minutes, splitting a number into digits to print it.",
    giris: [
      [
        "The dividend has double the width",
        [
          "DIV (divide) divides without a sign, IDIV (integer divide) with a sign; the single operand is the divisor. With a byte divisor the dividend is AX: the quotient goes to AL, the remainder to AH. With a word divisor the dividend is DX:AX: the quotient goes to AX, the remainder to DX.",
          "If you want to divide a 16-bit number that is only in AX by a word, prepare DX first. For an unsigned number make DX = 0. If DX:AX already carries a 32-bit dividend, do not clear the upper half. For a signed number in AX, CWD (convert word to doubleword) spreads the sign of AX into DX. Before a byte IDIV, CBW (convert byte to word) spreads the sign of AL into AH. Neither touches the flags.",
        ],
        [
          ["Divisor", "Dividend", "Quotient", "Remainder", "Preparation"],
          ["byte (DIV BL)", "AX", "AL", "AH", "MOV AH, 0 or CBW"],
          ["word (DIV BX)", "DX:AX", "AX", "DX", "MOV DX, 0 or CWD"],
        ],
      ],
      [
        "Divide error",
        [
          "If the divisor is zero or the quotient does not fit in the destination (greater than 255 for a byte DIV), the processor does not divide but raises interrupt type 0 (divide error): the normal flow is interrupted. Interrupts come later; for now the rule is: before you divide, make sure that the divisor is not zero and that the quotient fits.",
          "IDIV cuts the result towards zero (−17 ÷ 5 = −3, remainder −2). According to the 8086 documentation the quotient of IDIV must be in −127…+127 for bytes and −32767…+32767 for words; −128 and −32768 also cause a divide error.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AX = 0258h and BL = 7. What is AX after DIV BL? What would change if the divisor were BX? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "600 = 7 × 85 + 5. With a byte divisor AL = 55h is the quotient, AH = 05h the remainder and AX = 0555h. If you divide the same 600 with DX:AX = 0000h:0258h and BX = 7, AX = 0055h and DX = 0005h. After DIV and IDIV the six status flags are undefined.",
        ],
      ],
      [
        "The difference from SAR",
        [
          "In A12 you saw that SAR gives −3 when it divides −5 by 2; IDIV gives −5 ÷ 2 = −2. SAR rounds down, IDIV towards zero. Intel's manual points out this difference in the description of SAR.",
          "Division is one of the slowest instructions: in Table 2-21 a word DIV with a register takes 144–162 clock cycles.",
        ],
      ],
      [
        "Splitting a number into digits",
        [
          "Every program that prints a number solves the same question: which two digits make up 74? Divided by 10, the quotient is the tens digit and the remainder the ones digit. DIV gives both in one instruction.",
          'To turn a digit into a character, the ASCII code of "0", that is 30h, is added. If AH is not cleared before the division, the dividend is not 74 and the result is spoiled. With a number of three digits the quotient is divided by 10 again.',
        ],
      ],
    ],
    terimler: [
      "The number that is divided: AX or DX:AX.",
      "The operand of the instruction.",
      "AL/AH or AX/DX.",
      "The interrupt raised when dividing by zero or when the quotient does not fit.",
    ],
    hatalar: [
      [
        "Not clearing DX before DIV BX",
        "The old value in DX makes the dividend larger; usually a divide error.",
        "MOV DX, 0 (CWD for signed numbers).",
      ],
      [
        "Setting DX = 0 for a signed division",
        "The preparation for unsigned division is repeated out of habit; a negative dividend becomes a large positive one.",
        "Write CWD before IDIV. CWD spreads the sign of AX into DX.",
      ],
      [
        "Mixing up quotient and remainder",
        "The quotient is in the lower half (AL/AX), the remainder in the upper half (AH/DX).",
        "Check with a short example: in the byte division 17 / 5, AL = 3 (quotient) and AH = 2 (remainder).",
      ],
      [
        "Forgetting that the divisor can be zero",
        "In tests the divisor is always filled. When dividing by zero the processor raises INT 0 and the flow of the program is interrupted.",
        "Test before you divide: skip the division with CMP BX, 0 and JE.",
      ],
    ],
    gercek: [
      "To print a number on the screen it is divided by 10 again and again; every remainder is a digit (from right to left).",
    ],
    notlar: [
      "Start.",
      "AX = 17.",
      "BL = 5.",
      "17 ÷ 5: AL = 3 (quotient), AH = 2 (remainder).",
      "AL = EFh (−17); AH is still 02h: AX = 02EFh, the dividend would be wrong.",
      "CBW: AL is negative, AH = FFh; AX = FFEFh = −17.",
      "−17 ÷ 5: AL = FDh (−3), AH = FEh (−2).",
    ],
  },
  "asm8086.birlesik-bit-genis": {
    baslik: "Bit operations and wide arithmetic together",
    ozet: "Exercises with shifts, rotates, carry and division: printing hexadecimal, dividing a 32-bit number by 10, counting bits.",
    neden:
      "Shifts, rotations, the carry and division are used together in real programs: printing a number, working with numbers larger than 16 bits, counting bits. These exercises combine A12 and A13 with the earlier modules.",
    kullanim:
      "Printing in hexadecimal and decimal, 32-bit division, counting bits.",
    giris: [
      [
        "Two ways for the same job",
        [
          "Multiplying and dividing by powers of 2 becomes a shift, and the remainder a mask: ×16 = 4 bits to the left, ÷16 = 4 bits to the right, the remainder of a division by 16 = AND 0Fh. A shift is both short and very fast; MUL/DIV work with every number.",
          "With numbers larger than 16 bits the bits pass from one word to the other through CF: for a shift to the left SHL low, RCL high; for a shift to the right SHR high, RCR low. In a division the remainder passes into DX of the next DIV.",
        ],
        [
          ["Job", "With shifts", "With MUL/DIV"],
          [
            "Upper nibble of AL",
            "MOV CL, 4 / SHR AL, CL",
            "MOV AH, 0 / MOV BL, 16 / DIV BL",
          ],
          ["DX:AX × 2", "SHL AX, 1 / RCL DX, 1", "—"],
          ["DX:AX ÷ 2", "SHR DX, 1 / RCR AX, 1", "—"],
        ],
      ],
      [
        "Try it yourself",
        [
          "How do you separate the digits of 123 from right to left? Why is DX prepared again in every round? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The divisor is the word 10. Clear DX and divide 123: AX = 12 and DX = 3. Store the remainder. Clear DX and divide 12: the quotient is 1 and the remainder 2. In the last round 1 is divided: the quotient is 0 and the remainder 1. If the old remainder stayed in DX, the new dividend would grow by multiples of 65536.",
        ],
      ],
      [
        "How to work on it",
        [
          "Note CF after every line as well: most mistakes in these exercises come from an instruction that changes CF unexpectedly or from a CF that is not carried over at all.",
        ],
      ],
      [
        "Fitting two pieces of information into a byte",
        [
          "The hour is between 0 and 23, so 5 bits are enough; the day is between 0 and 6, so 3 bits are enough. Both can be stored in one byte: the day in the upper three bits and the hour in the lower five.",
          "To pack them, the day is shifted left by 5 bits and combined with the hour by OR. To unpack them, AND keeps the bits of the hour and SHR brings the day down to its place. The shift count is greater than 1, so on the 8086 it is written to CL.",
        ],
      ],
    ],
    terimler: [
      "Dividing a large number part by part; the remainder of every step passes to the next.",
    ],
    hatalar: [
      [
        "Clearing DX before the second division",
        "The remainder of the first division is lost.",
        "Do not touch DX; load only AX.",
      ],
      [
        "Starting with the low word in a 32-bit shift to the right",
        "The bit that leaves the high word must enter the low word.",
        "First apply SHR to the high word, then RCR to the low word. The bit that leaves passes down through CF.",
      ],
      [
        "Shifting both words with SHL in a 32-bit shift",
        "Both halves move in the same direction.",
        "SHL does not take in the bit in CF; the bit that overflows from the low word is lost. Use RCL for the high word.",
      ],
    ],
    gercek: [
      "To print a number in DOS it is split into digits by dividing by 10, and 30h is added to every digit to make a character.",
    ],
    notlar: [
      "Start.",
      "AX = 4096.",
      "The sum BX = 0.",
      "The divisor is 10.",
      "DX = 0: the dividend is DX:AX = 4096.",
      "4096 ÷ 10: AX = 409, DX = 6.",
      "BX = 6.",
      "AX is not zero.",
      "Back to the start.",
      "DX = 0.",
      "409 ÷ 10: AX = 40, DX = 9.",
      "BX = 15.",
      "It goes on.",
      "Back to the start.",
      "DX = 0.",
      "40 ÷ 10: AX = 4, DX = 0.",
      "BX = 15.",
      "It goes on.",
      "Back to the start.",
      "DX = 0.",
      "4 ÷ 10: AX = 0, DX = 4.",
      "BX = 19.",
      "AX = 0: ZF = 1.",
      "It does not jump; done. 4 + 0 + 9 + 6 = 19.",
    ],
  },
  "asm8086.a14-yigin": {
    baslik: "Stack, PUSH and POP",
    ozet: "Learn how the stack grows downwards with SS:SP, the PUSH/POP order and saving flags with PUSHF/POPF.",
    neden:
      "There are few registers; the stack is used to store temporary values, to pass values to procedures and to hold the return address.",
    kullanim:
      "Saving registers before an operation and getting them back afterwards, protecting flags, calling procedures.",
    giris: [
      [
        "A stack that grows downwards",
        [
          "The stack is an area of memory; it is in the segment SS, and SP (stack pointer) points to its top. The stack grows downwards: PUSH first decreases SP by 2 and then writes the word to SS:SP. POP first reads the word at SS:SP and then increases SP by 2.",
          "The last one in is the first one out (LIFO, last in first out): if you pushed two values, the first POP takes the last one. On the 8086 only 16-bit values are pushed: PUSH AL and PUSH 5 do not exist (pushing a constant came with the 80186).",
        ],
        [
          ["Instruction", "SP", "What happens"],
          ["PUSH AX", "SP − 2", "AX → SS:SP"],
          ["POP BX", "SP + 2", "SS:SP → BX (memory is not cleared)"],
          ["PUSHF", "SP − 2", "flags register → SS:SP"],
          ["POPF", "SP + 2", "SS:SP → flags register"],
        ],
      ],
      [
        "Try it yourself",
        [
          "SP = 0100h, AX = 1234h, BX = 5678h. Where is the top after PUSH AX, PUSH BX and POP CX? You can find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "First SP = 00FEh. There is 34h at SS:00FEh and 12h in the next byte. With the second push SP = 00FCh and 5678h is on top. POP CX first reads 5678h, then SP = 00FEh. 1234h is on top again. POP does not clear memory cells.",
        ],
      ],
      [
        "The limit of the stack",
        [
          "A stack can be at most 64 KB (one segment). If more is pushed, SP wraps below zero and the start of the stack is overwritten; Intel's manual says so too. That is why every PUSH needs a POP (stack balance).",
          "PUSHF/POPF let a procedure work without spoiling the flags of its caller. On the 8086 the word pushed by PUSHF also has unused bits; the places of the flags come in the advanced part.",
        ],
      ],
      [
        "Reversing with the stack",
        [
          "The last one in is the first one out, so the stack reverses an order by itself. Three values are put on, three are taken off; the 1 that was put on first comes out last.",
          "The number of PUSH and POP must be equal. If a POP is missing, SP does not return to its old place. If this happens inside a procedure, RET takes that value instead of the return address and the program goes to the wrong place.",
        ],
      ],
    ],
    terimler: [
      "An area of memory where the last one in is the first one out.",
      "The offset of the top of the stack.",
      "The word that SP points to, the one pushed last.",
      "What was pushed last is popped first.",
    ],
    hatalar: [
      [
        "Writing the POPs in the order of the pushes",
        "The order of the PUSHes is copied; the values of the registers are swapped.",
        "What was pushed last is popped first. If you wrote PUSH AX, PUSH BX, write POP BX first and then POP AX.",
      ],
      [
        "Not matching the number of PUSH and POP",
        "SP moves, and return addresses are read wrongly.",
        "Write a POP for every PUSH and check this on every way out of the procedure.",
      ],
      [
        "Writing PUSH 5 or PUSH AL",
        "On later processors a constant can be pushed; on the 8086 PUSH takes only a word register or memory.",
        "First put the value into a word register: MOV AX, 5, then PUSH AX.",
      ],
    ],
    gercek: [
      "Every procedure call writes the return address to the stack; this is the call stack that debuggers show.",
    ],
    notlar: [
      "Start: the stack is empty, SP = FFFEh.",
      "AX = 1111h.",
      "BX = 2222h.",
      "SP = FFFCh; 1111h was written there.",
      "SP = FFFAh; 2222h was written there. The top is 2222h.",
      "AX = 2222h from the top; SP = FFFCh. The value at FFFAh was not cleared.",
      "BX = 1111h; SP = FFFEh. The registers were swapped.",
    ],
  },
};
