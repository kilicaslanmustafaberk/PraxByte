/**
 * JavaScript eğitiminin işleç, karar ve döngü derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts
 * ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS2: Record<string, DersCevirisi> = {
  "javascript.j02-operatorler": {
    baslik: "Arithmetic and assignment",
    ozet: "Precedence, remainder, rounding and short assignments.",
    neden:
      "A basket total, the stock that is left, a percentage: all of them are written with a few operators. Knowing the order of operations prevents lines that look right but give a wrong result.",
    kullanim:
      "It is used in every calculation: prices, durations, page counts, telling odd from even.",
    giris: [
      [
        "The four operations and the remainder",
        [
          "+, -, * and / work as you know them. % gives the remainder of a division: when 17 people are split into groups of four, 1 person is left. ** raises to a power.",
        ],
      ],
      [
        "Precedence and parentheses",
        [
          "Multiplication and division are done before addition. Operations on the same level go from left to right. Use parentheses wherever you are not sure; the reader understands it more easily too.",
        ],
      ],
      [
        "Uses of the remainder operator",
        [
          "If the remainder of a number divided by 2 is 0, the number is even. The remainder is also used to turn a counter within a fixed range: on a 12-hour clock face, 5 hours after 10 is 3.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Short assignments",
        [
          "+=, -=, *=, /= and %= do the operation and write the result back to the same name.",
        ],
      ],
      [
        "Does ++ come before or after?",
        [
          "Both sayi++ and ++sayi increase by one. The difference is the value the expression gives: sayi++ gives the old value, ++sayi the new one. When it stands alone on a line there is no difference; to avoid confusion, write the increase on its own line.",
        ],
      ],
      [
        "Rounding",
        [
          "Math.round rounds to the nearest, Math.floor down and Math.ceil up. If 23 products are shown 10 to a page, the page count is rounded up.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ 17 / 4 between two integers gives 4, and % works only with integers. In JavaScript the result of 17 / 4 is 4.25, and % also works with decimal numbers. In both, the sign of the remainder is the sign of the number on the left.",
        ],
      ],
      [
        "Random numbers",
        [
          "Math.random() gives a number between 0 and 1; it can give 0 but never 1. Multiply it by 6 and round down to get 0-5; add 1 to get 1-6. If you use Math.round, the numbers at both ends come up half as often as the others.",
          "The result changes on every run, so the example prints whether the number is in range, not the number itself. Math.random is not suitable for creating passwords or security codes.",
        ],
      ],
    ],
    terimler: [
      "A sign that performs an operation on values, such as +, * and %.",
      "The % sign, which gives the remainder of a division.",
      "Which operation is done first when there are no parentheses.",
    ],
    hatalar: [
      [
        "Writing an average as a + b / 2",
        "b / 2 is done first; only the second number is divided.",
        "Write (a + b) / 2.",
      ],
      [
        "Finding the page count with Math.round",
        "23 / 10 = 2.3 becomes 2 when rounded; the last 3 products are not shown.",
        "Use Math.ceil.",
      ],
      [
        "Using ^ for powers",
        "^ is an operation on bits; the result of 2 ^ 3 is 1.",
        "Write 2 ** 3.",
      ],
    ],
    gercek: [
      "A video player shows 367 seconds as 6 minutes 7 seconds: Math.floor(367 / 60) and 367 % 60.",
      "To colour table rows alternately, the program looks at the remainder of the row number divided by 2.",
    ],
  },
  "javascript.j02-esitlik": {
    baslik: "== versus ===",
    ozet: "Compare without type conversion and avoid surprising results.",
    neden:
      "JavaScript has two ways to ask about equality. == converts types with its own rules before comparing and gives surprising results. === does no conversion; it asks exactly what you wrote.",
    kullanim:
      "Checking a password, choosing from a menu, filtering: you ask about equality wherever you write a condition.",
    giris: [
      [
        "=== also asks about the type",
        [
          "=== gives true if both the type and the value are the same. == converts the text '5' to a number and then compares. Their opposites are the operators !== and !=.",
        ],
      ],
      [
        "Why is == unreliable?",
        [
          "The conversion rules are not what you would expect. All of the lines below print true. Use === instead of memorising the rules.",
        ],
      ],
      [
        "Comparing sizes",
        [
          "With numbers <, >, <= and >= work as you expect. When two texts are compared, dictionary order is used: '10' is less than '9' because the character 1 comes before 9. Convert numbers that come from a form first.",
        ],
      ],
    ],
    ayrinti: [
      [
        "For objects, equality asks about identity",
        [
          "Two arrays or objects are not equal if they are stored in different places, even when their contents are the same. === asks “are these two the same object?”.",
        ],
      ],
      [
        "The one common use of ==",
        [
          "deger == null asks in one go whether the value is null or undefined. Some teams accept only this use. The same thing can be written as deger === null || deger === undefined.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "C++ has only ==, and incompatible types usually do not compile. For std::string and std::vector, == compares the contents. In JavaScript texts are compared by content and arrays by identity.",
        ],
        [
          ["Comparison", "C++", "JavaScript (===)"],
          ["Two texts", "Contents", "Contents"],
          ["Two arrays", "vector: contents", "Is it the same object?"],
          ['5 with "5"', "Does not compile", "false"],
        ],
      ],
    ],
    terimler: [
      "=== : comparison without converting types.",
      "== : comparison that converts types if needed.",
    ],
    hatalar: [
      [
        "Writing if (secim = 1)",
        "A single = makes an assignment; the condition is always true and secim changes.",
        "Write if (secim === 1).",
      ],
      [
        "Comparing text from a form with a number using ===",
        "'1' === 1 gives false; no option of the menu is entered.",
        "Convert with Number first, or compare with '1'.",
      ],
      [
        "Asking about the contents of two arrays with ===",
        "Separate arrays are not equal even if their contents are the same.",
        "Compare the elements one by one or with join.",
      ],
    ],
    gercek: [
      "Code checking tools can report the use of ==; ESLint does this when the eqeqeq rule is turned on.",
      "When the stock box is left empty, '' == 0 is true, so the screen shows a field that was never filled in as “out of stock”.",
    ],
  },
  "javascript.j03-if-else": {
    baslik: "if and else",
    ozet: "Let the program choose its way depending on the situation.",
    neden:
      "The same program should suggest an umbrella in the rain and sunglasses in the sun. if lets a program choose its way according to the situation.",
    kullanim:
      "Letter grades, shipping fees, login checks, stock warnings: everywhere there is a rule.",
    giris: [
      [
        "One condition, two ways",
        [
          "If the condition in parentheses is true, the first pair of braces runs; otherwise the else part runs. They never both run. else is optional.",
        ],
      ],
      [
        "Conditions in order",
        [
          "else if is tried from top to bottom and stops at the first true condition. That is why only B is printed for a score of 85; 85 >= 50 is true as well, but the program never gets there.",
        ],
      ],
    ],
    ayrinti: [
      [
        "If the order is wrong",
        [
          "If the widest condition is written first, the others never get their turn. Below, a score of 95 gets a C. Ordering from high to low or writing the full range solves the problem.",
        ],
      ],
      [
        "Leaving early",
        [
          "Dealing with invalid cases at the start instead of writing nested ifs makes the code flatter. return leaves the function at once; you will see functions in detail later.",
        ],
      ],
      [
        "Use braces",
        [
          "Braces are not required for a single line; but when you add a second line, that line stays outside the if. Below, the second line runs even when the condition is false.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "The syntax is the same. The difference is in the value of the condition: in JavaScript a text, an array or null can also be a condition and counts as true or false.",
        ],
      ],
    ],
    terimler: [
      "An expression that counts as true or false.",
      "The statements between braces.",
      "Returning from a function at once in an invalid case.",
    ],
    hatalar: [
      [
        "Writing if (puan >= 50);",
        "The semicolon after the condition is an empty statement; the block below always runs.",
        "Do not put a semicolon after the condition.",
      ],
      [
        "Ordering the conditions from low to high",
        "The first true condition is chosen; the wide condition hides the others.",
        "Write the narrowest condition first.",
      ],
    ],
    gercek: [
      "When you send money, a bank application asks in order: is the amount valid, is the balance enough, has the daily limit been passed? The first problem is shown to the user.",
      "A weather application chooses an icon according to the temperature.",
    ],
  },
  "javascript.j03-for": {
    baslik: "for and for...of",
    ozet: "Repeat a job a number of times and go through the items of an array.",
    neden:
      "You do not write a hundred lines of code to print a hundred lines. for repeats a job a certain number of times.",
    kullanim:
      "When you handle every element of a list, add up a total or draw a table.",
    giris: [
      [
        "The three parts of the loop",
        [
          "It is written as for (start; condition; increase). The start runs once. Then the condition is asked; if it is true the body runs, then the increase, and the condition is asked again.",
          "The program below adds the numbers from 1 to 5. toplam is defined before the loop; if it were defined inside, it would be reset in every round.",
        ],
      ],
      [
        "Going through an array",
        [
          "The first element of an array has number 0; the number of the last element is one less than the length. An array is an ordered list written with square brackets, and it is covered in detail in module J05. That is why the condition is i < dizi.length.",
        ],
      ],
      [
        "for...of",
        [
          "If you do not need the position, for...of gives you the elements directly. You also cannot get the limit wrong.",
        ],
      ],
    ],
    ayrinti: [
      [
        "break and continue",
        [
          "break ends the loop. continue cuts only that round short and moves on to the next one.",
        ],
      ],
      [
        "Nested loops",
        [
          "The inner loop runs from start to end in every round of the outer one. If the two loops make 3 and 2 rounds, the body runs 6 times.",
        ],
      ],
      [
        "for...in is not for arrays",
        [
          "for...in gives the property names of an object. If you use it on an array you get the positions as text, and adding turns into joining.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "The classic for is the same; you only write let i instead of int i. The counterpart of for (int x : dizi) in C++ is for (const x of dizi). Going past the end of an array is undefined behaviour in C++; in JavaScript it gives undefined.",
        ],
      ],
    ],
    terimler: [
      "A structure that repeats a block as long as a condition holds.",
      "One run of the loop body.",
      "The position of an element in an array; it starts at 0.",
    ],
    hatalar: [
      [
        "Writing i <= dizi.length",
        "In the last round dizi[length] is read and gives undefined.",
        "Write i < dizi.length.",
      ],
      [
        "Defining the total inside the loop",
        "It is reset in every round and cannot be seen from outside either.",
        "Write the line let toplam = 0 before the loop.",
      ],
      [
        "Writing the increase in the wrong direction",
        "With i = 10; i > 0; i++ the condition stays true and the loop never ends.",
        "Use i-- in a loop that counts down.",
      ],
    ],
    gercek: [
      "The total of an invoice is found by adding the row amounts one by one.",
      "When the song you are looking for is found in a playlist, break ends the search.",
    ],
  },
};
