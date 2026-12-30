/**
 * 8086 eğitiminin sayı, yazmaç ve toplama derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM3: Record<string, DersCevirisi> = {
  "asm8086.a01-bit-bayt-sozcuk": {
    baslik: "Bit, byte and word",
    ozet: "Learn the units of data, how many values n bits can hold and which unit a value fits in.",
    neden:
      "Registers, memory and all data consist of bits. If you do not know which unit a value fits in, you cannot choose the right register or data size.",
    kullanim:
      "8086 registers are 16 bits wide. AX, BX, CX and DX can also be used as two parts of 8 bits each (the parts of AX are AH and AL). Every address in memory is one byte. Most overflow mistakes come from forgetting the limit of the unit.",
    giris: [
      [
        "Bit, byte, word",
        [
          "A bit (binary digit) is the smallest piece of information in a computer: it can only be 0 or 1. Eight bits make a byte. In the 8086 a word is 16 bits, that is, two bytes. Four bits are called a nibble.",
          "The memory of the 8086 is a row of bytes; each byte has an address. A word takes up two bytes side by side in memory.",
        ],
        [
          ["Unit", "Bits", "Different values", "Unsigned range"],
          ["Bit", "1", "2", "0–1"],
          ["Nibble", "4", "16", "0–15"],
          ["Byte", "8", "256", "0–255"],
          ["Word", "16", "65,536", "0–65,535"],
        ],
      ],
      [
        "How many values with n bits?",
        [
          "Since each bit has two states, every new bit doubles the number of different values: n bits give 2^n values. The values start at 0, so the largest unsigned value is 2^n − 1. For example 8 bits: 256 values, the largest is 255.",
          "If a value is larger than the largest value of the unit, it does not fit. The bit that falls out is lost; this is called overflow.",
        ],
      ],
      [
        "Try it yourself",
        [
          "If there are 256 possibilities between 0 and 255, why does 256 not fit in one byte? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Eight bits give 2⁸ patterns. The first pattern stands for 0. The last one is 11111111, that is, 255. 256 needs a ninth bit.",
        ],
      ],
      [
        "Why 8 and 16?",
        [
          "The 8086 is a 16-bit processor: its registers and arithmetic unit work with 16-bit words at a time, but it can also work byte by byte. It can read or write one word or one byte of memory at a time.",
          "Memory is addressed byte by byte, so the two bytes of a word are at two different addresses. Which byte comes first (byte order, little-endian) is explained in the module on registers.",
        ],
      ],
    ],
    terimler: [
      "The smallest piece of information, which can be 0 or 1.",
      "8 bits. Every address in memory is one byte.",
      "16 bits in the 8086, that is, two bytes.",
      "4 bits; one hexadecimal digit.",
      "The result does not fit in the unit; the bit that falls out is lost.",
    ],
    hatalar: [
      [
        "Thinking that the largest value with 8 bits is 256",
        "2^8 = 256 is the number of values; 0 is one of them.",
        "The largest unsigned value is 2^n − 1: 255 for 8 bits.",
      ],
      [
        "Thinking that a word is one byte, or the same size on every computer",
        'A "word" is the natural data width of the processor; it changes from processor to processor.',
        "In the 8086 a word is 16 bits (2 bytes).",
      ],
      [
        "Finding the number of values by adding bits",
        "Bits grow by multiplication: every bit doubles the number of values.",
        "n bits → 2^n values.",
      ],
    ],
    gercek: [
      "In old games a score or an amount of money that stops at 255 or 65,535, or suddenly returns to zero, comes from a counter that does not fit in a byte or word.",
      "Each colour channel of a picture is between 0 and 255 because it is kept in one byte.",
    ],
  },
  "asm8086.a01-isaretli-isaretsiz": {
    baslik: "Signed and unsigned interpretation",
    ozet: "Learn to read the same bits as an unsigned number and as a two's complement signed number.",
    neden:
      "The processor works only with patterns of bits. You decide whether a byte is 246 or −10; a wrong interpretation silently gives a wrong result.",
    kullanim:
      "The signed and unsigned forms of compare and jump instructions, signed multiplication and division, and the meaning of the flags rely on this topic.",
    giris: [
      [
        "Unsigned number",
        [
          "In the unsigned interpretation all bits count towards the size. A byte holds 0–255, a word 0–65,535.",
        ],
      ],
      [
        "Two's complement",
        [
          "In the signed interpretation the 8086 uses two's complement. The top bit is the sign bit: if it is 0 the number is positive or zero, if 1 it is negative. A byte holds −128…+127, a word −32,768…+32,767.",
          "Choose the width first. With 8 bits +5 = 00000101. Inverting the bits gives 11111010, and adding 1 gives 11111011. This pattern is 251 unsigned and 251 − 256 = −5 signed. To check, add 5. When you drop the ninth bit, eight zeros are left. When you use the same method with 16 bits, invert all 16 bits.",
        ],
      ],
      [
        "Same bits, two interpretations",
        [
          "In memory or a register there are only bits. The same byte is one number when read as unsigned and another when read as signed. The processor does not know which interpretation applies; the programmer chooses it with the instructions used.",
        ],
        [
          ["Hexadecimal", "Bits", "Unsigned", "Signed"],
          ["07h", "0000 0111", "7", "+7"],
          ["89h", "1000 1001", "137", "−119"],
          ["0C5h", "1100 0101", "197", "−59"],
          ["0FFh", "1111 1111", "255", "−1"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Read the byte 0F6h as signed and as unsigned. At which step does the interpretation change? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "15 × 16 + 6 = 246. The top bit is 1, so in the signed interpretation subtract 256 to get −10. To check, invert the bits of 11110110 and add 1 to 00001001. The size is 10.",
        ],
      ],
      [
        "Why two's complement?",
        [
          "With two's complement, addition and subtraction are done by the same circuit for signed and unsigned numbers; in the 8086 the same ADD and SUB instructions are used. Zero has a single form. Signed multiplication, division and comparison need separate instructions; they come in later modules.",
          "When you widen a signed byte to a word with the same value, the upper byte is filled with the sign bit (sign extension): 0FBh (−5) → 0FFFBh. In an unsigned extension the upper byte is 0.",
        ],
      ],
    ],
    terimler: [
      "An interpretation in which all bits count towards the size; there is no minus.",
      "An interpretation in which the top bit shows the sign.",
      "The way to write negative numbers: invert the bits, add 1.",
      "Only inverting the bits (without adding 1).",
      "The top bit: bit 7 in a byte, bit 15 in a word.",
      "Filling the new bits with the sign bit when a number is widened.",
    ],
    hatalar: [
      [
        "Thinking that 89h is −9",
        "The sign bit is set apart and the remaining bits are read as the size (sign-magnitude method).",
        "In two's complement the negative value = unsigned value − 256: 137 − 256 = −119.",
      ],
      [
        "Forgetting to add 1 after inverting",
        "One's complement and two's complement are mixed up.",
        "For −n: invert the bits, then add 1.",
      ],
      [
        "Setting the upper byte to 0 when widening a signed byte",
        "The value seems to be kept, but the sign bit changes.",
        "For negative numbers the upper byte is 0FFh.",
      ],
    ],
    gercek: [
      "The byte 0F6h from a thermometer sensor means −10 °C; the same byte from a distance sensor is 246 cm. Many mistakes in driver software come from mixing up these two interpretations.",
    ],
  },
  "asm8086.a01-mantik-temeli": {
    baslik: "Basics of logic operations",
    ozet: "Compute AND, OR, XOR and NOT bit by bit; learn to read, set and clear bits with a mask.",
    neden:
      "In assembly you very often read, set, clear and flip single bits. Logic operations are the tool for this; you need to know how to calculate them before you learn their instructions.",
    kullanim:
      "Device status bytes, the flags register, colour and permission bits, simple data hiding and setting a register to zero all use these operations. The AND, OR, XOR and NOT instructions of the 8086 come in the module on logic.",
    giris: [
      [
        "Four basic operations",
        [
          "Logic operations do not treat numbers as a whole but work bit by bit: each bit is combined with the bit opposite it, and there is no carry.",
        ],
        [
          ["A", "B", "A AND B", "A OR B", "A XOR B", "NOT A"],
          ["0", "0", "0", "0", "0", "1"],
          ["0", "1", "0", "1", "1", "1"],
          ["1", "0", "0", "1", "1", "0"],
          ["1", "1", "1", "1", "0", "0"],
        ],
      ],
      [
        "Choosing bits with a mask",
        [
          "The second operand is usually a mask: it shows which bits will be touched. With AND, bits that are 0 in the mask are cleared (become 0); with OR, bits that are 1 in the mask are set (become 1); with XOR, bits that are 1 in the mask are flipped. The other bits do not change.",
          "Example: 1011 0110 AND 0000 1111 = 0000 0110. The upper four bits were cleared, the lower four kept.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Bits are numbered from the right, starting at 0. How do you clear bit 3 of 00101010 without disturbing the others? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The weight of bit 3 is 8. Put 0 at that position and 1 at the others. 00101010 AND 11110111 = 00100010. The number goes from 42 down to 34.",
        ],
      ],
      [
        "Useful rules",
        [
          "A XOR A = 0: a number XORed with itself is zero. (A XOR K) XOR K = A: XORing twice with the same key returns to the start. NOT is the one's complement; for the two's complement add 1 afterwards.",
          "Simple XOR hiding is not real encryption; it is easily broken if the key is short and repeated. It is used only to show the principle.",
        ],
      ],
    ],
    terimler: [
      "1 if both bits are 1.",
      "1 if at least one bit is 1.",
      "1 if the bits are different.",
      "Flips the bit (one's complement).",
      "The second operand, which shows the bits to be touched.",
      "The position counted from the right, starting at 0: bit 0 is the rightmost.",
    ],
    hatalar: [
      [
        "Carrying in a logic operation",
        "A carry is moved between columns out of the habit of adding.",
        "In logic operations every bit is independent; there is no carry.",
      ],
      [
        "Mixing up OR and XOR",
        'Both are read as "or".',
        "The only difference is 1 with 1: OR gives 1, XOR gives 0.",
      ],
      [
        "Building the AND mask the wrong way round",
        'People think "set the bits to be cleared to 1".',
        "With AND, the bits to keep are 1 in the mask and those to clear are 0.",
      ],
    ],
    gercek: [
      "A game controller sends the state of its buttons in one byte; the game finds out which one is pressed with an AND mask.",
      "File permissions (read, write, execute) and network masks (255.255.255.0) work with the same AND logic.",
    ],
  },
  "asm8086.a02-segment-ip-flags": {
    baslik: "Segment registers, IP and flags",
    ozet: "Learn the general job of CS, DS, SS, ES, IP and the flags in the FLAGS register.",
    neden:
      "Every instruction is fetched from somewhere in memory, all data lies in a segment, and every decision is made by looking at the flags. Without knowing these three, jumps, the stack and memory are hard to understand.",
    kullanim:
      "Segment registers point to the code, data and stack areas of the program. IP says where the program is, and the flags tell the result of the last operation.",
    giris: [
      [
        "Segment registers",
        [
          "The memory of the 8086 is 1 MB, but its registers are 16 bits (they can point to 64 KB at most). So memory is divided into logical pieces of at most 64 KB, called segments. Four segment registers point to the start of the four segments that can be used at the same time.",
          "A place in memory is given by a segment:offset pair: which segment, and how many bytes from its start. How the full address is calculated comes in the module on memory.",
        ],
        [
          ["Register", "Stands for", "Task"],
          ["CS", "Code Segment", "Instructions are fetched from here"],
          ["DS", "Data Segment", "Variables are usually here"],
          ["SS", "Stack Segment", "The stack is here"],
          ["ES", "Extra Segment", "Extra data area"],
        ],
      ],
      [
        "IP",
        [
          "IP (instruction pointer) holds the distance of the next instruction from the start of the code segment; CS:IP points to the next instruction. Programs cannot write a value to IP directly; it moves on as instructions are fetched and changes with jump and call instructions.",
        ],
      ],
      [
        "The FLAGS register",
        [
          "FLAGS is a 16-bit register; nine of its bits are used as flags. Six status flags describe the result of the last arithmetic or logic operation. Three control flags set how the processor behaves.",
        ],
        [
          ["Bit", "Flag", "Meaning", "Type"],
          ["0", "CF", "carry", "Status"],
          ["2", "PF", "parity", "Status"],
          ["4", "AF", "auxiliary carry", "Status"],
          ["6", "ZF", "zero", "Status"],
          ["7", "SF", "sign", "Status"],
          ["8", "TF", "trap", "Control"],
          ["9", "IF", "interrupt-enable", "Control"],
          ["10", "DF", "direction", "Control"],
          ["11", "OF", "overflow", "Status"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Where would you look for the instruction, for the top of the stack, and for whether the last result was zero? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "For the instruction read CS and IP together. For the top of the stack you need SS and SP. ZF in FLAGS shows a zero result. First make sure that the last instruction really updated ZF.",
        ],
      ],
      [
        "Why segments?",
        [
          "Addressing 1 MB needs 20 bits. The 8086 solves this with two 16-bit values (segment and offset). How segment registers are loaded, and why they need care, is explained in later modules; Intel also recommends using segment registers in a disciplined way.",
          "The unused places in FLAGS (bits 1, 3, 5, 12–15) are taken as 0 in these lessons.",
        ],
      ],
    ],
    terimler: [
      "A logical area of memory of at most 64 KB.",
      "The distance in bytes from the start of the segment.",
      "The offset of the next instruction in CS.",
      "A single bit that shows a state with 0/1.",
      "A flag that describes the result of the last operation (CF, ZF…).",
      "A flag that sets how the processor behaves (DF, IF, TF).",
    ],
    hatalar: [
      [
        "Trying to write a value to IP with MOV",
        "IP is a register too, so it is taken for a general one.",
        "IP changes only with jump, call and return instructions.",
      ],
      [
        "Thinking that IP holds a full address",
        'The name "pointer" suggests a full address.',
        "IP is an offset; the full place is found with CS:IP.",
      ],
      [
        'Reading ZF = 1 as "the result is 1"',
        "The value of the flag is mixed up with the value of the result.",
        'ZF = 1 means "the result was zero".',
      ],
    ],
    gercek: [
      'In programs from the DOS era you see the form "segment:offset" everywhere (e.g. B800:0000, the memory of the text screen). Debuggers show the flags one by one at every step.',
    ],
  },
  "asm8086.a03-boyut": {
    baslik: "8-bit and 16-bit moves",
    ozet: "Learn why operand sizes must match and what writing to half or all of a register does.",
    neden:
      "MOV moves a byte or a word; mixing them up means either an invalid line or a half that is silently wiped.",
    kullanim:
      "For processing a byte from a device, building a 16-bit number in two parts, or updating only one half of a register.",
    giris: [
      [
        "Moving bytes and words",
        [
          "MOV moves either 8 bits (a byte) or 16 bits (a word). The two operands must have the same size: a 16-bit register goes with a 16-bit register, an 8-bit half with an 8-bit half. A single bit (w) in the machine code sets the size of the instruction, so sizes cannot be mixed.",
          "If the source is a number, it must fit in the destination: 0–255 (or −128…127) for 8 bits, 0–65535 for 16 bits.",
          "When a number does not fit, NASM gives no error. It only warns and writes the low byte: after MOV AL, 300, AL = 44 (300 − 256). If you miss the warning, the program goes on with a wrong value. That is why the lessons count such a line as invalid.",
        ],
        [
          ["Line", "Status"],
          ["MOV AX, BX", "Valid: 16 ← 16"],
          ["MOV AL, BH", "Valid: 8 ← 8"],
          ["MOV AX, BL", "Invalid: 16 ← 8"],
          ["MOV AL, 300", "Invalid: 300 does not fit in eight bits"],
        ],
      ],
      [
        "The effect of writing to a half",
        [
          "An 8-bit MOV writes only its own half; the other half stays as it is. A 16-bit MOV writes both halves at once: after MOV AX, 7, AH = 0, because as 16 bits the number 7 is 0007h.",
        ],
      ],
      [
        "Try it yourself",
        [
          "When AX = 12FFh, is writing 0 to AL the same as writing 0 to AX? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "An eight-bit write keeps AH and leaves 1200h. A sixteen-bit write clears both halves. In both cases MOV does not update ZF.",
        ],
      ],
      [
        "Negative numbers",
        [
          "NASM writes a negative number in two's complement: MOV AL, -1 puts 0FFh in AL. So any number between −128 and 255 can be written to an 8-bit destination; later instructions decide the interpretation (signed or unsigned).",
          "When you write a constant to a place in memory, the size must be stated separately (byte, word); this comes in the module on memory.",
        ],
      ],
    ],
    terimler: [
      "Whether an operand is 8 or 16 bits.",
      "The destination and the source having different sizes.",
      "An 8-bit MOV.",
      "A 16-bit MOV.",
    ],
    hatalar: [
      [
        "Writing MOV AX, BL",
        'A byte is small, so people think it "fits" in the larger register.',
        "The sizes must match: MOV AL, BL. If you want 16 bits, set the upper half separately.",
      ],
      [
        "Thinking that AH keeps its old value after MOV AX, 5",
        "5 is a small number, so only AL seems to change.",
        "A number written to a 16-bit destination has 16 bits: 0005h; AH becomes 0.",
      ],
      [
        "Writing the whole register when updating a half",
        "The name of the register comes to mind first.",
        "Target only the half that changes (…H or …L).",
      ],
    ],
    gercek: [
      "On the text screen of old PCs every character takes two bytes: one for the character code, one for the colour. To change the character without disturbing the colour, programs write only the byte concerned.",
    ],
    notlar: [
      "Start: AX = 0, and its halves are 0 too.",
      "A 16-bit write: AH = 12h, AL = 34h.",
      "Only AL was written: AH stayed 12h, AX = 12FFh.",
      "Only AH was written: AL was kept, AX = 00FFh.",
      "A 16-bit write changed both halves at once: 7 = 0007h, so AH = 0 and AL = 7.",
    ],
  },
  "asm8086.a04-add": {
    baslik: "ADD: addition",
    ozet: "Learn how ADD writes the sum to the destination, why the source does not change and what happens when the sum does not fit.",
    neden:
      "Addition is a basic operation of almost every program, from counters to address calculation. Knowing where ADD writes its result keeps you from damaging values by mistake.",
    kullanim:
      "Adding scores, prices or measurements; calculating a multiple of a number; adding a distance to an address.",
    giris: [
      [
        "ADD destination, source",
        [
          "ADD adds two operands and writes the result to the destination: ADD AX, BX means AX = AX + BX. The source is only read and does not change. The old value of the destination is part of the sum; it is not wiped as with MOV.",
          "The operand rules are like those of MOV: both operands have the same size, and a number (immediate value) can only be the source. Segment registers (CS, DS, SS, ES) take no part in addition.",
        ],
        [
          ["Line", "Meaning"],
          ["ADD AX, BX", "AX = AX + BX"],
          ["ADD CL, 5", "CL = CL + 5"],
          ["ADD DX, DX", "DX = DX + DX (doubles it)"],
        ],
      ],
      [
        "A sum that does not fit",
        [
          "If the result does not fit in the destination, only the lower bits stay there: in the 8-bit AL, 200 + 100 is not 300 but 300 − 256 = 44. The 1 that falls out is not lost; it is written to the carry flag (CF). You will see the flags in the next lesson.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Compare 250 + 10 with 8 and 16 bits. You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "260 = 0104h. With eight bits only 04h is left, and since a carry goes out CF = 1. With sixteen bits 0104h fits completely and CF = 0. Decide the width before you add.",
        ],
      ],
      [
        "Signed numbers",
        [
          "In the 8086 signed and unsigned numbers are added with the same ADD instruction: in two's complement, adding bit by bit gives the right result for both interpretations. The flags say in which interpretation the result fits.",
          "You can also add to a value in memory; these forms come in the module on memory.",
        ],
      ],
      [
        "Run the same sum in two widths",
        [
          "You can also see 250 + 10 with a program. The first sum is done in AL, the second in BX. The numbers are the same and the results differ; the only cause is the width of the register.",
          "The assembler does not warn about this overflow, because the instruction is valid. You work out which width is enough: the sum of two bytes is at most 510 and always fits in 16 bits.",
        ],
      ],
    ],
    terimler: [
      "Destination = destination + source.",
      "The lower bits staying in the destination when the result does not fit.",
      "The result of an addition; it is written to the destination.",
    ],
    hatalar: [
      [
        "Thinking that BX changes too after ADD AX, BX",
        '"Two numbers were added" suggests that both are affected.',
        "Only the destination changes; the source is read.",
      ],
      [
        "Thinking of ADD like MOV",
        "Both are written in the same way.",
        "ADD uses the old value of the destination: it must hold the right starting value first.",
      ],
      [
        "Thinking that the result is always right",
        "The size of the destination is forgotten.",
        "In a sum above 255 with 8 bits, or above 65535 with 16 bits, only the lower bits stay.",
      ],
    ],
    gercek: [
      "A till program adds up product prices in a register; each product is one ADD line.",
    ],
    notlar: [
      "Start.",
      "AX = 5.",
      "BX = 7.",
      "AX = 5 + 7 = 12. BX is the source, so it stayed 7.",
      "AX = 12 + 10 = 22. The source can also be a number.",
    ],
  },
  "asm8086.a05-sub": {
    baslik: "SUB and borrow",
    ozet: "Learn subtraction with SUB, why the order matters, how a negative result is stored and the borrow flag.",
    neden:
      "Subtraction is for both calculating and comparing: together with the borrow and zero flags, the difference of two numbers also tells which one is larger.",
    kullanim:
      "Taking a sale off the stock, calculating the time left, finding the difference between two measurements.",
    giris: [
      [
        "SUB destination, source",
        [
          "SUB (subtract) takes the source away from the destination and writes the result to the destination: SUB AX, BX means AX = AX − BX. Unlike in addition, the order matters. The operand rules are the same as for ADD.",
          "If the result goes below zero the destination does not stop at 0; it continues from the top: with 8 bits 5 − 7 = −2 is stored as the byte 0FEh (254).",
        ],
      ],
      [
        "Flags in subtraction",
        [
          "In subtraction CF is the borrow flag: it becomes 1 if the destination is smaller than the source as an unsigned number. ZF is 1 if the two numbers are equal (difference 0). SF is the top bit of the difference. OF says that the signed difference does not fit in the destination: this can happen only when the two numbers have opposite signs.",
        ],
        [
          ["Line (8 bits)", "Result", "CF", "ZF", "OF"],
          ["9 − 4", "5", "0", "0", "0"],
          ["5 − 5", "0", "0", "1", "0"],
          ["5 − 7", "0FEh (−2)", "1", "0", "0"],
          ["80h − 1 (−128 − 1)", "7Fh (+127)", "0", "0", "1"],
        ],
      ],
      [
        "Try it yourself",
        [
          "Check the result of 03h − 05h with 8 bits in both interpretations. You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "3 is smaller than 5, so a borrow is needed and CF = 1. For −2, 256 − 2 = 254, that is, 0FEh is stored. −2 fits in the signed range, so OF = 0.",
        ],
      ],
      [
        "The link with comparison",
        [
          "For unsigned numbers, CF = 1 after SUB means that the destination was smaller than the source; ZF = 1 means that they were equal. The compare instruction (CMP), which only sets these flags without storing the result, comes in the module on conditions.",
        ],
      ],
      [
        "Change, and not enough money",
        [
          'The customer gave 100 lira and the total is 65. SUB writes the difference to AL and CF stays 0: no borrow was needed, the money was enough. In the second calculation 65 is taken from 40 lira. The result is E7h, and CF = 1 says "the first number was smaller".',
          "E7h is 231 when read as unsigned and −25 when read as signed. The byte itself does not say which one is meant. To find the missing amount, look at CF first and, if it is 1, change the sign of the result.",
        ],
      ],
    ],
    terimler: [
      "Destination = destination − source.",
      "Subtraction taking from the next higher place when the destination is smaller than the source; CF = 1.",
      "The result of a subtraction.",
    ],
    hatalar: [
      [
        "Reading SUB AX, BX as BX − AX",
        'In speech "the difference of AX and BX" has no order.',
        "It is always destination − source.",
      ],
      [
        "Thinking that a negative result becomes 0",
        "Registers are thought to have no negative numbers.",
        "The byte continues from the top: 0 − 1 = 0FFh.",
      ],
      [
        "Taking CF for a carry in subtraction",
        "In addition CF is a carry.",
        "In subtraction CF is a borrow: 1 if destination < source (unsigned).",
      ],
    ],
    gercek: [
      'A car park counter goes down by one from the number of free places at every entry; when the result is 0 (ZF = 1) it shows "full".',
    ],
    notlar: [
      "Start.",
      "AL = 9. MOV does not change the flags.",
      "9 − 4 = 5. No borrow, and the result is not zero.",
      "5 − 5 = 0: ZF = 1.",
      "0 − 1: a borrow is needed, CF = 1. The byte becomes 0FFh; its top bit is 1, so SF = 1 (−1 as signed).",
    ],
  },
};
