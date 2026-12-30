/**
 * C++ eğitiminin aritmetik, karşılaştırma ve while derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP4: Record<string, DersCevirisi> = {
  "cpp.c03-aritmetik": {
    baslik: "Arithmetic operations",
    ozet: "Learn the four operations, integer division, the remainder, compound assignment, and the danger of division by zero and overflow.",
    neden:
      "Most programs calculate something: a total, an average, the time left, the change. Knowing the rules of the arithmetic operators in C++, especially for integer division, is a condition for a correct result.",
    kullanim:
      "Invoice and stock calculations, converting times and dates, updating scores and positions in games, and finding out whether a number is odd or even are done with these operators.",
    giris: [
      [
        "The four operations",
        [
          "In C++ you add with +, subtract with -, multiply with * and divide with /. The result of an operation on two integers is also an integer; if one of the two operands is a double, the result is a double.",
        ],
      ],
      [
        "Integer division",
        [
          "When two integers are divided, the fraction in the result is dropped: 7 / 2 is 3, not 3.5. It is cut towards zero (standard since C++11): -7 / 2 is -3.",
          "If you want a decimal result, at least one of the operands must be a double: 7.0 / 2 or 7 / 2.0. The lesson on type conversions shows how to do this with variables.",
        ],
      ],
      [
        "Remainder: %",
        [
          "The % operator (modulo) gives the remainder of an integer division: 7 % 3 is 1. It is used only with integers; using it with double is a compile error.",
          "The sign of the remainder is the sign of the dividend: -7 % 3 is -1. The equality (a / b) * b + a % b == a always holds.",
          "The remainder is very useful: if n % 2 is zero, n is even; n % 10 gives the last digit of a number; total seconds % 60 gives the seconds left over from the minutes.",
        ],
      ],
      [
        "Compound assignment",
        [
          "Instead of x = x + 5; you can write x += 5; for short. The same short form exists for -=, *=, /= and %=. These are called compound assignment.",
          "In the example below x becomes 15, 30, 26, 8 (26 / 3 is an integer division) and 0 (8 % 4) in turn.",
        ],
      ],
      [
        "Increment and decrement",
        [
          "Both ++x and x++ increase x by 1; --x and x-- decrease it by 1. When they are written as a statement on their own (x++;) there is no difference between them.",
          "The difference appears when they are used inside an expression: the prefix form ++x increases first and then gives the new value; the postfix form x++ gives the old value and then increases. To avoid confusion, use ++ and -- as statements on their own at first.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Division by zero",
        [
          "Dividing an integer by zero or taking % 0 is undefined behaviour. On Windows the program usually closes with an error message, but the standard does not guarantee any result. If the divisor comes from the user, check that it is not zero before dividing (see the lesson on decisions).",
          "Dividing a double by 0.0 produces infinity (inf) or not-a-number (nan) on common systems (the IEEE 754 rules); this too is usually a sign of a mistake.",
        ],
      ],
      [
        "Overflow",
        [
          "If the result of an operation goes beyond the range of its type, undefined behaviour occurs for signed integers. With a 32-bit int the result of 50000 * 50000 does not fit. For such values make one of the operands long long: 50000LL * 50000.",
        ],
      ],
      [
        "Unary minus and plus",
        [
          "-x changes the sign of x; +x gives the value as it is. 5 - -3 is a valid expression and gives 8; writing 5 - (-3) is easier to read.",
        ],
      ],
      [
        "Small differences in decimal calculations",
        [
          "Calculations with double can contain small rounding differences: 0.1 * 3 is not exactly 0.3. With the default 6 significant digits you see 0.3 on the screen, but the difference can show up in comparisons.",
        ],
      ],
      [
        "Square root, powers and rounding",
        [
          "C++ has no power operator; ^ does something else. std::pow(2, 10) gives two to the power of ten and std::sqrt(49.0) gives the square root. Both are in the <cmath> header and return a decimal number.",
          "std::round rounds to the nearest whole value, std::floor rounds down and std::ceil rounds up. If 23 products go into boxes of 10, the number of boxes is rounded up. We write 23 / 10.0 because dividing two whole numbers throws the fraction away.",
        ],
      ],
    ],
    terimler: [
      "A symbol that performs an operation (+, -, *, /, %).",
      "A value the operator works on.",
      "The division of two integers; the fraction is cut towards zero.",
      "The result of the % operator; what is left over from an integer division.",
      "A form that joins an operation and an assignment, such as x += 5.",
      "++x increases first and gives the new value; x++ gives the old value and then increases.",
    ],
    hatalar: [
      [
        "Expecting a decimal result from integer division",
        "The division of two ints is an int; the fraction is dropped.",
        "Make one of the operands a double: toplam / 2.0.",
      ],
      [
        "Using % with double",
        "% is defined only for integer types; it gives a compile error.",
        "If you need a decimal remainder, use std::fmod from <cmath>.",
      ],
      [
        "Dividing without checking the divisor",
        "Dividing an integer by zero is undefined behaviour.",
        "If the divisor comes from the user, check first whether it is zero.",
      ],
      [
        "Using ++ inside an expression and mixing up the order",
        "x++ gives the old value and ++x the new one; changing the same variable twice in one expression can be undefined.",
        "Write ++ and -- as statements on their own.",
      ],
    ],
    gercek: [
      "Clock applications split total seconds into hours, minutes and seconds with / and %: 3725 seconds = 1 hour, 2 minutes, 5 seconds.",
      "Cash registers split change into notes and coins in the same way: divide by the larger unit first and continue with the remainder and the smaller unit.",
      "To paint the rows of a table in two alternating colours, the value of the row number % 2 is used.",
    ],
    notlar: [
      "50 lira is paid for a product that costs 37 lira; the change will be worked out in tens and ones.",
      "fiyat = 37.",
      "odenen = 50.",
      "ustu = 50 - 37 = 13.",
      "13 / 10 is an integer division: 1, not 1.3. The fraction was dropped.",
      "13 % 10 = 3: what is left after the ten is taken out.",
      "The result was printed.",
      "The program ended.",
    ],
  },
  "cpp.c04-karsilastirma-mantiksal": {
    baslik: "Comparison and logical operators",
    ozet: "Learn comparisons such as <, == and !=, the bool result, &&, || and !, short-circuit evaluation and the trap of comparing decimals for equality.",
    neden:
      "Before a program can decide, it must be able to ask a question: is the balance enough, is the mark a pass, is the stock gone? Comparison and logical operators turn these questions into expressions whose answer is true or false.",
    kullanim:
      "Entry checks (age and ticket), discount conditions (amount or membership), range checks (is the temperature between 18 and 24) and safety checks before a division by zero are written with these operators.",
    giris: [
      [
        "Comparison operators",
        [
          "C++ has six basic comparison operators: < less than, <= less than or equal, > greater than, >= greater than or equal, == equal, != not equal. Their results are of type bool: true or false.",
          "For equality you write two equals signs (==). A single equals sign (=) is an assignment; mixing them up is one of the most common mistakes.",
          "By default std::cout prints a bool value as 1 (true) or 0 (false). When you print a comparison with <<, it must be in parentheses, because << is applied before <.",
        ],
      ],
      [
        "The bool type and boolalpha",
        [
          "The result of a comparison can be stored in a bool variable. If you want to see true and false instead of 1 and 0 on the screen, print std::boolalpha; this setting stays in effect for all later bool output.",
        ],
      ],
      [
        "Logical operators: &&, ||, !",
        [
          "Several conditions are joined with logical operators. && (AND) is true if both sides are true. || (OR) is true if at least one of the sides is true. ! (NOT) reverses a single value.",
        ],
        [
          ["p", "q", "p && q", "p || q", "!p"],
          ["true", "true", "true", "true", "false"],
          ["true", "false", "false", "true", "false"],
          ["false", "true", "false", "true", "true"],
          ["false", "false", "false", "false", "true"],
        ],
      ],
      [
        "Checking a range",
        [
          "Whether a number lies between two limits is checked by joining two comparisons with &&: derece >= 18 && derece <= 24.",
          "You do not write 18 <= derece <= 24 as in mathematics. C++ first finds the result of 18 <= derece (1 or 0) and then compares that result with 24, so the condition is always true. The recent Clang in PraxByte treats this as an error; some compilers accept it and the program works wrongly.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Short-circuit evaluation",
        [
          "With &&, if the left side is false the result is certainly false; the right side is not calculated at all. With ||, if the left side is true the result is certainly true; again the right side is not calculated. This is called short-circuit evaluation.",
          "This rule is used for safety checks: in b != 0 && a / b > 2 the division is never done if b is zero. If the order is reversed (a / b > 2 && b != 0), the division by zero is tried first; that is undefined behaviour.",
        ],
      ],
      [
        "Precedence: ! then comparison, then &&, then ||",
        [
          "The ! operator is applied before comparisons, comparisons before &&, and && before ||. That is why a || b && c is read as a || (b && c).",
          "Instead of memorising the rules, write parentheses whenever && and || are used together: your intention is clear and the reader is not misled.",
        ],
      ],
      [
        "De Morgan's laws",
        [
          "When you write the opposite of a condition, ! is spread over the parts and && and || change places: !(p && q) is the same as !p || !q; !(p || q) is the same as !p && !q.",
          "For example, the opposite of “the card is valid and the password is correct” is “the card is invalid or the password is wrong”, not “the card is invalid and the password is wrong”.",
        ],
      ],
      [
        "Equality in floating point",
        [
          "double values are usually stored only approximately in binary. That is why the comparison 0.1 + 0.2 == 0.3 is false (0).",
          "When you compare decimal numbers, you check whether the difference is smaller than a very small threshold. For the absolute value use std::abs from the <cmath> header.",
        ],
      ],
    ],
    terimler: [
      "An operator that compares two values and produces true or false: <, <=, >, >=, ==, !=.",
      "An operator that joins bool values: && (and), || (or), ! (not).",
      "A value that can only be true or false.",
      "Not calculating the right side at all when the left side already decides the result.",
      "A representation in which decimal numbers such as double are stored approximately.",
    ],
    hatalar: [
      [
        "Writing = instead of ==",
        "x = 5 is an assignment; it makes x 5, and when it is used as a condition 5 counts as true (because it is not zero).",
        "Write == for equality. Keep compiler warnings (/W4) on; MSVC usually reports an assignment inside a condition with a warning.",
      ],
      [
        "Writing a range as 18 <= x <= 24",
        "The expression is calculated as (18 <= x) <= 24; the result of the first part is 1 or 0, and that is always less than 24. Recent Clang does not compile it; some compilers only give a warning.",
        "Write x >= 18 && x <= 24.",
      ],
      [
        "Printing a comparison without parentheses",
        "In std::cout << a < b; the << is applied first; the compiler tries to compare the stream object with b and gives an error.",
        "Write std::cout << (a < b);.",
      ],
      [
        "Writing & instead of && or | instead of ||",
        "& and | are bitwise operators and do not short-circuit; protections such as a check for division by zero do not work.",
        "Use && and || when you join conditions.",
      ],
      [
        "Comparing double values with ==",
        "Because of rounding differences, two values that are equal in mathematics may not be equal on a computer.",
        "Check that the absolute value of the difference is smaller than a small threshold.",
      ],
    ],
    gercek: [
      "Online shops write shipping conditions such as “the basket is 500 lira or more, or the membership is active” with ||.",
      "Before giving money, a cash machine checks all of the condition “card valid && password correct && balance >= amount”.",
      "Air conditioning software finds out whether the temperature is in the wanted range by joining two comparisons with &&.",
    ],
    notlar: [
      "The entrance of a cinema: people aged 18 and over with a ticket get in; those under 12 and those 65 and over get a discount.",
      "yas = 20.",
      "bilet = true.",
      "yas >= 18 → 20 >= 18 is true; bilet is also true. Because both sides are true, the result of && is true.",
      "yas < 12 → false; yas >= 65 → false. Because both sides are false, the result of || is false.",
      "The bool values are printed as 1 and 0: girer = 1, indirim = 0.",
    ],
  },
  "cpp.c05-while-dowhile": {
    baslik: "while and do-while",
    ozet: "Learn to repeat while a condition is true, the parts of a loop, at least one pass with do-while and the causes of endless loops.",
    neden:
      "Writing a job once and having it repeated while a condition holds, instead of writing it many times, is one of the most powerful tools in programming. while and do-while are for repetitions whose number is not known in advance.",
    kullanim:
      "Shipping until the store is empty, asking again until the user enters a valid value, playing until the guess is right and measuring until the machine is switched off are written with while and do-while.",
    giris: [
      [
        "while: as long as the condition is true",
        [
          "In while (condition) { body } the condition is checked first. If it is true the body runs once and the program returns to the condition. As soon as the condition is false the loop ends and the program continues with the line after it. Each run of the body is called an iteration, or a round.",
          "If the condition is false at the first check, the body never runs.",
        ],
      ],
      [
        "The four parts of a loop",
        [
          "A loop that works correctly has four parts. Start: the variable gets its first value before the loop (sayac = 3). Condition: the question asked before every round (sayac > 0). Body: the job that is repeated (printing). Update: the change that will finally make the condition false (sayac--).",
          "If the update is forgotten, the condition always gives the same answer and the loop never ends; this is called an infinite loop.",
        ],
        [
          [
            "Round",
            "sayac (start of round)",
            "sayac > 0 ?",
            "Screen",
            "sayac (end of round)",
          ],
          ["1", "3", "Yes", "3", "2"],
          ["2", "2", "Yes", "2", "1"],
          ["3", "1", "Yes", "1", "0"],
          ["–", "0", "No: the loop ends", "Basla!", "0"],
        ],
      ],
      [
        "do-while: at least once",
        [
          "In do { body } while (condition); the body runs first and the condition is checked afterwards. So the body runs at least once even if the condition is false from the start. The semicolon at the end of the line is required.",
          "It suits “do it first, then decide” jobs, such as asking the user for a value and asking again if it is not valid.",
        ],
      ],
      [
        "A loop that checks input",
        [
          "The program below keeps asking until a mark between 0 and 100 is entered. Suppose 120, -5 and 75 are typed in turn.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Causes of an infinite loop",
        [
          "1) No update: the variable never changes. 2) The update goes in the wrong direction: the condition is i > 0 but i is increased. 3) The limit is jumped over: if you start from 1 with i += 2 and ask i != 10, i is never exactly 10. 4) A semicolon at the end of the while line: while (i < 5); repeats an empty body for ever.",
          "That is why it is safer to use < or > instead of != in conditions. The pieces below are wrong on purpose and are not run.",
        ],
      ],
      [
        "A deliberate infinite loop",
        [
          "Sometimes the place where the loop ends becomes clear only in the middle of the body. In such cases you write while (true) and end the loop from the inside with break (see the lesson on break and continue). The main loop of an embedded device is usually a deliberate infinite loop too.",
        ],
      ],
      [
        "Working with digits",
        [
          "while is often used to take the digits of a number apart one by one: n % 10 gives the last digit and n /= 10 drops it. When n becomes zero the loop ends.",
        ],
      ],
    ],
    terimler: [
      "A block of code that is repeated while a condition holds.",
      "One run of the loop body.",
      "The bool expression checked before every round (in do-while, after it).",
      "A loop whose condition is never false and that does not end on its own.",
      "A loop that runs the body first and asks the condition afterwards; it makes at least one round.",
    ],
    hatalar: [
      [
        "Forgetting the update",
        "If the variable in the condition does not change in the body, the condition stays true and the program hangs.",
        "For every loop answer the question “which line will finally make the condition false?”.",
      ],
      [
        "Putting a semicolon on the while line",
        "while (i < 5); has an empty body; the real block is not part of the loop.",
        "End the while line directly with {.",
      ],
      [
        "Forgetting the semicolon at the end of do-while",
        "The line } while (kosul) does not compile without a semicolon.",
        "Write } while (kosul);.",
      ],
      [
        "Waiting for a limit with != in the condition",
        "If the step does not hit the limit exactly, the variable jumps over it and the loop never ends.",
        "Check the limit with < or >.",
      ],
    ],
    gercek: [
      "Cash machine software keeps asking for the password until the user enters the right one or runs out of attempts.",
      "A warehouse program creates shipping records until the stock goes down to zero.",
      "Measuring devices run a loop that reads the temperature at fixed intervals until they are switched off.",
    ],
    notlar: [
      "There are 3 boxes in the store; one box will be shipped in each round.",
      "Start: stok = 3.",
      "Start: sevk = 0.",
      "Start of round 1: stok > 0 → 3 > 0 is true. The body is entered.",
      "stok-- : 3 → 2.",
      "sevk++ : 0 → 1.",
      "The information for this round is printed. The body is finished; the program returns to the condition.",
      "Start of round 2: 2 > 0 is true. The loop goes on.",
      "stok: 2 → 1.",
      "sevk: 1 → 2.",
      "The second line is printed.",
      "Start of round 3: 1 > 0 is true.",
      "stok: 1 → 0.",
      "sevk: 2 → 3.",
      "The third line is printed.",
      "The condition is checked again: 0 > 0 is false. The loop ends; the body does not run again.",
      "The line after the loop runs. The body ran exactly 3 times.",
    ],
  },
};
