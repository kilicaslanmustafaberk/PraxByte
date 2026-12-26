/**
 * 8086 eğitiminin aktarım, bayrak ve sayaç derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM4: Record<string, DersCevirisi> = {
  "asm8086.a03-gecersiz-bicimler": {
    baslik: "Invalid forms of MOV",
    ozet: "Learn that an immediate cannot be a destination, how segment registers are loaded and how to recognise invalid forms.",
    neden:
      "Not every pair of destination and source is a MOV. The 8086 knows only certain forms; the others give an error in the assembler. If you know the rules, you see the mistake before you write it.",
    kullanim:
      "Loading the segment registers (for example to point to the data segment or to screen memory) is among the first lines of DOS programs.",
    giris: [
      [
        "Valid MOV forms",
        [
          "Intel's MOV table lists these forms (the forms with memory come in the module on memory):",
        ],
        [
          ["Destination", "Source", "Example"],
          ["General register", "General register", "MOV AX, BX"],
          ["General register", "Immediate value", "MOV CX, 10"],
          ["Segment register", "16-bit general register", "MOV DS, AX"],
          ["16-bit general register", "Segment register", "MOV AX, ES"],
        ],
      ],
      [
        "Invalid forms",
        [
          "An immediate value cannot be the destination (MOV 10, AX). A number cannot be written directly to a segment register (MOV DS, 1000h). There is no direct MOV from segment to segment (MOV ES, DS). In these last two cases the value goes through a general register: MOV AX, 1000h and then MOV DS, AX.",
          "CS is not used as a destination: if CS changes, the processor fetches the next instruction from another segment. CS changes with far jump, call and return instructions, which go from one segment to another. IP cannot be written as an operand in any instruction.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Why is MOV AX, BL rejected? Which destination should you choose if AH must be kept? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "AX has 16 bits, BL has 8. MOV does not widen. MOV AL, BL matches two bytes, and AH keeps its old value. If the aim is to widen with zeros, also write 0 to AH.",
        ],
      ],
      [
        "Why is it so?",
        [
          "Every MOV form is a separate machine code in the processor. The instruction table of the 8086 has no form that loads a constant into a segment register or connects two segment registers directly; these jobs take two lines.",
          "When the checker of this application sees an invalid line, it gives the reason in its own words; the error messages of a real assembler are different.",
        ],
      ],
    ],
    terimler: [
      "The defined way to write an instruction together with its operand types.",
      "CS, DS, SS, ES.",
      "A general register used to pass a value on.",
    ],
    hatalar: [
      [
        "Writing MOV DS, 1000h",
        "Since MOV AX, 1000h is valid for general registers, people think it is for segments too.",
        "MOV AX, 1000h and then MOV DS, AX.",
      ],
      [
        "Writing MOV ES, DS",
        "Both have 16 bits, so they are thought to be copyable.",
        "MOV AX, DS and then MOV ES, AX.",
      ],
      [
        "Using a register that holds an important value as the one in between",
        "AX is chosen out of habit.",
        "Choose a register that is free at that moment, or save the value first.",
      ],
    ],
    gercek: [
      "To write directly to the screen, programs of the DOS era loaded ES with the segment of the colour text screen (B800h): MOV AX, 0B800h and MOV ES, AX.",
    ],
    notlar: [
      "Start.",
      "The number is first loaded into a general register (AX).",
      "A segment register takes its value from a general register: DS = 1000h.",
      "A segment register can be copied to a 16-bit general register: BX = 1000h.",
    ],
  },
  "asm8086.a04-bayraklar": {
    baslik: "Status flags",
    ozet: "Learn to find CF, ZF, SF, OF, AF and PF after an addition and the difference between CF and OF.",
    neden:
      "The result of an addition alone is not enough: the flags tell whether it fits and whether it is zero or negative. Conditional jumps (later) look at these flags.",
    kullanim:
      "Finding out whether a total went over the limit, catching a counter that reaches zero, noticing a mistake in signed arithmetic.",
    giris: [
      [
        "Six status flags",
        [
          "After ADD the processor sets the six status flags in the FLAGS register to 1 or 0 according to the result. MOV does not change the flags.",
        ],
        [
          ["Flag", "When it is 1"],
          [
            "CF",
            "In an unsigned addition the result did not fit in the destination (a carry went out of the top bit)",
          ],
          [
            "OF",
            "In the signed interpretation the result did not fit (two numbers of the same sign gave a total of the opposite sign)",
          ],
          ["ZF", "The result is zero"],
          [
            "SF",
            "The top bit of the result is 1 (negative in the signed interpretation)",
          ],
          ["AF", "A carry went out of the lower four bits (the nibble)"],
          ["PF", "The lower 8 bits of the result contain an even number of 1s"],
        ],
      ],
      [
        "The difference between CF and OF",
        [
          "The same pattern of bits can be read as unsigned or signed; the processor evaluates both at once. CF is for the unsigned reading: 0F0h + 20h = 110h does not fit in 8 bits, CF = 1. OF is for the signed reading: 70h + 20h = 90h; the total of two positive numbers (112 and 32) comes out as −112 when signed, OF = 1, but since 144 fits as unsigned, CF = 0.",
          "A short rule: if two numbers of the same sign are added and the result has the opposite sign, OF = 1. If a negative and a positive number are added, OF is always 0.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Do 0FFh + 1 in 8 bits. Why do CF, OF, ZF, SF, PF and AF get their values? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The total is 100h. Because of the 1 outside, CF = 1. For the stored 00h, ZF = 1 and SF = 0. As signed, −1 + 1 = 0 fits, OF = 0.",
          "In the lower four bits 0Fh + 1 = 10h, so AF = 1. The result byte contains zero 1s. Since zero is even, PF = 1.",
        ],
      ],
      [
        "Work out the six flags of an addition",
        [
          "Add 1 when AL = 7Fh. 01111111 + 00000001 = 10000000. No carry goes into the ninth bit, so CF = 0. Two positive numbers gave a result whose sign bit is 1, so OF = 1. The sign bit makes SF = 1, and since the result is not zero, ZF = 0.",
          "In the lower four bits Fh + 1 = 10h, so AF = 1. The result byte contains only one 1. Since that is odd, PF = 0. What is counted here are the 1 bits in the value. The number 80h itself is even.",
        ],
      ],
      [
        "What are AF and PF for?",
        [
          "AF (auxiliary carry) exists for the decimal adjust instructions and is hardly used for anything else. PF (parity) exists for compatibility with the old 8080/8085 processors; it can also be used to check characters in communication. Both look only at the lower 8 bits of the result.",
          "Another way to find OF: if the carry into the top bit and the carry out of the top bit are different, OF = 1.",
        ],
      ],
    ],
    terimler: [
      "In an unsigned addition a carry went out of the top bit.",
      "The signed result did not fit in the destination.",
      "The result is zero.",
      "The top bit of the result.",
      "A carry went out of the lower four bits.",
      "The number of 1s in the lower 8 bits is even.",
    ],
    hatalar: [
      [
        "Taking OF for unsigned overflow",
        'The word "overflow" reads like overflow in general.',
        "Unsigned overflow is CF; OF is only for the signed interpretation.",
      ],
      [
        "Thinking that MOV clears the flags",
        "When a new value is written, the old state seems to be wiped.",
        "MOV does not touch the flags; they remain from the last arithmetic instruction.",
      ],
      [
        "Thinking that PF means the result is an even number",
        'The word "parity" suggests odd and even numbers.',
        "PF looks at the number of 1s: 3 (00000011b) contains an even number of 1s, PF = 1.",
      ],
    ],
    gercek: [
      "A thermometer program adds measurements as signed numbers; if OF = 1 the result is meaningless and the program should give a warning.",
    ],
    notlar: [
      "Start.",
      "AL = 0FFh (255). MOV does not change the flags.",
      "255 + 1 = 256 does not fit: AL = 0, CF = 1, ZF = 1. In the signed interpretation −1 + 1 = 0 is right, OF = 0.",
      "AL = 7Fh (127). The flags stay as the previous ADD left them.",
      "127 + 1 = 128 = 80h: it fits as unsigned (CF = 0); as signed, the total of two positives came out as −128, OF = 1; the top bit is 1, SF = 1.",
    ],
  },
  "asm8086.a05-neg": {
    baslik: "Changing the sign with NEG",
    ozet: "Learn to negate a number with NEG, two's complement and the flags after NEG.",
    neden:
      "Taking the negative of a number (changing its sign) is needed for debts and credits, for changing direction and for turning a subtraction into an addition.",
    kullanim:
      "Showing movement in the opposite direction, correcting the sign of a measurement, calculating b − a as −a + b.",
    giris: [
      [
        "NEG destination",
        [
          "NEG (negate) takes one operand and subtracts it from 0: NEG AX means AX = 0 − AX. The result is the two's complement of the number: 5 → −5 (0FBh), −5 → 5.",
          "To find it by hand: invert the bits, add 1. 00000101b → 11111010b → 11111011b (0FBh).",
        ],
      ],
      [
        "NEG and the flags",
        [
          "Since NEG is a subtraction, it updates all six flags. CF is always 1 if the operand is not 0; if the operand is 0, CF = 0.",
          "A special case: the negative of the byte −128 (80h) or the word −32,768 (8000h) does not fit in the destination. The value stays unchanged and OF = 1.",
        ],
      ],
      [
        "Try it yourself",
        [
          "Why is the negative of 80h with eight bits again 80h? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "When 10000000 is inverted it becomes 01111111. Adding one brings 10000000 back. Since +128 does not fit in a signed byte, OF = 1. Since a value other than zero was subtracted from zero, CF = 1.",
        ],
      ],
      [
        "Why subtract from 0?",
        [
          "In two's complement x + (−x) = 0 must hold (when the bit that falls out is dropped). 0 − x gives exactly this number; the processor keeps no separate sign.",
          "The instruction that only inverts the bits (NOT) comes in the module on bit operations; do not mix it up with NEG.",
        ],
      ],
      [
        "Finding the size of a difference",
        [
          'You want the difference between two temperatures without a minus sign. If the subtraction gives a negative result, NEG makes it positive. JNS means "jump if the result is not negative"; you will see it in detail in the part on conditions.',
          "5 − 12 gives F9h, that is −7. Since SF = 1 there is no jump and NEG runs: AL = 7. This method assumes that the difference fits between −128 and 127.",
        ],
      ],
    ],
    terimler: [
      "Destination = 0 − destination.",
      "The negative form found by inverting the bits and adding 1.",
      "Only inverting the bits.",
    ],
    hatalar: [
      [
        "Thinking that NEG only inverts bits",
        "One's complement and two's complement are mixed up.",
        "NEG inverts the bits and adds 1: 5 → 0FBh, not 0FAh.",
      ],
      [
        "Thinking that NEG gives the absolute value",
        "Taking the negative is remembered as removing the minus sign.",
        "A positive number becomes negative and a negative one positive.",
      ],
      [
        "Expecting CF to be 0 after NEG",
        "In additions CF is mostly 0.",
        "In 0 − x there is always a borrow if x ≠ 0: CF = 1.",
      ],
    ],
    gercek: [
      "In a game the speed changes direction when the character hits a wall: NEG is applied to the register that holds the speed.",
    ],
    notlar: [
      "Start.",
      "AL = 5.",
      "0 − 5 = −5 = 0FBh. The operand is not 0, CF = 1; the top bit is 1, SF = 1.",
      "0 − (−5) = 5. CF is 1 again, SF = 0.",
      "AL = 80h (−128). MOV does not change the flags.",
      "+128 does not fit in eight bits: AL stays 80h, OF = 1.",
    ],
  },
  "asm8086.a06-inc": {
    baslik: "INC and the carry flag",
    ozet: "Learn to increase a counter with INC and how it differs from ADD … , 1 in CF.",
    neden:
      "Counters and pointers mostly move on one by one. INC writes this briefly and does not disturb the carry flag (CF), which matters in calculations with several bytes.",
    kullanim:
      "Counting visitors, moving to the next element of an array, raising a loop counter.",
    giris: [
      [
        "INC destination",
        [
          "INC (increment) takes one operand and adds 1 to it: INC CX means CX = CX + 1. The operand can be an 8-bit or 16-bit register (or memory); it cannot be a number or a segment register.",
          "INC updates the flags AF, OF, PF, SF and ZF as ADD does, but does not touch CF. CF stays as the last instruction that changed it left it.",
        ],
        [
          ["Line (AL = 0FFh, CF = 0)", "AL", "ZF", "CF"],
          ["INC AL", "0", "1", "0 (not touched)"],
          ["ADD AL, 1", "0", "1", "1"],
        ],
      ],
      [
        "Try it yourself",
        [
          "When AL = 0FFh and CF = 0, what can you read from ZF and what from CF after INC AL? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "255 + 1 leaves 00h in the lower byte, ZF = 1. INC does not write to the carry flag, so CF stays 0. If CF had been 1 at the start you would get the same 00h, but CF would stay 1.",
        ],
      ],
      [
        "Why does it not touch CF?",
        [
          "When numbers of several bytes (e.g. 32 bits) are added piece by piece, the carry of each piece is passed to the next addition in CF. If a counter or pointer is raised in between, CF must not be disturbed; that is why INC keeps CF. This technique comes in the module on wide arithmetic.",
          "When 7Fh (or 7FFFh) is raised by INC there is a signed overflow: OF = 1.",
        ],
      ],
      [
        "Why does INC not disturb the carry?",
        [
          "In an addition of several bytes the address is also moved on between the bytes. If INC changed CF, the carry of the previous byte would be lost. That is why INC does not touch CF in the 8086.",
          "In the program, ADD sets CF to 1. The INC after it makes BL 0 and ZF = 1, but CF is still 1. If you wrote ADD BL, 1, CF would show the result of this second addition.",
        ],
      ],
    ],
    terimler: [
      "Destination = destination + 1.",
      "A register that holds what is being counted.",
      "A register that holds the address of a place in memory.",
    ],
    hatalar: [
      [
        "Writing INC AX, 1",
        "It is modelled on ADD AX, 1.",
        "INC takes one operand: INC AX.",
      ],
      [
        "Thinking that CF shows overflow after INC",
        "It is taken to be the same as ADD.",
        "INC does not change CF; to see the overflow look at ZF or use ADD.",
      ],
      [
        "Raising the pointer by 1 in an array of words",
        'The "next element" is thought of as one step.',
        "A word is 2 bytes; in an array of words the address grows by 2.",
      ],
    ],
    gercek: [
      "A turnstile raises its counter by one at every passage; at the end of the day the counter gives the number of visitors.",
    ],
    notlar: [
      "Start.",
      "AL = 0FEh.",
      "AL = 0FFh.",
      "0FFh + 1: AL = 0, ZF = 1. INC did not touch CF, so CF is still 0.",
      "AL = 0FFh. MOV does not change the flags.",
      "The same addition with ADD: AL = 0, ZF = 1 and this time CF = 1.",
    ],
  },
  "asm8086.a07-dec": {
    baslik: "DEC and reaching zero",
    ozet: "Learn to count down with DEC, ZF when the counter reaches 0 and going below zero.",
    neden:
      'Counters that count down are among the most common patterns in programs: the "work left" goes down by 1, and when it reaches 0 the job is done. DEC does this, reports the end with ZF and keeps CF.',
    kullanim:
      "Remaining attempts, a countdown, walking backwards through an array.",
    giris: [
      [
        "DEC destination",
        [
          "DEC (decrement) takes one operand and subtracts 1 from it: DEC CX means CX = CX − 1. The operand rules are the same as for INC.",
          'DEC updates the flags AF, OF, PF, SF and ZF and does not touch CF. When the counter reaches 0, ZF = 1; this means "the job is done".',
        ],
      ],
      [
        "Passing zero",
        [
          "If DEC is applied to 0, the result does not stop at 0: it becomes 0FFh with 8 bits and 0FFFFh with 16 bits (−1 as signed). In this case ZF = 0 and SF = 1; CF does not change. Stopping the countdown exactly at 0 is the job of the program.",
        ],
        [
          ["CX before", "CX after DEC CX", "ZF", "SF"],
          ["2", "1", "0", "0"],
          ["1", "0", "1", "0"],
          ["0", "0FFFFh (−1)", "0", "1"],
        ],
      ],
      [
        "Try it yourself",
        [
          "When AL = 80h and CF = 1, what is the difference between DEC AL and SUB AL, 1? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "Both leave 7Fh. −128 − 1 does not fit, OF = 1. DEC keeps the old CF = 1. For SUB, taking 1 from 128 needs no borrow, so CF = 0.",
        ],
      ],
      [
        "The signed limit",
        [
          "When the smallest negative number (80h = −128 or 8000h = −32,768) is lowered, the result does not fit in the signed range: it becomes 7Fh (+127) or 7FFFh, and OF = 1.",
          "The LOOP instruction, which combines the counter and the check for 0 in one instruction, comes in the module on loops.",
        ],
      ],
      [
        "Counting down with DEC",
        [
          'DEC sets ZF to 1 when the result is 0. So you do not need to write CMP CL, 0 as well; JNZ looks directly at the result of DEC. JNZ means "jump if the result is not zero" and is covered in detail in the part on conditions.',
          "The program finds the total 4 + 3 + 2 + 1. If CL were 0 at the start, the first DEC would make it 255 and the loop would run 256 times. Before counting down you must know that the counter is not 0.",
        ],
      ],
    ],
    terimler: [
      "Destination = destination − 1.",
      "A counter going down by 1 at every step.",
      "Returning to the largest value when 1 is taken from 0.",
    ],
    hatalar: [
      [
        "Thinking that DEC of 0 gives 0",
        "People think the counter does not go below zero.",
        "0 − 1 = 0FFh/0FFFFh; stop the countdown when ZF = 1.",
      ],
      [
        "Taking CF for a borrow after DEC",
        "SUB, when taking 1 from 0, sets CF to 1; DEC is expected to do the same.",
        "DEC does not touch CF; the flag keeps the value from the previous instruction. If you need the borrow, write SUB CX, 1.",
      ],
      [
        "Writing DEC CX, 1",
        "It is modelled on SUB CX, 1.",
        "DEC takes one operand and always subtracts 1: DEC CX. Use SUB to subtract another number.",
      ],
    ],
    gercek: [
      "A microwave oven lowers the seconds left by one every second; when the counter is 0 (ZF = 1) the bell rings.",
    ],
    notlar: [
      "Start.",
      "CX = 2.",
      "CX = 1. The result is not zero.",
      "CX = 0: ZF = 1, the counter has finished.",
      "0 − 1: CX = 0FFFFh, ZF = 0, SF = 1. CF is still 0; DEC did not touch it.",
    ],
  },
  "asm8086.birlesik-aktarim-aritmetik": {
    baslik: "Moves and arithmetic together",
    ozet: "Three exercises that use MOV, ADD, SUB, NEG, INC and DEC together with the flags.",
    neden:
      "In real programs instructions are used together, not alone. These exercises test MOV, ADD, SUB, NEG, INC and DEC together with the flags.",
    kullanim:
      "Till and balance calculations, counters, loading segment registers with calculated values.",
    giris: [
      [
        "Which instruction changes what?",
        [
          "To find the value of a flag after a series of lines, you must find the line that changed that flag last. MOV touches no flag; INC and DEC do not touch CF.",
        ],
        [
          ["Instruction", "What it does", "CF", "ZF, SF, OF, AF, PF"],
          ["MOV d, s", "d = s", "not touched", "not touched"],
          ["ADD d, s", "d = d + s", "carry", "updates"],
          ["SUB d, s", "d = d − s", "borrow", "updates"],
          ["NEG d", "d = 0 − d", "1 if d ≠ 0", "updates"],
          ["INC d", "d = d + 1", "not touched", "updates"],
          ["DEC d", "d = d − 1", "not touched", "updates"],
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 0FEh. First add 2, then decrement by one. From which line do the final CF and ZF come? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The total is 100h, AL = 00h, CF = 1 and ZF = 1. DEC makes the result 0FFh and lowers ZF to 0. Since it does not touch CF, the final CF is still the carry of the addition.",
        ],
      ],
      [
        "How to practise",
        [
          "After every line write the register and flags that changed in a table. A flag that was not touched is copied from the line before.",
        ],
      ],
      [
        "Following a program line by line",
        [
          "There are 200 lira in the till. 70 lira come in, then 1 lira goes out. If the counter is kept in AL, that is in 8 bits, the total does not fit. The program below carries into AH and collects the right result in AX.",
          "Since MOV does not touch the flags, the CF left by ADD reaches ADC even with a MOV in between. If you put another addition between ADD and ADC, the carry would be lost. ADC adds CF as well as the operands; you will see the details in the part on wide arithmetic.",
        ],
        [
          ["Line", "AH", "AL", "CF"],
          ["mov ah, 0", "00h", "C8h", "value at the start"],
          ["add al, 70", "00h", "0Eh", "1"],
          ["mov bl, 1", "00h", "0Eh", "1"],
          ["adc ah, 0", "01h", "0Eh", "0"],
          ["sub al, bl", "01h", "0Dh", "0"],
        ],
      ],
    ],
    terimler: [
      "An exercise that uses topics from several modules together.",
      "A general register used for a move that cannot be done directly.",
    ],
    hatalar: [
      [
        "Finding a flag by looking only at the last line",
        "The last line is thought to change every flag.",
        "For each flag, find the line that changed it last.",
      ],
      [
        "Making the source register the destination by mistake",
        "People want to write the calculation briefly.",
        "Values that must be kept should only be sources; build the result in a separate register.",
      ],
      [
        "Starting a new calculation in the same register without saving the intermediate result",
        "The value was there a moment ago.",
        "MOV and ADD wipe the old value of the destination. Copy a result you will need later to another register, and write in a comment what is in which register.",
      ],
    ],
    gercek: [
      "An accounting program updates the balance at every transaction; if the wrong register is the destination, an account is silently damaged.",
    ],
    notlar: [
      "Start.",
      "AX = 10 (000Ah).",
      "10 − 10 = 0: ZF = 1, no borrow (CF = 0).",
      "0 − 1 = 0FFFFh: ZF = 0. DEC did not touch CF.",
      "0FFFFh + 1 = 0: ZF = 1. INC did not touch CF, CF is still 0.",
      "0 + 0FFFFh = 0FFFFh: it fits, CF = 0, ZF = 0.",
    ],
  },
  "asm8086.a08-cmp-test": {
    baslik: "CMP and TEST",
    ozet: "Learn how CMP and TEST set the flags without storing the result, and tests for equality, size and bits.",
    neden:
      "To decide you must first ask: is it equal, is it larger, is this bit 1? CMP and TEST ask these questions and write the answer to the flags; they do not touch the values.",
    kullanim:
      "Checking a password, checking a limit, testing whether a status bit is on.",
    giris: [
      [
        "CMP destination, source",
        [
          "CMP (compare) calculates destination − source, sets the flags as SUB does and throws the result away. Neither operand changes. For unsigned numbers: if equal, ZF = 1; if the destination is smaller, CF = 1; if the destination is larger, ZF = 0 and CF = 0.",
        ],
        [
          ["CMP AL, BL (unsigned)", "ZF", "CF"],
          ["AL = BL", "1", "0"],
          ["AL < BL", "0", "1"],
          ["AL > BL", "0", "0"],
        ],
      ],
      [
        "TEST destination, source",
        [
          "TEST takes the bitwise AND of the two operands, sets the flags and throws the result away. If at least one of the bits that are 1 in the mask is also 1 in the destination, the result is not 0 (ZF = 0). TEST AL, 1 tests bit 0: if ZF = 1 the number is even. After TEST, CF and OF are always 0.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 6. What changes if CMP AL, 2 and TEST AL, 2 are applied separately? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "CMP finds the difference 4. For TEST, 0110 AND 0010 = 0010. Both results are not zero, so ZF = 0, and AL stays 6. After TEST, AF is undefined.",
        ],
      ],
      [
        "Signed comparison",
        [
          'For signed numbers, "smaller" is decided by SF and OF, not by CF: if SF ≠ OF, the destination is smaller as a signed number. The jumps that test this directly (JL, JG …) come in the next lesson.',
          "The logical AND instruction itself comes in the module on bit operations; TEST is its form that does not store the result.",
        ],
      ],
      [
        "Odd or even with TEST?",
        [
          'If the lowest bit of a number is 1, the number is odd. TEST AL, 1 looks only at this bit and does not change AL. If the result is 0, ZF = 1 and the number is even. JZ means "jump if ZF = 1"; jumps are the topic of the next lesson.',
          "You could ask the same question with AND, but AND writes the result to AL and the original number is lost. TEST and AND are related in the same way as CMP and SUB: the first of each pair only sets the flags.",
        ],
      ],
    ],
    terimler: [
      "Destination − source; the result is not stored, the flags are set.",
      "Destination AND source; the result is not stored, the flags are set.",
      "A number that shows with 1s which bits will be tested.",
    ],
    hatalar: [
      [
        "Thinking that the destination is the difference after CMP",
        "CMP does a subtraction.",
        "CMP throws the result away; the operands do not change.",
      ],
      [
        "Thinking that TEST tests for equality",
        "Its name suggests a general check.",
        "TEST looks for a 1 bit in common; CMP is used for equality.",
      ],
      [
        "Looking at CF in a signed comparison",
        "The unsigned rule is remembered.",
        "CF is for the unsigned relation; the signed one comes from SF and OF.",
      ],
    ],
    gercek: [
      "A lift program compares the requested floor with the current floor using CMP; the result decides whether it goes up or down.",
    ],
    notlar: [
      "Start.",
      "AX = 5.",
      "5 − 5 = 0: ZF = 1 (equal). AX did not change.",
      "5 − 7: a borrow is needed, CF = 1 (5 is smaller). AX is still 5.",
      "5 AND 1 = 1: the result is not 0, ZF = 0 (the number is odd). TEST sets CF to 0.",
    ],
  },
};
