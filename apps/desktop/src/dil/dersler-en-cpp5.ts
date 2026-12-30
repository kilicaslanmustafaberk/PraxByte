/**
 * C++ eğitiminin dönüşüm, öncelik ve karar derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP5: Record<string, DersCevirisi> = {
  "cpp.c03-tur-donusumleri": {
    baslik: "Type conversions",
    ozet: "Learn implicit conversion, static_cast, narrowing and the trap of comparing signed with unsigned.",
    neden:
      "When values of different types meet in one operation, C++ converts one to the other. If you do not know these conversions, averages come out wrong, fractions disappear or comparisons give unexpected results.",
    kullanim:
      "Conversions are used in averages, percentages and ratios, when a decimal sensor value is written to an integer display, and when types from different libraries are combined.",
    giris: [
      [
        "Implicit conversion",
        [
          "An implicit conversion is one that the compiler makes without being asked. If int and double meet in an operation, the int is converted to double and the result is double. These are called the usual arithmetic conversions.",
          "The conversion is made operation by operation. In 5 / 2 * 2.0, first 5 / 2 is calculated between two ints (2), then 2 * 2.0 = 4.0. In 5 / 2.0 * 2 the first division has a decimal and the result is 5.",
        ],
      ],
      [
        "From decimal to integer",
        [
          "When a double is assigned to an int, the fraction is dropped towards zero: 7.9 → 7, -7.9 → -7. There is no rounding. The compiler usually gives a warning for this line, because information is lost.",
          "If the double does not fit in the range of int (e.g. 3e10), the conversion is undefined behaviour.",
        ],
      ],
      [
        "Explicit conversion with static_cast",
        [
          'static_cast<target_type>(value) is how you write a conversion openly: static_cast<double>(toplam) / adet makes the division decimal. An explicit conversion tells the reader "I am changing the type here on purpose".',
          "The old C style (double)toplam also compiles, but it does not tell different kinds of conversion apart and is hard to search for in code. The C++ Core Guidelines recommend named casts (ES.49).",
        ],
      ],
      [
        "Narrowing and initialization with {}",
        [
          "A conversion that can lose information is called a narrowing conversion: from double to int, from a large integer to a small one. Narrowing is allowed when you initialize with =; with {} it is a compile error.",
          "That is why initialization with {} is safe: if you write int a{7.9}; by mistake, the compiler stops you. If you convert on purpose, write static_cast.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Comparing signed with unsigned",
        [
          "When int and unsigned int are compared, the int is converted to unsigned. -1 becomes a very large number (4294967295 with 32 bits), so -1 < 1u gives false. The compiler warns about this line with /W4.",
          "C++20 brought safe comparison functions such as std::cmp_less in the <utility> header: std::cmp_less(-1, 1u) gives the right result (true).",
        ],
      ],
      [
        "If you want to round",
        [
          "static_cast<int> cuts, it does not round. To round, use std::round from the <cmath> header; its result is still a double. std::round rounds halves away from zero: 2.5 → 3, -2.5 → -3.",
        ],
      ],
      [
        "Floating point and cutting together",
        [
          "In binary, 19.99 * 100 does not give exactly 1999 but a value very close to it and slightly smaller. static_cast<int> cuts it to 1998. That is why it matters to store exact values such as money as whole cents, or to round before cutting.",
        ],
      ],
      [
        "char, bool and int",
        [
          "char and bool are promoted to int in arithmetic (integral promotion): the result of 'A' + 1 is 66 and its type is int. If you write char c = 'A' + 1; the 66 is converted back to char and c becomes 'B'.",
          "When a number is converted to bool, 0 becomes false and every other value true; when a bool is converted to a number, true becomes 1 and false 0.",
        ],
      ],
    ],
    terimler: [
      "A type conversion that the compiler makes by itself.",
      "A conversion written by the programmer; static_cast in C++.",
      "A conversion that can lose information (such as double → int).",
      "The rules for converting operands of different types to a common type.",
      "Small types such as char and bool being converted to int in an operation.",
    ],
    hatalar: [
      [
        "Thinking that the division is decimal because the result goes to a double variable",
        "The operands decide the type of the division; the result is calculated before it is written to the variable.",
        "Convert one operand before dividing: static_cast<double>(a) / b.",
      ],
      [
        "Putting static_cast in the wrong place",
        "static_cast<double>(a / b) does the integer division first and then converts the result; the fraction is already lost.",
        "Apply the conversion to an operand, before the division.",
      ],
      [
        "Taking cutting for rounding",
        "The conversion double → int drops the fraction: 2.9 → 2.",
        "Use std::round or std::lround to round.",
      ],
      [
        "Comparing signed and unsigned values",
        "The signed value is converted to unsigned; negative numbers look very large.",
        "Compare the same types or use functions such as C++20 std::cmp_less; take the compiler warning seriously.",
      ],
    ],
    gercek: [
      "If a school program calculates an average with the integer division toplam / ders_sayisi, the averages are cut down and a few students may fail by mistake.",
      "Graphics programs cut or round when they convert decimal coordinates to screen pixels; the wrong choice shifts shapes by one pixel.",
    ],
    notlar: [
      "17 points are shared among 4 people; the average will be calculated.",
      "toplam is an int.",
      "adet is an int too.",
      "toplam / adet is the division of two ints: 4 (the fraction is dropped). The result is then converted to double, but the lost 0.25 does not come back.",
      "With static_cast<double>(toplam) the division is decimal: 4.25.",
      "static_cast<int>(4.25) drops the fraction: 4. This is not rounding.",
      "yanlis, a double with the value 4, is printed as 4.",
      "The program has ended.",
    ],
  },
  "cpp.c03-oncelik": {
    baslik: "Operator precedence and order of evaluation",
    ozet: "Learn the order in which an expression is computed: precedence, associativity and undefined expressions.",
    neden:
      "The result of an expression with several operators depends on the order in which they are grouped. Knowing the rules of precedence helps you write formulas correctly and read other people's code correctly.",
    kullanim:
      "Price, tax and discount formulas, physics and geometry, and comparisons in conditions are calculated by precedence rules every day. Forgetting parentheses is one of the most common mistakes in formulas.",
    giris: [
      [
        "Precedence",
        [
          "Precedence decides which operator takes its operands first in an expression. As in mathematics, * / % come before + and -: 2 + 3 * 4 is 14, not 20.",
          "The table below lists the operators we have seen and will soon see, from high to low. Operators on the same row have equal precedence.",
        ],
        [
          ["Precedence", "Operators", "Associativity"],
          ["1 (highest)", "() call, x++ x-- (postfix)", "Left to right"],
          ["2", "++x --x (prefix), unary - and +, !", "Right to left"],
          ["3", "* / %", "Left to right"],
          ["4", "+ -", "Left to right"],
          ["5", "<< >>", "Left to right"],
          ["6", "< <= > >=", "Left to right"],
          ["7", "== !=", "Left to right"],
          ["8", "&&", "Left to right"],
          ["9", "||", "Left to right"],
          ["10 (lowest)", "= += -= *= /= %=", "Right to left"],
        ],
      ],
      [
        "Associativity",
        [
          "When operators of equal precedence stand side by side, associativity decides. Arithmetic operators group from left to right: 100 / 10 / 2 = (100 / 10) / 2 = 5; 10 - 4 - 3 = (10 - 4) - 3 = 3.",
          "Assignment operators group from right to left: in a = b = 5; first 5 is assigned to b, then this result is assigned to a.",
        ],
      ],
      [
        "Parentheses",
        [
          "Parentheses change the order: (2 + 3) * 4 is 20. Use them when you are not sure of the rule or when the expression is long; the reader does not have to remember the rule either (Core Guidelines ES.41).",
          "Writing a + b / 2 for the average of two numbers is a common mistake: the division is done first. The correct form is (a + b) / 2.",
        ],
      ],
      [
        "Mixing with <<",
        [
          "std::cout << 3 + 4; works correctly because + comes before <<. But the comparison operators come after <<: in std::cout << a < b; first std::cout << a is grouped and the result would be compared with b; this is a compile error. Use parentheses when you print a comparison: std::cout << (a < b);",
        ],
      ],
      [
        "Precedence and order of evaluation are different",
        [
          "Precedence only says which operands are grouped together; it does not say in which order the operands are calculated. In f() + g() it is unspecified whether f or g is called first: the compiler may choose.",
          "Changing a variable in an expression and using it elsewhere in the same expression is dangerous. An expression such as i++ + i++ changes i on both sides of one operation without an order (unsequenced), so it is undefined behaviour. The rule: do not use a variable a second time in an expression that changes it (ES.43).",
        ],
      ],
    ],
    ayrinti: [
      [
        "The rule that changed with C++17",
        [
          "Before C++17 the result of a line such as std::cout << i++ << i; was not defined. The C++17 standard requires that for << and >> the left operand is calculated before the right one; so in C++17 and C++20 the line prints the old value first and then the new one.",
          "Even though the rule is clear now, such lines are hard to read and may behave differently in code compiled with an old standard. Writing the increment as a separate statement is clear in every standard.",
        ],
      ],
      [
        "Unary minus",
        [
          "Unary minus comes before multiplication and division: -2 * 3 = (-2) * 3 = -6. In 2 - -3 the first - is subtraction and the second is unary minus; the result is 5.",
        ],
      ],
      [
        "Short circuit and the conditional operator",
        [
          "&& and || are low in the precedence table, and if the left operand decides the result, they do not calculate the right one at all (short circuit). We will look at these and at the conditional operator ?: in detail in the module on decisions.",
        ],
      ],
    ],
    terimler: [
      "The rule that decides which operator is grouped first in an expression.",
      "Whether operators of equal precedence group from left to right or from right to left.",
      "The order in which operands are calculated; mostly it is unspecified.",
      "A case in which the standard leaves one of several possible results to the compiler.",
      "Changing the same object twice in one expression without a defined order; it is undefined behaviour.",
    ],
    hatalar: [
      [
        "Writing the average as a + b / 2",
        "The division is done before the addition; only b is divided by two.",
        "Write (a + b) / 2.",
      ],
      [
        "Printing a comparison without parentheses",
        "<< is grouped before <; std::cout << a < b does not compile.",
        "std::cout << (a < b);",
      ],
      [
        "Taking precedence for the order of evaluation",
        "Precedence decides the grouping; it does not decide in which order f() and g() are called.",
        "If the order matters, put the calls in separate statements.",
      ],
      [
        "Changing the same variable twice in one expression",
        "i++ + i++ is undefined behaviour.",
        "Write the increments on separate lines.",
      ],
    ],
    gercek: [
      "Spreadsheet formulas follow precedence rules too; a discount formula with forgotten parentheses (fiyat * 100 - oran / 100 instead of fiyat * (100 - oran) / 100) makes the whole report wrong.",
      "In code reviews, adding parentheses to long expressions is a common request; the aim is to protect the human reader from a mistake, not the compiler.",
    ],
    notlar: [
      "We will calculate the same expression first in parts and then on one line.",
      "Multiplication comes first: 3 * 4 = 12.",
      "Division comes first too: 8 / 2 = 4.",
      "The remaining addition and subtraction go from left to right: 2 + 12 = 14, 14 - 4 = 10.",
      "The one-line expression is grouped in the same order: 2 + (3 * 4) - (8 / 2) = 10.",
      "The two results are the same.",
      "The program has ended.",
    ],
  },
  "cpp.c04-switch-case": {
    baslik: "switch-case",
    ozet: "Learn to choose by the constant values of a variable, break and fall-through, [[fallthrough]], default, and how switch differs from if.",
    neden:
      "You often need to choose what to do depending on which of a few constant values a variable equals: a menu choice, a day number, a command letter. switch writes this more tidily than a long else if chain.",
    kullanim:
      "Vending machine and kiosk menus, choosing the operation in a calculator (+, -, *, /), key commands in games and state machines are written with switch.",
    giris: [
      [
        "How does switch work?",
        [
          "In switch (expression) the value in parentheses is calculated once. The program jumps to the case label that equals this value and runs downwards from there.",
          "break leaves the switch block. If no case matches, the program jumps to the default label if there is one; if not, the whole block is skipped.",
          "case values must be constants known while compiling (e.g. 1, 'A'). The expression must be an integer, character, bool or enum; you cannot write a switch with double or std::string.",
        ],
      ],
      [
        "If break is forgotten: fallthrough",
        [
          "A case without break goes on into the lines of the next case and runs them too. This is called fallthrough. Labels are only entry points; they do not stop anything by themselves.",
          'In the example below, case 1 has no break. When secim = 1, both "Cay" and "Kahve" are printed.',
        ],
      ],
      [
        "The same work for several values",
        [
          "Values that should do the same work are written as case labels one after the other. Since there is no statement between the labels, this is not a mistake but deliberate grouping.",
        ],
      ],
    ],
    ayrinti: [
      [
        "[[fallthrough]]: falling through on purpose",
        [
          'Sometimes fallthrough is wanted: for example, a member of a high level also gets all the rewards of the lower ones. Since C++17 you state this openly with [[fallthrough]];. It tells both the reader and the compiler "I did not forget break"; some compilers warn about a fallthrough without the mark.',
        ],
      ],
      [
        "switch or if?",
        [
          'switch only asks about equality: "is secim 2?" Decisions that need a range ("is the score between 85 and 100?"), several variables or decimal numbers are written with if.',
          "If you choose between a few constant values of one variable, switch is easier to read and shows clearly that each value is handled separately.",
        ],
        [
          ["Situation", "Suitable structure"],
          ["Menu choice 1, 2, 3", "switch"],
          ["Operation character '+', '-', '*'", "switch"],
          ["Score 85 and above, 70 and above...", "if / else if"],
          ["Temperature between 18.5 and 24", "if"],
        ],
      ],
      [
        "Defining a variable inside a case",
        [
          "If a new variable is defined under a case, the lines of that case must be in braces: case 1: { int x = 5; ... break; }. Otherwise a jump to the next case would skip the initialization of the variable, and the compiler gives an error.",
        ],
      ],
    ],
    terimler: [
      "A statement that compares a value with constant case labels and jumps to the matching one.",
      "An entry point inside a switch; its value must be known while compiling.",
      "The label to jump to when no case matches.",
      "Running on into the next case because there is no break.",
    ],
    hatalar: [
      [
        "Forgetting break",
        "Labels are only entry points; without break the lines of the cases below run as well.",
        "End every case with break; mark a deliberate fallthrough with [[fallthrough]];.",
      ],
      [
        "Writing a switch with double or string",
        "The switch expression must be an integer, character, bool or enum; otherwise it is a compile error.",
        "Use if / else if to compare decimals and text.",
      ],
      [
        "Trying to write a range with case",
        "case 50..100 or case puan >= 50 is not valid; a case covers one constant value only.",
        "Write range decisions with if.",
      ],
      [
        "Forgetting default",
        "When an unexpected value arrives nothing happens, and the mistake goes unnoticed.",
        "Add a default for invalid values and print a warning.",
      ],
    ],
    gercek: [
      "Drink and ticket machines use switch to find the product from the button number.",
      "Calculator apps choose the operation with switch from the character the user typed ('+', '-', '*', '/').",
      "State machines such as a traffic light controller use switch to work out the next state from the current one.",
    ],
    notlar: [
      "We will find the price of choice 2 in a drink machine.",
      "secim = 2.",
      "fiyat = 0.",
      "switch (secim): the value is 2. The program jumps straight to the label case 2; the lines of case 1 never run.",
      "case 2 matched; running starts from this label.",
      "fiyat = 20.",
      "break: the switch block is left. case 3 and default do not run.",
      "The line after the switch runs.",
    ],
  },
  "cpp.c04-kosul-ifadesi": {
    baslik: "The conditional operator ?:",
    ozet: "Learn to choose one of two values with condition ? a : b, how it differs from if, parentheses inside cout and the common type of the two options.",
    neden:
      "Giving a variable one of two values depending on a condition is very common: take the larger one, or delivery is 0 if the order qualifies and 40 if not. The ?: operator writes this in a single expression.",
    kullanim:
      'Delivery and discount calculations, the larger or smaller of two numbers, and short status texts such as "Var/Yok" are written with ?:.',
    giris: [
      [
        "Writing ?:",
        [
          "condition ? value1 : value2 reads: if the condition is true the result is value1, if false value2. Because it is the only operator in C++ with three operands, it is also called the ternary operator.",
          "if is a statement: it chooses what to do. ?: is an expression: it produces a value. That is why it can be used directly on the right side of an assignment or inside cout.",
        ],
      ],
      [
        "Compared with if",
        [
          "The two programs below do the same thing. If only one value is chosen by a condition, ?: is shorter; if several things are done, if is easier to read.",
        ],
      ],
      [
        "Using it inside cout",
        [
          'The precedence of ?: is lower than that of <<. When you use it inside cout, put the whole expression in parentheses: std::cout << (stok > 0 ? "Var" : "Yok");',
        ],
      ],
    ],
    ayrinti: [
      [
        "Matching types",
        [
          "The types of the two options must be convertible to a common type. If int and double meet, the result is double: the type of (kosul ? 7 : 2.5) is double, and even if the condition is true the value is 7.0.",
          "The auto below means that the compiler works out the type of the variable from the expression on the right; here the type is double. The details of auto are in module C20.",
          "Options without a common type (e.g. a number and a text) give a compile error.",
        ],
      ],
      [
        "Nested ?: and readability",
        [
          "?: can be nested: (x > 0) ? 1 : (x < 0) ? -1 : 0 gives the sign of a number. A nested expression is grouped from the right; if it gets hard to read, prefer if / else if.",
        ],
      ],
      [
        "Only the chosen side is calculated",
        [
          "If the condition is true only value1 is calculated, if false only value2. So (b != 0) ? a / b : 0 does not divide when b is zero; this protection is similar to the short circuit of &&.",
        ],
      ],
    ],
    terimler: [
      "An operator of the form condition ? a : b that gives one of two values depending on the condition.",
      "A piece of code that produces a value (e.g. a + b, x > 0 ? 1 : 0).",
      "A unit of code that does something and ends with a semicolon or a block (e.g. if, return).",
      "The type to which both options can be converted; it is the type of the result of ?:.",
    ],
    hatalar: [
      [
        "Forgetting the parentheses inside cout",
        '<< is applied before ?:; std::cout << x > 0 ? "A" : "B" does not work as expected and may give a compile error.',
        "Put the whole ?: expression in parentheses.",
      ],
      [
        "Types that do not match",
        "If one side is an int and the other a text, no common type is found and you get a compile error.",
        "Write both options in the same type (e.g. both as text).",
      ],
      [
        "Overlooking the type of the result",
        "When int and double are mixed, the result is double; you may get a decimal where you expected integer division.",
        "Choose the same type for both options on purpose.",
      ],
      [
        "Using ?: to do work",
        "?: is for choosing a value; long jobs on both sides spoil readability.",
        "If more than one thing is to be done, use if / else.",
      ],
    ],
    gercek: [
      'In a shopping basket the delivery fee is calculated on one line with the rule "0 if the total is ≥ 500, otherwise 40".',
      'On a stock screen the text "Var" (in stock) or "Yok" (out of stock) is chosen with ?: for each product.',
      "In games the health value is kept within a limit: can = (can > 100) ? 100 : can.",
    ],
    notlar: [
      "We will find the larger of two numbers and print whether it is odd or even.",
      "a = 7.",
      "b = 12.",
      "a > b → 7 > 12 is false, so the value after : (b) is chosen. buyuk = 12.",
      '12 % 2 == 0 is true; the value after ? is chosen: durum = "cift".',
      "The result is printed.",
    ],
  },
  "cpp.c05-ic-ice-donguler": {
    baslik: "Nested loops",
    ozet: "Learn to go through rows and columns with a loop inside a loop, the total number of repetitions and patterns such as a triangle of stars and a pyramid.",
    neden:
      "Tables, grids and patterns have two dimensions: rows and columns. Writing one loop inside another is the way to go through all the columns for every row.",
    kullanim:
      "A whole multiplication table, the seating plan of a cinema, a calendar view, matrix operations and patterns drawn on the screen are written with nested loops.",
    giris: [
      [
        "Outer and inner loop",
        [
          "In a nested loop the inner loop runs completely from start to end for every round of the outer loop. If the outer loop goes 3 rounds and the inner 4, the inner body runs 3 × 4 = 12 times in total.",
          "Usually the outer loop walks through the rows and the inner loop through the columns of one row. To move to a new line when the row ends, \\n is printed after the inner loop.",
        ],
      ],
      [
        "The inner loop may depend on the outer one",
        [
          "If the limit of the inner loop depends on the counter of the outer loop, every row has a different length. With the condition sutun <= satir, rows 1, 2 and 3 have 1, 2 and 3 stars: a triangle.",
        ],
      ],
      [
        "Multiplication table",
        [
          "The counters can be used together in the body. A small if in the inner loop puts a space between the numbers but not at the end of the line.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The total number of repetitions",
        [
          "If the inner limit is fixed, the total is outer × inner. If it depends on the outer counter (sutun <= satir), the total is 1 + 2 + ... + n = n × (n + 1) / 2.",
          "The number of repetitions grows fast: a 1000 × 1000 grid means a million rounds. Estimating this number when you write nested loops helps you understand why a program gets slow.",
        ],
      ],
      [
        "Pyramid: spaces and stars",
        [
          "For a centred pyramid, each row prints spaces first and then stars. In a pyramid of n rows, row satir has n - satir spaces and 2 × satir - 1 stars. Dots are used below so that the spaces can be seen.",
        ],
      ],
      [
        "Not mixing up the counter names",
        [
          "Increasing the outer counter in the inner loop by mistake (for (int j = 1; j <= 3; i++)) can make the inner loop endless. Meaningful names (satir, sutun) make this mistake less likely.",
        ],
      ],
    ],
    terimler: [
      "A loop with another loop in its body.",
      "The loop that contains the inner one; it usually walks through the rows.",
      "The loop that starts again in every round of the outer loop.",
    ],
    hatalar: [
      [
        "Putting the end of line in the inner loop",
        "If \\n is in the inner loop, a new line starts after every star; the pattern becomes a single column.",
        "Print the end of line after the inner loop, inside the outer loop.",
      ],
      [
        "Updating the outer counter in the inner loop",
        "In for (int j = 1; j <= 3; i++) j never changes; the loop does not end.",
        "Check that every loop updates its own counter.",
      ],
      [
        "Defining the inner counter outside and not resetting it",
        "If the inner counter is initialized once before the outer loop, it goes on from where it was in the second row and the inner loop never runs.",
        "Define the inner counter in the inner for line; it starts again in every row.",
      ],
    ],
    gercek: [
      "A cinema ticket system walks through every row (outer) and every seat (inner) to find out which are taken.",
      "Image programs process every pixel of every row of a picture with nested loops.",
      "Calendar apps draw a month as weeks (outer) and days (inner).",
    ],
    notlar: [
      "A star triangle of 3 rows will be drawn. The stars of each row are first collected in a text called yildizlar and printed at once when the row ends.",
      "Outer loop: satir = 1, 1 <= 3 is true → row 1.",
      "An empty text is created at the start of every row.",
      "The inner loop starts from the beginning: sutun = 1, 1 <= 1 is true.",
      "A star is added to the end of the text.",
      "sutun → 2. 2 <= 1 is false: the inner loop ends (1 round).",
      "The stars of the row and the end of line are printed.",
      "satir → 2. 2 <= 3 is true → row 2.",
      "yildizlar starts empty again for the new row.",
      "The inner loop starts from the beginning: sutun = 1, 1 <= 2 is true.",
      "A star is added to the end of the text.",
      "sutun → 2. 2 <= 2 is true.",
      "A star is added to the end of the text.",
      "sutun → 3. 3 <= 2 is false: the inner loop ends (2 rounds).",
      "The stars of the row and the end of line are printed.",
      "satir → 3. 3 <= 3 is true → row 3.",
      "yildizlar starts empty again for the new row.",
      "The inner loop starts from the beginning: sutun = 1, 1 <= 3 is true.",
      "A star is added to the end of the text.",
      "sutun → 2. 2 <= 3 is true.",
      "A star is added to the end of the text.",
      "sutun → 3. 3 <= 3 is true.",
      "A star is added to the end of the text.",
      "sutun → 4. 4 <= 3 is false: the inner loop ends (3 rounds).",
      "The stars of the row and the end of line are printed.",
      "satir → 4. 4 <= 3 is false: the outer loop ends. The inner body ran 1 + 2 + 3 = 6 times in total.",
    ],
  },
};
