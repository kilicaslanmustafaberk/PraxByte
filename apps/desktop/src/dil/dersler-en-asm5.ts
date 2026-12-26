/**
 * 8086 eğitiminin atlama ve döngü derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_ASM5: Record<string, DersCevirisi> = {
  "asm8086.a08-atlamalar": {
    baslik: "JMP and conditional jumps",
    ozet: "Learn labels, JMP and how to choose the right conditional jump for signed and unsigned comparison.",
    neden:
      "A program does not always run from top to bottom: depending on the situation some lines are skipped. Jumps do this. Choosing the wrong jump leads to silent errors, such as taking negative numbers for large ones.",
    kullanim:
      "Going somewhere else when there is an error, catching a value that exceeds a limit, branching on the choice in a menu.",
    giris: [
      [
        "Labels and JMP",
        [
          "A label is a name given to a line: it is written with a colon, like son:, and produces no code. JMP son makes the program continue from the label son; it asks for no condition. The jump changes only IP (the place of the next instruction) and does not touch the flags.",
          "A conditional jump (Jcc) first looks at the flags: if the condition is true it jumps to the target, otherwise it moves on to the next line. Conditional jumps are short: the target must be between −128 and +127 bytes away.",
        ],
      ],
      [
        "Which jump?",
        [
          "The jump to use after CMP depends on whether the numbers are unsigned or signed. Above/below (A/B) is for unsigned, greater/less (G/L) for signed numbers. Equality is the same in both.",
        ],
        [
          ["After CMP", "Unsigned", "Signed", "Flags checked"],
          ["if equal", "JE (JZ)", "JE (JZ)", "ZF = 1"],
          ["if not equal", "JNE (JNZ)", "JNE (JNZ)", "ZF = 0"],
          [
            "if greater",
            "JA",
            "JG",
            "A: CF = 0 and ZF = 0; G: ZF = 0 and SF = OF",
          ],
          ["if greater or equal", "JAE", "JGE", "A: CF = 0; G: SF = OF"],
          ["if less", "JB", "JL", "B: CF = 1; L: SF ≠ OF"],
          [
            "if less or equal",
            "JBE",
            "JLE",
            "B: CF = 1 or ZF = 1; L: SF ≠ OF or ZF = 1",
          ],
        ],
      ],
      [
        "Try it yourself",
        [
          "AL = 0FFh. Evaluate the JA and JG conditions separately after CMP AL, 1. You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The difference is 0FEh. For the unsigned 255 > 1, CF = 0 and ZF = 0, so JA jumps. As a signed number −1 < 1, so JG does not jump: SF = 1 and OF = 0 are not equal.",
        ],
      ],
      [
        "Two names for one jump",
        [
          "Many jumps have two names: JE and JZ, JA and JNBE, JL and JNGE are the same instruction. Choose the one that reads better: JE after CMP, JZ after DEC.",
          "Apart from these, JC/JNC (CF), JS/JNS (SF), JO/JNO (OF) and JP/JNP (PF) look at a single flag.",
        ],
      ],
      [
        "How do you notice the wrong family of jumps?",
        [
          "JA and JG are tried after the same comparison. AL = 0FFh is 255 when read as unsigned and −1 when read as signed. The program writes the result of JA to BL and the result of JG to BH.",
          "MOV does not touch the flags, so CMP is written once and both jumps use its result. Choose the JG family for values that can be negative, such as a temperature or a balance, and the JA family for values such as counts and addresses.",
        ],
      ],
    ],
    terimler: [
      "The name given to a line; the target of a jump.",
      "Always goes to the target.",
      "Jumps or moves on to the next line, depending on the flags.",
      "Unsigned greater / less.",
      "Signed greater / less.",
    ],
    hatalar: [
      [
        "Using JA/JB for values that can be negative",
        '"Above" reads like greater.',
        "Use the JG/JL family for signed values.",
      ],
      [
        "Thinking that a jump clears the flags",
        "The jump is seen as a decision that uses them up.",
        "Jumps only read the flags.",
      ],
      [
        "Taking the label line for an instruction",
        "It stands on a line of its own.",
        "A label is only a name; it contains nothing to execute.",
      ],
    ],
    gercek: [
      "A thermostat compares the temperature with a threshold; with an unsigned jump −5 degrees looks like 65531 and the heating never comes on. The right jump is JL.",
    ],
    notlar: [
      "Start.",
      "AL = 0FEh: unsigned 254, signed −2.",
      "CMP: 254 − 1. CF = 0, ZF = 0; signed −2 − 1 = −3, SF = 1, OF = 0.",
      "JA: unsigned 254 > 1, it jumps. The line MOV BL, 0 was skipped (BL stayed 9).",
      "JG: signed −2 is not > 1 (SF ≠ OF), it does not jump.",
      "The next line was executed: CL = 0.",
    ],
  },
  "asm8086.a08-karar-kaliplari": {
    baslik: "Decision patterns",
    ozet: "Learn to build one-way and two-way decisions with comparisons and jumps.",
    neden:
      "A comparison and a jump are not a decision on their own; they must be put in the right order. The one-branch and two-branch patterns are the arrangements that come back in every program.",
    kullanim:
      "Limiting a value, taking an absolute value, choosing the larger of two values, handling an option in a menu.",
    giris: [
      [
        "A decision with one branch",
        [
          'The decision "if the condition is true, run the block": compare, and jump over the block on the OPPOSITE of the condition. Example: if AL is greater than 100, make it 100 → CMP AL, 100 / JBE tamam / MOV AL, 100 / tamam:.',
        ],
      ],
      [
        "A decision with two branches",
        [
          'The decision "if true A, otherwise B": compare, jump to one block depending on the condition; at the end of the first block jump over the second with JMP son. If the JMP is forgotten, the second block runs after the first one too.',
        ],
        [
          ["Line", "Its job"],
          ["CMP AX, 0", "Ask the question"],
          ["JL eksi", "If the condition is true, go to the second branch"],
          ["MOV BX, 1", "First branch (condition false)"],
          ["JMP son", "Skip the second branch"],
          ["eksi:", "Start of the second branch"],
          ["MOV BX, -1", "Second branch (condition true)"],
          ["son:", "End of the decision"],
        ],
      ],
      [
        "Try it yourself",
        [
          "When the signed value 8000h is compared with 1, is SF alone enough? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "−32768 − 1 overflows. The difference is 7FFFh, with SF = 0 and OF = 1. Thanks to SF ≠ OF, the JL condition correctly finds that the first number is smaller.",
        ],
      ],
      [
        "Optional: the counterpart in high-level languages",
        [
          "In many high-level languages a decision with one branch is written if (condition) { … } and one with two branches if (condition) { … } else { … }. Compilers turn these into the sequence you saw in this lesson: comparison, conditional jump and JMP. You do not need this for the rest of the lesson.",
        ],
      ],
      [
        "A decision with three branches",
        [
          "A shipping fee depends on the weight: 40 lira up to 5 kilos, 70 up to 20 kilos and 120 for anything heavier. The ranges are checked in order from small to large; the first branch that fits runs and then jumps to the end.",
          "If you checked 20 first, a 3-kilo parcel would match that condition as well and cost 70 lira. The JMP son at the end of each branch is needed too. Without it the program falls into the branch below and overwrites the fee.",
        ],
      ],
    ],
    terimler: [
      "A block runs if the condition is true.",
      "One of two blocks runs, depending on the condition.",
      "Jumping on the opposite of the condition in order to skip the block.",
    ],
    hatalar: [
      [
        "Jumping on the condition itself when skipping a block",
        "The condition in the sentence is turned directly into a jump.",
        "In the one-branch pattern you jump when the block must not run.",
      ],
      [
        "Forgetting the JMP at the end of the first branch",
        "The branches are thought of as separate boxes.",
        "Lines run one after another; you have to jump over the second branch.",
      ],
      [
        "The wrong family of jumps in a decision",
        "The difference between signed and unsigned is forgotten.",
        "Use the G/L family if the value can be negative, and A/B if it cannot.",
      ],
    ],
    gercek: [
      "A volume knob keeps its value between 0 and 100: two one-branch decisions apply the lower and the upper limit.",
    ],
    notlar: [
      "Start.",
      "AX = 7.",
      "BX = 4.",
      "AX is put in CX first: we assume that AX is the larger one.",
      "7 − 4: CF = 0 (AX is not smaller).",
      "JAE: AX ≥ BX, it jumps to son. MOV CX, BX was skipped; CX stayed 7.",
    ],
  },
  "asm8086.a09-loop": {
    baslik: "Counted loop with LOOP",
    ozet: "Learn how LOOP decreases and tests CX, how many times the body runs and the CX = 0 trap.",
    neden:
      "Repeating a job a certain number of times is a basic task of programs. LOOP joins decreasing the counter and testing it in one instruction.",
    kullanim:
      "Doing something n times, repeated addition, handling every item of an array (array access comes later).",
    giris: [
      [
        "LOOP label",
        [
          "LOOP first decreases CX by 1; if CX is not 0 it jumps to the label, and if it is 0 it moves on to the next line. The counter is always CX. Since LOOP is a control transfer instruction, it does not touch the flags.",
          "The pattern of a counted loop: put the number of rounds in CX, write a label at the start of the body and LOOP label at its end. The body runs as many times as the starting value of CX.",
        ],
        [
          ["Line", "Its job"],
          ["MOV CX, 3", "Number of rounds"],
          ["tekrar:", "Start of the body"],
          ["ADD AX, 2", "Body"],
          ["LOOP tekrar", "CX − 1; go back if it is not 0"],
        ],
      ],
      [
        "Careful: CX = 0",
        [
          "If you enter the loop while CX is 0, the body runs once, LOOP makes CX 0FFFFh and the loop runs 65,536 times. Changing CX in the body also spoils the number of rounds.",
        ],
      ],
      [
        "Try it yourself",
        [
          "CX = 3 and AX = 1. The body doubles AX, and LOOP is at the end. What are AX and CX after each round? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "First the body, then the counter. The first round gives (2, 2), the second (4, 1), the third (8, 0). The last LOOP does not go back. LOOP does not change the flags.",
        ],
      ],
      [
        "LOOP and DEC CX + JNZ",
        [
          "LOOP label gives the same flow as the pair DEC CX and JNZ label; the difference is that LOOP does not touch the flags. So at the end of the loop the flags are the ones left by the last arithmetic instruction in the body.",
          "LOOP is a short jump: if the body is too long (more than 127 bytes), the assembler gives an error. In that case DEC CX is used with a conditional jump and JMP.",
        ],
      ],
      [
        "Powers without multiplication",
        [
          "To find the fifth power of 2, it is enough to put 1 in AX and add it to itself five times. CX holds how many times are left, AX the result so far. Keeping these two jobs apart makes the loop readable.",
          "The body runs five times, and after the fifth round LOOP moves on. With CX = 16 the result would be 65,536, which does not fit in AX, and you would see 0.",
        ],
        [
          ["End of round", "AX", "CX"],
          ["1", "2", "4"],
          ["2", "4", "3"],
          ["3", "8", "2"],
          ["4", "16", "1"],
          ["5", "32", "0"],
        ],
      ],
    ],
    terimler: [
      "Running a group of lines again and again.",
      "The lines repeated in the loop.",
      "One run of the body.",
      "The register that holds the number of rounds left (CX for LOOP).",
    ],
    hatalar: [
      [
        "Thinking that the body runs CX + 1 times",
        "It is assumed that the test comes first.",
        "The order is decrease, test, jump: the body runs exactly CX times.",
      ],
      [
        "Using CX for something else in the body",
        "CX is a general register too.",
        "In a LOOP loop use CX only as the counter; choose another register if you need one.",
      ],
      [
        "Entering the loop with CX = 0",
        '"0 rounds" is expected.',
        "Test it with JCXZ before the loop (next lesson).",
      ],
    ],
    gercek: [
      "A printer driver sends every line of the page with a loop; the number of lines goes into the counter.",
    ],
    notlar: [
      "Start.",
      "CX = 3: the body will run 3 times.",
      "AX = 0.",
      "Round 1: AX = 2.",
      "LOOP: CX = 2, not zero, back to the start.",
      "Round 2: AX = 4.",
      "LOOP: CX = 1, back to the start.",
      "Round 3: AX = 6.",
      "LOOP: CX = 0, no jump; the loop is over.",
    ],
  },
  "asm8086.a09-jcxz-loopx": {
    baslik: "JCXZ, LOOPE and LOOPNE",
    ozet: "Learn to skip an empty loop with JCXZ and to stop before the counter ends with LOOPE/LOOPNE.",
    neden:
      "Real loops sometimes must not run at all (an empty list), and sometimes must stop before the counter runs out (the value was found). JCXZ and LOOPE/LOOPNE solve these two cases.",
    kullanim:
      "Skipping an empty list, searching for a value, counting how long two arrays stay equal.",
    giris: [
      [
        "JCXZ label",
        [
          "JCXZ (jump if CX zero) jumps if CX is 0. It does not look at the flags and does not change CX. Putting JCXZ son right before the loop prevents the accident of 65,536 rounds when CX = 0.",
        ],
      ],
      [
        "LOOPE and LOOPNE",
        [
          'LOOPE (the same as LOOPZ) decreases CX; it jumps if CX is not 0 AND ZF = 1: "continue while equal". LOOPNE (LOOPNZ) jumps if CX is not 0 AND ZF = 0: "continue while not equal", that is, stop when found. When the loop ends, ZF tells you why it stopped.',
        ],
        [
          ["Instruction", "Condition for the jump (after CX is decreased)"],
          ["LOOP", "CX ≠ 0"],
          ["LOOPE / LOOPZ", "CX ≠ 0 and ZF = 1"],
          ["LOOPNE / LOOPNZ", "CX ≠ 0 and ZF = 0"],
          ["JCXZ", "CX = 0 (no decrease)"],
        ],
      ],
      [
        "Try it yourself",
        [
          "CX = 4. The value was found in the second comparison. If there is a LOOPNE after each CMP, what is CX at the exit? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "At the first inequality ZF = 0, CX becomes 3 and the loop goes back. In the second comparison ZF = 1. LOOPNE first brings CX down to 2 and then stops because of the equality. JCXZ tests the counter without decreasing it.",
        ],
      ],
      [
        "Why did it stop?",
        [
          "If ZF = 1 after a LOOPNE loop, the value was found; if ZF = 0, the counter ran out. LOOP instructions do not touch the flags, so ZF is left by the last comparison in the body.",
          "These instructions are used most often with string instructions (later, in the module on string instructions) and with arrays in memory.",
        ],
      ],
      [
        "JCXZ against an empty list",
        [
          "LOOP decreases CX first and then checks whether it is 0. If CX is 0 at the start, it becomes FFFFh and the body runs 65,536 times. If the number of items comes from outside, writing JCXZ before the loop prevents this error.",
          "In the program the list is taken to be empty. JCXZ jumps straight to the end and the total stays 0. If you change the CX = 0 line to 3 and trace it, you will see the body run three times.",
        ],
      ],
    ],
    terimler: [
      "Skipping the loop when the counter is 0.",
      "The counter and a flag condition are tested together.",
    ],
    hatalar: [
      [
        "Writing JZ instead of JCXZ",
        'Both read like "jump if zero".',
        "JZ looks at ZF, JCXZ directly at CX.",
      ],
      [
        "Using LOOPE in a search loop",
        '"Stop when equal" is confused with "continue while equal".',
        "Use LOOPNE to stop when the value is found.",
      ],
      [
        "Deciding from CX after the loop whether the value was found",
        "If it is found in the last round, CX can be 0 as well.",
        "Look at ZF: if the value was found, CMP made it 1. LOOP instructions do not change the flags.",
      ],
    ],
    gercek: [
      "A keyboard driver handles the keys in a buffer; if the buffer is empty (counter 0), the loop is never entered.",
    ],
    notlar: [
      "Start.",
      "At most 5 rounds.",
      "AX = 0.",
      "Round 1: AX = 1.",
      "1 ≠ 2: ZF = 0.",
      "LOOPNE: CX = 4, ZF = 0, back to the start.",
      "Round 2: AX = 2.",
      "2 = 2: ZF = 1.",
      "LOOPNE: CX = 3 but ZF = 1, no jump. The value was found; the loop stopped before the counter ran out.",
    ],
  },
  "asm8086.a09-dongu-kaliplari": {
    baslik: "Loop patterns",
    ozet: "Learn loops tested at the start and at the end, counted loops without LOOP and endless loop mistakes.",
    neden:
      'Not every loop has a counter: loops such as "until the limit is passed" or "until a valid key arrives" are built with comparisons and jumps. The right pattern handles cases such as the loop never running, or running at least once.',
    kullanim:
      "Working until a value passes a limit, waiting for valid input from the user, counting with another register while CX is busy.",
    giris: [
      [
        "A loop tested at the start",
        [
          "The condition is tested first; if it is false, the loop is left. At the end of the body JMP goes back to the test. If the condition is false from the beginning, the body never runs.",
        ],
        [
          ["Line", "Its job"],
          ["bas:", "Start of the loop"],
          ["CMP AX, 30", "Ask the condition"],
          ["JAE son", "Leave if the condition is false (AX ≥ 30)"],
          ["ADD AX, AX", "Body"],
          ["JMP bas", "Back to the test"],
          ["son:", "End of the loop"],
        ],
      ],
      [
        "Loops tested at the end and counted loops",
        [
          "In a loop tested at the end the body runs first and then the condition is tested; if it is true, the program jumps back. The body runs at least once.",
          "A counted loop is built with LOOP or with another register (DEC counter + JNZ). If the body does not change the value that the condition depends on, the loop never ends.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AX = 30, and the limit is 30 too. In a loop that runs while AX is below the limit, what changes if the test is at the start or at the end? You will find the solution in the Details section.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "At the start, CMP and the unsigned JAE see the equality, and you do not enter the body. If you test at the end, the body has already run once. If zero repetitions are possible, check the condition first.",
        ],
      ],
      [
        "Optional: the counterpart in high-level languages",
        [
          "In many high-level languages the loop tested at the start is written while, the one tested at the end do … while and the counted loop for. Compilers turn these into the sequences of comparisons and jumps in this lesson. You do not need this for the rest of the lesson.",
        ],
      ],
      [
        "Leaving when the goal is reached",
        [
          "If you do not know how many rounds there will be, you write the exit condition yourself. Every day 7 lira go into a money box. How many days does it take to reach 50 lira? The condition is checked at the end of the round, so the body runs at least once.",
          "After seven days there are 49 lira, which is not enough. On the eighth day there are 56 lira and JB no longer jumps. Even if the goal were 0 from the start, the program would say 1 day. If that can happen, move the condition to the start of the loop.",
        ],
      ],
    ],
    terimler: [
      "The condition is tested before the body.",
      "The condition is tested after the body; at least one round.",
      "A loop whose exit condition is never met.",
    ],
    hatalar: [
      [
        "Writing the exit jump with the same condition as the loop",
        '"While AX < 30" is turned directly into JB.',
        "In a loop tested at the start you leave on the opposite of the condition (JAE).",
      ],
      [
        "Not changing the value in the condition inside the body",
        "The body concentrates on another job.",
        "Every round must bring the condition a little closer to its end.",
      ],
      [
        "Writing a job that must run at least once with a loop tested at the start",
        "The patterns are confused.",
        "If at least one round is needed, put the test at the end.",
      ],
    ],
    gercek: [
      'A game runs until the player says "quit": at least one frame is drawn in every round, so it is a loop tested at the end.',
    ],
    notlar: [
      "Start.",
      "AX = 10.",
      "10 − 30: there is a borrow, CF = 1 (AX is smaller).",
      "JAE: CF = 1, it does not leave.",
      "Body: AX = 20.",
      "JMP: back to the test.",
      "20 − 30: CF = 1.",
      "JAE: it does not leave.",
      "Body: AX = 40.",
      "JMP: back to the test.",
      "40 − 30: CF = 0 (AX ≥ 30).",
      "JAE: it leaves. The loop is over.",
    ],
  },
};
