/**
 * Örnek derslerin İngilizce anlatımı (0.9.4 denemesi). Yalnız dil denemesinde yüklenir. Alıştırmalar,
 * koddaki adlar ve kaynaklar çevrilmemiştir. İngilizce metinleri bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";
import { DERSLER_EN_ASM } from "./dersler-en-asm.ts";
import { DERSLER_EN_ASM2 } from "./dersler-en-asm2.ts";
import { DERSLER_EN_ASM3 } from "./dersler-en-asm3.ts";
import { DERSLER_EN_ASM4 } from "./dersler-en-asm4.ts";
import { DERSLER_EN_ASM5 } from "./dersler-en-asm5.ts";
import { DERSLER_EN_ASM6 } from "./dersler-en-asm6.ts";
import { DERSLER_EN_ASM7 } from "./dersler-en-asm7.ts";
import { DERSLER_EN_ASM8 } from "./dersler-en-asm8.ts";
import { DERSLER_EN_ASM9 } from "./dersler-en-asm9.ts";
import { DERSLER_EN_ASM10 } from "./dersler-en-asm10.ts";
import { DERSLER_EN_ASM11 } from "./dersler-en-asm11.ts";
import { DERSLER_EN_CPP } from "./dersler-en-cpp.ts";
import { DERSLER_EN_CPP2 } from "./dersler-en-cpp2.ts";
import { DERSLER_EN_CPP3 } from "./dersler-en-cpp3.ts";
import { DERSLER_EN_CPP4 } from "./dersler-en-cpp4.ts";
import { DERSLER_EN_CPP5 } from "./dersler-en-cpp5.ts";
import { DERSLER_EN_CPP6 } from "./dersler-en-cpp6.ts";
import { DERSLER_EN_CPP7 } from "./dersler-en-cpp7.ts";
import { DERSLER_EN_CPP8 } from "./dersler-en-cpp8.ts";
import { DERSLER_EN_CPP9 } from "./dersler-en-cpp9.ts";
import { DERSLER_EN_CPP10 } from "./dersler-en-cpp10.ts";
import { DERSLER_EN_CPP11 } from "./dersler-en-cpp11.ts";
import { DERSLER_EN_CPP12 } from "./dersler-en-cpp12.ts";
import { DERSLER_EN_CPP13 } from "./dersler-en-cpp13.ts";
import { DERSLER_EN_CPP14 } from "./dersler-en-cpp14.ts";
import { DERSLER_EN_CPP15 } from "./dersler-en-cpp15.ts";
import { DERSLER_EN_CPP16 } from "./dersler-en-cpp16.ts";
import { DERSLER_EN_CPP17 } from "./dersler-en-cpp17.ts";
import { DERSLER_EN_JS } from "./dersler-en-js.ts";
import { DERSLER_EN_JS2 } from "./dersler-en-js2.ts";
import { DERSLER_EN_JS3 } from "./dersler-en-js3.ts";
import { DERSLER_EN_JS4 } from "./dersler-en-js4.ts";
import { DERSLER_EN_JS5 } from "./dersler-en-js5.ts";
import { DERSLER_EN_JS6 } from "./dersler-en-js6.ts";
import { DERSLER_EN_JS7 } from "./dersler-en-js7.ts";
import { DERSLER_EN_JS8 } from "./dersler-en-js8.ts";
import { DERSLER_EN_KARMA1 } from "./dersler-en-karma1.ts";
import { DERSLER_EN_SQL2 } from "./dersler-en-sql2.ts";
import { DERSLER_EN_SQL3 } from "./dersler-en-sql3.ts";
import { DERSLER_EN_SQL4 } from "./dersler-en-sql4.ts";
import { DERSLER_EN_SQL5 } from "./dersler-en-sql5.ts";
import { DERSLER_EN_SQL6 } from "./dersler-en-sql6.ts";
import { DERSLER_EN_SQL7 } from "./dersler-en-sql7.ts";
import { DERSLER_EN_SQL8 } from "./dersler-en-sql8.ts";
import { DERSLER_EN_SQL9 } from "./dersler-en-sql9.ts";
import { DERSLER_EN_SQL10 } from "./dersler-en-sql10.ts";
import { DERSLER_EN_WEB } from "./dersler-en-web.ts";
import { DERSLER_EN_WEB2 } from "./dersler-en-web2.ts";
import { DERSLER_EN_WEB3 } from "./dersler-en-web3.ts";

export const DERSLER_EN: Record<string, DersCevirisi> = {
  ...DERSLER_EN_ASM,
  ...DERSLER_EN_CPP,
  ...DERSLER_EN_CPP2,
  ...DERSLER_EN_JS,
  ...DERSLER_EN_WEB,
  ...DERSLER_EN_CPP17,
  ...DERSLER_EN_CPP16,
  ...DERSLER_EN_CPP15,
  ...DERSLER_EN_CPP14,
  ...DERSLER_EN_CPP13,
  ...DERSLER_EN_CPP12,
  ...DERSLER_EN_CPP11,
  ...DERSLER_EN_CPP10,
  ...DERSLER_EN_ASM11,
  ...DERSLER_EN_ASM10,
  ...DERSLER_EN_ASM9,
  ...DERSLER_EN_ASM8,
  ...DERSLER_EN_ASM7,
  ...DERSLER_EN_SQL10,
  ...DERSLER_EN_SQL9,
  ...DERSLER_EN_SQL8,
  ...DERSLER_EN_JS8,
  ...DERSLER_EN_JS7,
  ...DERSLER_EN_JS6,
  ...DERSLER_EN_SQL7,
  ...DERSLER_EN_KARMA1,
  ...DERSLER_EN_ASM6,
  ...DERSLER_EN_CPP9,
  ...DERSLER_EN_JS5,
  ...DERSLER_EN_SQL6,
  ...DERSLER_EN_CPP8,
  ...DERSLER_EN_ASM5,
  ...DERSLER_EN_CPP7,
  ...DERSLER_EN_ASM4,
  ...DERSLER_EN_SQL5,
  ...DERSLER_EN_SQL4,
  ...DERSLER_EN_ASM3,
  ...DERSLER_EN_CPP6,
  ...DERSLER_EN_CPP5,
  ...DERSLER_EN_SQL3,
  ...DERSLER_EN_JS4,
  ...DERSLER_EN_WEB3,
  ...DERSLER_EN_JS3,
  ...DERSLER_EN_CPP4,
  ...DERSLER_EN_JS2,
  ...DERSLER_EN_WEB2,
  ...DERSLER_EN_SQL2,
  ...DERSLER_EN_ASM2,
  ...DERSLER_EN_CPP3,
  "cpp.c00-program-ve-algoritma": {
    baslik: "Programs and algorithms",
    ozet: "What a program and an algorithm are, and how to write steps a computer can follow.",
    neden:
      "A computer does not know what to do on its own. It only follows clear, ordered, exact instructions. Breaking a problem into such steps is the core skill of programming, whichever language you learn.",
    kullanim:
      "Every feature of an application, such as adding up a shopping cart or checking a password, is first thought out as an algorithm and then written in a language such as C++.",
    giris: [
      [
        "What is a program?",
        [
          "A program is a list of instructions that tells the computer what to do, step by step. The computer follows them very quickly, but it cannot interpret them.",
          '"Wait a little" or "pick a suitable number" is enough for a person but not for a computer: how long, and which number is suitable? This is why every step in a program must be clear and exact.',
        ],
      ],
      [
        "What is an algorithm?",
        [
          "An algorithm is a method for solving a problem, made of a finite number of exact steps. A program is an algorithm written in a programming language.",
          "Algorithms are not only for computers. The tea recipe below is one too: the steps are known, their order matters, and there is a result at the end.",
        ],
        undefined,
        [
          "1. Put 500 mL of water in the teapot.",
          "2. Heat the water until it boils.",
          "3. Add 2 teaspoons of tea.",
          "4. Let it brew for 10 minutes.",
          "5. Pour the tea into a glass.",
        ],
      ],
      [
        "Input, process, output",
        [
          "Most algorithms have three parts. Input is the data that comes from outside. Process is the calculation or decision made with that data. Output is the result produced at the end.",
          "Writing down these three parts before you start shows early on what is missing.",
        ],
        [
          ["Problem", "Input", "Process", "Output"],
          [
            "Average of two numbers",
            "Two numbers",
            "Add, divide by 2",
            "Average",
          ],
          [
            "Store receipt",
            "Prices and quantities",
            "Price × quantity, add everything",
            "Total amount",
          ],
          [
            "Temperature conversion",
            "Celsius value",
            "Multiply by 1.8, add 32",
            "Fahrenheit value",
          ],
        ],
      ],
      [
        "Pseudocode",
        [
          'Pseudocode describes an algorithm exactly, without following the writing rules of any language. In these lessons OKU (read) takes a value from the keyboard, YAZ (write) prints to the screen, and the ← arrow means "the name on the left takes the value on the right". * means multiply and / means divide.',
          "The pseudocode below finds the average of two numbers. Later you will write the same algorithm in C++; each line will become one or a few C++ lines.",
        ],
      ],
      [
        "Tracing an algorithm by hand",
        [
          "The easiest way to see whether an algorithm is correct is to apply every step to a sample input and write the values in a table. This is called tracing.",
          "With a = 8 and b = 5 the average algorithm runs as follows. A dash means the name has no value yet.",
        ],
        [
          ["Step", "a", "b", "toplam", "ortalama", "Screen"],
          ["OKU a", "8", "–", "–", "–", ""],
          ["OKU b", "8", "5", "–", "–", ""],
          ["toplam ← a + b", "8", "5", "13", "–", ""],
          ["ortalama ← toplam / 2", "8", "5", "13", "6.5", ""],
          ["YAZ ortalama", "8", "5", "13", "6.5", "6.5"],
        ],
      ],
    ],
    ayrinti: [
      [
        "What makes a good algorithm",
        [
          'Finite: it ends at some point. "Add 2 until the number is 10" never reaches 10 if it starts from 1, so it never ends.',
          'Exact: every step has one meaning. "Add some water" is not exact; "add 200 mL of water" is.',
          "Input and output: it is known what data the algorithm starts with and what it produces.",
          'Effective: every step can really be done. "Print the largest prime number" cannot, because there is no largest prime.',
        ],
      ],
      [
        "Same problem, different algorithms",
        [
          "To add the numbers from 1 to n you can add them one by one, which takes n steps. You can also get the same result in one step with n × (n + 1) / 2.",
          "Both are correct, but for n = 1,000,000 one makes a million additions and the other a few operations. Comparing how much work algorithms do is called complexity analysis; it has its own lesson at the advanced level.",
        ],
      ],
      [
        "Three basic structures: sequence, decision, repetition",
        [
          'Sequence: steps run in the order they are written. Decision: a different step is chosen depending on a condition (EĞER ... İSE means "if ... then"). Repetition: a group of steps repeats while a condition holds.',
          "Every algorithm can be written by combining these three. The C++ lessons follow the same order: sequential programs, then decisions (if), then loops (while, for).",
        ],
      ],
      [
        "Swapping: why order matters",
        [
          'To swap two variables, writing "a ← b, b ← a" is not enough: the first step destroys the old value of a, and both end up with the value of b.',
          "The correct algorithm keeps the old value under a temporary name: g ← a, a ← b, b ← g. This small example shows how the order of steps changes the result.",
        ],
      ],
    ],
    terimler: [
      "A list of instructions that tells the computer what to do, step by step.",
      "A method that solves a problem with a finite number of exact steps.",
      "Data the algorithm takes from outside.",
      "The result the algorithm produces at the end.",
      "An exact way to write an algorithm without following the rules of a particular language.",
      "Applying an algorithm step by step to a sample input and writing the values in a table.",
    ],
    hatalar: [
      [
        "Writing an unclear step",
        'A step such as "add the numbers" does not say which numbers. A person guesses; a computer cannot.',
        "In every step, state which data is used and where the result goes: toplam ← a + b.",
      ],
      [
        "Mixing up the order of steps",
        "Computing the average before the sum uses a value that does not exist yet.",
        "Trace by hand and check that every value was produced by an earlier step.",
      ],
      [
        "A repetition that never ends",
        "If the stopping condition is never met, the algorithm is not finite.",
        "Trace an example and check that every round gets closer to the stopping condition.",
      ],
      [
        "Forgetting the temporary value in a swap",
        "After a ← b the old value of a is lost.",
        "Save the old value first: g ← a, a ← b, b ← g.",
      ],
    ],
    gercek: [
      "A navigation app follows an algorithm to find the shortest route between two points. The input is the map and the locations; the output is the route.",
      "A cash machine follows a fixed order of steps: verify the card, check the PIN, check the balance, give the money, update the account. In another order, it could hand out money without enough balance.",
      "Software teams often discuss an algorithm with pseudocode or a flowchart before building a feature; finding a mistake before writing code is cheaper.",
    ],
  },
  "cpp.c02-degiskenler": {
    baslik: "Variables",
    ozet: "How to give a value a name, store it and change it.",
    neden:
      "A program must keep the values it computes or receives somewhere. Variables give those values names, so you can use them again and change them.",
    kullanim:
      "The score in a game, the number of items in a cart, the age on a form: every value a program must remember sits in a variable.",
    giris: [
      [
        "What is a variable?",
        [
          "A variable is a named area in memory that holds a value. Every variable has a type, a name and a current value.",
          "You can think of it as a labelled box, but the box holds only one value at a time. When a new value goes in, the old one is gone.",
        ],
      ],
      [
        "Definition and initialization",
        [
          "The line int yas = 17; defines a variable named yas of type int and gives it the first value 17. Giving a value at the moment of definition is called initialization.",
          "C++ has several forms: int a = 5;, int b{5}; and int c(5); All three give the same result here. The form with braces is safer because it rejects conversions that would lose part of the value; the lesson on type conversions explains this. If you write int sayac{}; it starts at 0.",
        ],
      ],
      [
        "Assignment",
        [
          "Giving a new value to a variable that already exists is called assignment: yas = 18; The type is not written again; if it is, you define a new variable.",
          'The = sign is not equality in mathematics. It means "compute the expression on the right and store the result in the variable on the left". This is why x = x + 1; is valid: 1 is added to the current value of x and the result goes back into x.',
        ],
      ],
      [
        "Naming rules",
        [
          "A name starts with a letter or an underscore (_) and continues with letters, digits and underscores. Spaces and operator characters such as -, + and % are not allowed. Keywords such as int and return cannot be names. Upper and lower case differ: puan and Puan are two variables.",
          "Choose meaningful names: ogrenciSayisi (number of students) says more than x. Some compilers accept letters outside ASCII, but plain ASCII letters are safer for portability.",
        ],
      ],
      [
        "Uninitialized variables",
        [
          "The line int puan; defines a variable but gives it no value. The value of such a local variable is indeterminate: whatever was left in memory. In C++20 reading it is undefined behavior. The program may print a different number each time or behave unexpectedly.",
          "The rule is simple: initialize every variable when you define it. The C++ Core Guidelines recommend this in rule ES.20. The code below compiles, but the value it reads cannot be trusted; MSVC warns about it with /W4.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A variable takes up memory",
        [
          "Every variable takes as many bytes as its type needs; with common compilers on Windows an int is 4 bytes. The place of a variable in memory is called its address. Addresses and pointers come at the intermediate level.",
        ],
      ],
      [
        "Defining the same name twice in a block",
        [
          "Two variables in the same block cannot share a name; the compiler reports a redefinition error. To change the value, assign without writing the type.",
        ],
      ],
      [
        "One variable is not tied to another",
        [
          "The line int b = a + 2; uses the value a has at that moment and copies the result into b. If a changes later, b does not follow. Variables store values, not formulas.",
        ],
      ],
    ],
    terimler: [
      "A named, typed area in memory that holds a value.",
      "Creating a variable with its type and name.",
      "Giving a variable its first value when it is defined.",
      "Writing a new value into an existing variable with =.",
      "A word reserved by the language that cannot be used as a name (int, return).",
      "The value of an uninitialized local variable; reading it is undefined behavior.",
    ],
    hatalar: [
      [
        "Using a variable without initializing it",
        "The value of an uninitialized local variable is indeterminate; reading it is undefined behavior.",
        "Give a starting value in the definition: int toplam = 0; or int toplam{};",
      ],
      [
        "Confusing = with equality",
        "= is assignment; it stores the right side in the left side. a = b and b = a are not the same.",
        'Read an assignment as "the left side takes the value of the right side".',
      ],
      [
        "Writing the type again in an assignment",
        "int x = 5; is a redefinition error if x already exists in the same block.",
        "Assign to an existing variable with x = 5; only.",
      ],
      [
        "Thinking one variable follows another",
        "b = a + 2; copies the current value; b does not change when a changes later.",
        "If you need the new value, do the calculation again after a changes.",
      ],
    ],
    gercek: [
      "In a checkout program the number of items, the subtotal and the discount sit in separate variables, which are updated each time an item is scanned.",
      'Some security holes come from uninitialized variables: old data left in memory can be sent out by mistake. This is why compiler warnings and the rule "initialize every variable" are taken seriously.',
    ],
    notlar: [
      "main has started; no variable is defined yet.",
      "a is defined and initialized with 5.",
      "a + 2 is computed (5 + 2 = 7) and stored in b.",
      "10 is assigned to a. b does not change: its value was copied when it was computed.",
      "b * 2 = 7 * 2 = 14 is computed and stored back in b; the old value (7) is gone.",
      "Both values are printed with a space between them.",
      "The program has ended.",
    ],
  },
  "cpp.c17-algoritmalar": {
    baslik: "Standard algorithms",
    ozet: "Sorting, searching, counting and adding with ready-made functions.",
    neden:
      "Almost every program needs to sort, search, count or add. Writing these by hand with loops takes time and invites mistakes. The standard algorithms in <algorithm> and <numeric> are tested, fast, and named after what they do.",
    kullanim:
      "They are used to sort and total sales reports, to search a student list, and to find the largest and smallest sensor values.",
    giris: [
      [
        "<algorithm>",
        [
          "Algorithms take an iterator range: std::sort(v.begin(), v.end()) sorts the whole vector from small to large. std::find(b, e, x) looks for x and returns an iterator to its position, or e if it is not found. std::count(b, e, x) counts how many times x occurs. std::min_element and std::max_element return iterators to the smallest and largest elements.",
        ],
      ],
      [
        "std::accumulate",
        [
          "std::accumulate(b, e, baslangic) from <numeric> adds the elements to a starting value. The type of the result is the type of the starting value: 0 adds as int, 0.0 adds as double.",
          "The step-by-step trace sorts the sales, looks for 50 and adds everything up.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Range limits",
        [
          "Algorithms work only on the range they are given. std::sort(v.begin(), v.begin() + 3) sorts only the first three elements. The end of the range is never included (it is half-open).",
        ],
      ],
      [
        "A value that is not found",
        [
          "If find does not find the value it returns end. Compare the result with end before you use it.",
        ],
      ],
      [
        "Sort, then drop the repeats",
        [
          "std::unique only notices equal values that stand next to each other. That is why the vector is sorted first: equal values then come one after another.",
          "unique does not shorten the vector. It gathers the distinct values at the front and returns the position of the new end. Removing the leftovers from there to the real end is the job of erase. The two lines are used together.",
        ],
      ],
      [
        "Counting and finding the largest",
        [
          "std::count tells you how many times a value occurs. std::max_element returns not the largest value but its position; put * in front to read the value.",
          "The position is useful: subtracting the start tells you which day it was. If the list is empty, max_element returns end() and must not be read with *.",
        ],
      ],
    ],
    terimler: [
      "A ready-made function that works on an iterator range (sort, find, count).",
      "The algorithm that adds the values in a range to a starting value.",
      "A function or object that decides the sort order.",
    ],
    hatalar: [
      [
        "Using the result of find without comparing it with end",
        "If the value was not found, *it is undefined behavior.",
        "Check with if (it != v.end()).",
      ],
      [
        "Passing 0 to accumulate when adding doubles",
        "The starting value is an int, so the fraction is dropped at every step.",
        "Pass 0.0.",
      ],
      [
        "Thinking the end of the range is included",
        "sort(b, b + 3) sorts three elements, not four.",
        "Remember the half-open range: [b, e).",
      ],
    ],
    gercek: [
      "Online stores sort products by price with std::sort and find the best-rated one with std::max_element.",
      "Accounting reports add up monthly amounts with std::accumulate.",
    ],
    notlar: [
      "Sales figures in no particular order.",
      "sort put the whole range in ascending order: 10 20 30 50.",
      "find located 50; subtracting begin from the iterator gives the index: 3.",
      "Starting from 0, everything was added.",
      "None of the three jobs needed a loop.",
    ],
  },
  "asm8086.a11-xchg": {
    baslik: "XCHG: swapping two values",
    ozet: "How to exchange two values with one instruction, without losing either.",
    neden:
      "Sorting and similar tasks constantly need two values to change places. With MOV a value can be lost; XCHG does it safely in one instruction.",
    kullanim:
      "Swapping two items while sorting, reversing byte order, exchanging two variables.",
    giris: [
      [
        "XCHG destination, source",
        [
          "XCHG (exchange) swaps the values of its two operands; both change. The operands can be register and register, or register and memory, and must be the same size. An immediate, a segment register, or two memory operands are not allowed. The flags do not change.",
        ],
      ],
      [
        "Swapping with three MOVs",
        [
          "Without XCHG a swap needs a temporary register: MOV DX, AX / MOV AX, BX / MOV BX, DX. Starting with MOV AX, BX would lose AX.",
        ],
      ],
      [
        "Try it yourself",
        [
          "AX = 1234h. What is the result if XCHG AL, AH runs twice? You can find the solution under Details.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "The first swap makes the low byte 12h and the high byte 34h, so AX = 3412h. The second swap brings back the first value. XCHG does not change the arithmetic flags.",
        ],
      ],
      [
        "LOCK with XCHG",
        [
          "On systems with several processors, XCHG with the LOCK prefix is used to lock a shared resource (advanced level, A19).",
        ],
      ],
      [
        "Swapping two numbers in memory",
        [
          "XCHG cannot take two memory operands; a register goes in between. The first number is read into AL, AL is exchanged with the second number, and the old second number left in AL is written to the first place.",
          "Three instructions are enough and no second temporary register is needed. Sorting programs swap two neighbouring elements with this pattern.",
        ],
      ],
    ],
    terimler: [
      "Two values changing places.",
      "A register used to keep a value for a short time.",
    ],
    hatalar: [
      [
        "Trying to swap with two MOVs",
        "Each MOV is thought of as one direction of the swap.",
        "Use a temporary register or XCHG.",
      ],
      [
        "Writing XCHG AX, 5",
        "It is assumed to work like MOV.",
        "Both operands must be writable.",
      ],
      [
        "Swapping two memory cells with one XCHG: XCHG [a], [b]",
        "A swap is between two places.",
        "On the 8086 an instruction can have at most one memory operand. Load one value into a register, use XCHG with the other cell, then write the register to the first cell.",
      ],
    ],
    gercek: [
      "At each step, bubble sort uses XCHG to swap two neighbours that are out of order.",
    ],
    notlar: [
      "Start.",
      "AX = 1234h.",
      "BX = 0ABCDh.",
      "Swap: AX = 0ABCDh, BX = 1234h.",
      "AL and AH swapped: AX = 0CDABh.",
    ],
  },
  "asm8086.a11-lea": {
    baslik: "LEA: computing an address",
    ozet: "The difference between the value of a variable and its address.",
    neden:
      "The value of a variable and its address are different things. LEA loads the address into a register, so BX, SI or DI can point to a table or an array.",
    kullanim:
      "Loading the start of a table or array into a register; computing an address without changing the flags.",
    giris: [
      [
        "LEA destination, [address]",
        [
          "LEA (load effective address) computes the effective address inside the square brackets and writes it to the destination register. It does not read memory and does not change the flags. The destination must be a 16-bit general register and the source a memory operand.",
          "MOV BX, [tablo] loads the value in the table; LEA BX, [tablo] loads the address of the table. For a simple label, LEA BX, [tablo] and MOV BX, tablo give the same result. LEA shows its real use in addresses with registers, such as [BX+SI+4].",
        ],
      ],
      [
        "Try it yourself",
        [
          "BX = 0200h, SI = 2. The word at address 0202h is 9876h. What is the difference between LEA and MOV? You can find the solution under Details.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "LEA AX, [BX+SI] computes the sum, so AX = 0202h. MOV AX, [BX+SI] reads memory at the same offset, so AX = 9876h. Neither changes the flags.",
        ],
      ],
      [
        "XCHG, XLAT, LDS and LES",
        [
          "The other address and transfer instructions have their own lessons: XCHG (swap), XLAT (table lookup, after array access) and LDS/LES (far pointers).",
        ],
      ],
      [
        "Giving a loop the address of a table",
        [
          "A loop that visits elements needs a starting address. LEA SI, [tablo+1] skips the first element and starts at the second. With MOV instead of LEA, SI would receive the number stored at that address, not the address.",
          "The address is worked out once and then moved forward with INC. The program finds 20 + 30 + 40; the skipped 10 is not in the result.",
        ],
      ],
    ],
    terimler: ["Writing the result of an address calculation to a register."],
    hatalar: [
      [
        "Thinking LEA reads memory",
        "Square brackets suggest a read.",
        "LEA only computes.",
      ],
      [
        "Trying to load a segment register with LEA",
        "The address is assumed to involve the segment.",
        "The destination is a 16-bit general register.",
      ],
      [
        "Thinking LEA can do any addition: LEA AX, [CX+DX]",
        "LEA only calculates, so every register looks suitable.",
        "The part in brackets must still be a valid 8086 address: BX or BP, SI or DI, and a constant. Use ADD for CX and DX.",
      ],
    ],
    gercek: [
      "A font renderer computes the address of a character's shape data with a line such as LEA SI, [yazitipi+BX] and starts reading there.",
    ],
    notlar: [
      "Start.",
      "BX = 0200h (address).",
      "AX = 1234h (value).",
      "SI = 2.",
      "DI = 0200h + 2 + 1 = 0203h; memory was not read.",
    ],
  },
  "asm8086.a02-isaretci-indis": {
    baslik: "Pointer and index registers",
    ozet: "What SP, BP, SI and DI are for.",
    neden:
      "To work with arrays in memory and with the stack, you need to know the registers that hold addresses. The wrong register can corrupt the stack or send string instructions to the wrong place.",
    kullanim:
      "SP and BP are used in procedure calls and for local variables; SI and DI in text and array operations.",
    giris: [
      [
        "The pointer and index group",
        [
          "The second four general registers are SP, BP, SI and DI. They usually hold the address (offset) of a place in memory. They are always used as 16 bits; they have no halves like AH and AL.",
          "The stack is an area of memory where items are placed on top of each other and the last one placed is the first one taken. On the 8086 the stack grows toward lower addresses: pushing a word decreases SP by 2.",
        ],
        [
          ["Register", "Full name", "Usual job"],
          ["SP", "Stack Pointer", "Top of the stack"],
          ["BP", "Base Pointer", "Fixed reference point in the stack"],
          ["SI", "Source Index", "Source in string operations"],
          ["DI", "Destination Index", "Destination in string operations"],
        ],
      ],
      [
        "Try it yourself",
        [
          "The first byte of an array is at offset 0100h. Which position does SI select if it moves two bytes forward? You can find the solution under Details.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Check the solution",
        [
          "An offset is a distance from the start of the segment. 0100h + 2 = 0102h. SI is now at the third item of a byte array, or the second item of a word array.",
        ],
      ],
      [
        "They also take part in calculations",
        [
          "SI, DI and BP can be used in most additions, subtractions and logic operations. SP can too, but it is the top of the stack, so change it with care. String instructions use SI, DI and CX automatically; stack instructions use SP (Table 2-1).",
        ],
      ],
    ],
    terimler: [
      "A memory area where the last item placed is the first one taken.",
      "The offset of the top of the stack.",
      "A fixed reference point in the stack.",
      "The offset to read from in string operations.",
      "The offset to write to in string operations.",
      "The distance in bytes from the start of a segment.",
    ],
    hatalar: [
      [
        "Writing 8-bit names such as SIL or SPL",
        "Today's 64-bit processors have these names.",
        "On the 8086 only the data registers have 8-bit halves.",
      ],
      [
        "Thinking SP increases when something is pushed",
        '"Placing on top" sounds like growing upward.',
        "On the 8086 the stack grows toward lower addresses; SP decreases.",
      ],
      [
        "Mixing up the jobs of SI and DI",
        "Both are index registers.",
        "S is for source, D is for destination.",
      ],
    ],
    gercek: [
      "The call stack a debugger shows when a program crashes is found by following the SP and BP registers.",
    ],
  },
  "tsql.t00-veri-ve-veritabani": {
    baslik: "Data, databases and DBMS",
    ozet: "What a database is and which program manages it.",
    neden:
      "If you keep a store's products, sales and customers in one file, you soon have to correct the same information in many places. Databases exist to solve this problem.",
    kullanim:
      "School records, bank accounts, parcel tracking, online stores: almost every application that stores information and serves many people at once uses a database.",
    giris: [
      [
        "The difference between data and a database",
        [
          '"12.50" on its own is only a number. When we say "Ayran, 12.50, 40 in stock", the data describes a product. A database keeps such records in order, so it is clear which number is the price and which is the stock.',
          "Below is the product table of a store. These lessons use the same store, a university, a library, and the staff records of a company.",
        ],
      ],
      [
        "A database is not the program that manages it",
        [
          "The database is the stored information. The software that manages it is called a DBMS. Think of a library: the books and records are the database; the librarian who takes your request, finds the right book and applies the rules is the DBMS.",
          'You do not open the file and search it yourself. You send a query such as "show the products that are out of stock", and the DBMS finds and returns the result.',
        ],
        [
          ["Concept", "In the store example"],
          ["Data", "12.50"],
          ["Record", "Ayran, 12.50, stock 40"],
          ["Database", "All products, categories and sales"],
          ["DBMS", "SQL Server"],
          ["Query", "Which products have a stock of 0?"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Why is a spreadsheet not enough?",
        [
          'A spreadsheet is enough for a small list. As the work grows, three problems appear: many people want to write at once, data of the wrong type is entered ("expensive" instead of a price), and the same information is repeated in many places.',
          "A DBMS organizes requests that arrive at the same time, rejects records that break the defined rules, and controls who can see what. The rules do not appear by themselves; the person who designs the table defines them.",
        ],
      ],
      [
        "Server and client",
        [
          "SQL Server usually runs as a server: it waits for requests and answers them. The program that sends the request is the client. They can be on the same computer or on different ones.",
        ],
      ],
    ],
    terimler: [
      "Raw recorded information: a name, a price, a date.",
      "The place where related data is stored in an organized way.",
      "The software that creates and protects a database and answers queries. SQL Server and MySQL are DBMS products.",
      "A question or request written to the database.",
    ],
    hatalar: [
      [
        'Calling SQL Server a "database"',
        "The two are mixed up in everyday speech.",
        "SQL Server is the management system. One SQL Server can hold several databases, such as a store and a school.",
      ],
      [
        "Thinking the database will notice wrong data by itself",
        "A DBMS checks only the rules defined for it. It cannot know that a price should be 12.50 instead of 125.",
        "Write the type, required-value and key rules when you design the table.",
      ],
      [
        "Keeping all data in one file that several people change at the same time",
        "A file is enough for a small list.",
        "When two people save at the same time, one change can be lost. A DBMS puts concurrent changes in order and applies your rules to everyone.",
      ],
    ],
    gercek: [
      "When a barcode is scanned, the checkout program asks the database for the price. The price is changed once at the center and every checkout sees the new one.",
      "When the student office corrects an address, the library sees it too, because both look at the same record.",
    ],
  },
  "tsql.t01-select-from": {
    baslik: "SELECT and FROM",
    ozet: "How to read the columns you want from a table.",
    neden:
      "The way to read information from a database is the SELECT statement. Almost every query you write answers two questions: what should I show, and where should I get it?",
    kullanim:
      "A product list, student names, a phone book: anywhere you want to see some of the columns of a table.",
    giris: [
      [
        "Choose columns, name the table",
        [
          "After SELECT, write the columns you want to see, separated by commas. After FROM, write the name of the table. End the query with a semicolon.",
          "You can read it like this: show the Ad (name) and Fiyat (price) columns from the Urun (product) table.",
        ],
      ],
      [
        "The star brings every column",
        [
          'SELECT * means "all columns". It is handy for a first look at a table you do not know. In a query you put into a program, list the columns one by one.',
        ],
      ],
    ],
    ayrinti: [
      [
        "SELECT does not change the table",
        [
          "When a query shows two columns, the others are not deleted. The result is only a view produced at that moment; the table stays as it is.",
          "Columns appear in the order you write them. If you write SELECT Fiyat, Ad the price comes first.",
        ],
      ],
      [
        "Writing rules",
        [
          "SELECT, select and Select are the same word. Writing keywords in capitals is only a habit that makes reading easier. Splitting the query into lines does not change the result either.",
          "Whether upper and lower case differ in table and column names depends on the collation of the database. If you write names as they were defined, you do not need to think about this setting.",
        ],
      ],
      [
        "Why avoid the star?",
        [
          "If a new column is added to the table later, the result of SELECT * changes too, and the program receives a column it did not expect. You also transfer large columns you do not need.",
        ],
      ],
      [
        "Fewer columns, not fewer rows",
        [
          "Only the city of the students is requested. The table has 7 rows, so the result has 7 rows too. Ankara and Izmir appear twice, and the city that is not known is shown as NULL.",
          "SELECT decides which columns are shown; it does not drop rows and does not merge equal ones. You will see how to drop repeats (DISTINCT) and how to filter rows (WHERE) in the next lessons.",
        ],
      ],
    ],
    terimler: [
      "Decides which columns appear in the result.",
      "Decides which table the data comes from.",
      "The rows and columns returned by the query. It is not the table itself.",
      "Each part of a query, such as SELECT, FROM and WHERE.",
    ],
    hatalar: [
      [
        "Leaving out the comma between columns: SELECT Ad Fiyat",
        "Without the comma, SQL Server takes the second word as an alias for the first column. There is no error; one column appears, titled Fiyat.",
        "If you see fewer columns than expected, check the commas first.",
      ],
      [
        "Leaving a comma after the last column: SELECT Ad, FROM Urun",
        "Another column is expected after a comma.",
        "Delete the comma before FROM.",
      ],
      [
        "Leaving SELECT * in a permanent query",
        "It is short to type and returns everything.",
        "Columns you do not need are sent too, and the shape of the result changes when a column is added to the table. Use it to look at a table for the first time, then name the columns you need.",
      ],
    ],
    gercek: [
      "A store page asks only for the name, price and stock for a product card; the purchase price and supplier are not sent.",
      "A person preparing a report looks at the table first, then selects only the columns the report will show.",
    ],
  },
  "tsql.t02-where": {
    baslik: "WHERE and comparison operators",
    ozet: "How to keep only the rows that match a condition.",
    neden:
      "In a table of a thousand products you want to see only those that are out of stock. WHERE removes the rows that do not match the condition from the result.",
    kullanim:
      "Search boxes, price range filters, the list of today's orders: almost every real query has a WHERE.",
    giris: [
      [
        "Every row gets the same question",
        [
          'WHERE comes after the FROM line. SQL Server evaluates the condition separately for each row. Only rows whose answer is "true" enter the result.',
        ],
      ],
      [
        "Six comparison signs",
        [
          'Equality uses a single =, not == as in C++. "Different" is written <>. SQL Server also accepts !=, but <> is the standard form.',
        ],
        [
          ["Sign", "Meaning", "Example"],
          ["=", "equal", "Sinif = 2"],
          ["<>", "different", "Sinif <> 2"],
          [">", "greater", "Fiyat > 40"],
          ["<", "less", "Fiyat < 40"],
          [">=", "greater or equal", "Stok >= 10"],
          ["<=", "less or equal", "Stok <= 10"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Comparing text and dates",
        [
          "Text is written as N'…' and dates as '…'. For dates, \"greater\" means a later day.",
          "Whether upper and lower case differ in text depends on the collation of the database. The training database of these lessons assumes Turkish_CI_AS. CI means case does not matter: N'ANKARA' and N'Ankara' are equal.",
        ],
      ],
      [
        "You do not have to show the filtered column",
        [
          "You can use Stok in WHERE and write only Ad in SELECT. Filtering happens before the columns are chosen.",
        ],
      ],
      [
        "Not in Ankara, and NULL",
        [
          "You want the students whose city is not Ankara. Zeynep (105) is not in the list because her city is NULL. Is an unknown city different from Ankara? The answer is unknown, and WHERE only takes rows whose answer is true.",
          "It is expected that the two students in Ankara are dropped, but losing Zeynep is a gap that often goes unnoticed. After writing a condition, ask separately whether empty values should be included.",
        ],
      ],
    ],
    terimler: [
      "Filters rows by a condition.",
      "An expression that is true, false or unknown for each row.",
      "The signs =, <>, >, <, >= and <=.",
    ],
    hatalar: [
      [
        'Forgetting the limit: writing Fiyat > 48 for "at least 48"',
        '"At least" includes the limit.',
        'Use >= for "at least" and <= for "at most". Test the limit value itself.',
      ],
      [
        "Writing text without quotes: WHERE Sehir = Ankara",
        "SQL Server looks for a column named Ankara.",
        "Write the text as N'Ankara'.",
      ],
      [
        "Writing WHERE before FROM",
        "In speech the condition can come first.",
        "The writing order is fixed: SELECT, FROM, WHERE.",
      ],
    ],
    gercek: [
      "Every morning a warehouse worker lists the products whose stock has dropped below 10: WHERE Stok < 10.",
      "An application filters by customer number when it shows a signed-in user's orders. If this condition is forgotten, everyone's orders become visible.",
    ],
  },
};
