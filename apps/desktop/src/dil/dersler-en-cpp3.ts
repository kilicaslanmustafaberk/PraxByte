/**
 * C++ eğitiminin karar ve döngü derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_CPP3: Record<string, DersCevirisi> = {
  "cpp.c04-if-else": {
    baslik: "if, else if and else",
    ozet: "Learn to run different lines depending on a condition, the order of an else if chain, nested conditions and mixing up = with ==.",
    neden:
      "The programs you have written so far ran the same lines every time. The if statement gives a program the power to choose: if the balance is enough, give the money; if not, warn.",
    kullanim:
      "It is used in almost every program: working out a letter grade, checking the balance in a cash machine, parking fee bands, checking a password and catching wrong input.",
    giris: [
      [
        "if: run it if the condition is true",
        [
          "In if (condition) { ... } the statements inside the curly braces run if the condition is true; if it is false they are skipped and the program continues from the line after the block.",
          "The condition is written in parentheses and is an expression whose result is a bool: it is built with comparison or logical operators.",
        ],
      ],
      [
        "else: if the condition is false",
        [
          "The else block runs when the if condition is false. Exactly one of the two blocks always runs; never both and never neither.",
        ],
      ],
      [
        "The else if chain",
        [
          "If there are more than two cases, a chain is built with else if. The conditions are tried in order from top to bottom; the block of the first true condition runs and the rest of the chain is skipped.",
          "That is why the order matters: for letter grades the highest limit (85) must be tried first. If there is an else without a condition at the end, it runs when no condition is true.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Nested if",
        [
          "You can write another if inside an if block. The inner one is not tried at all unless the outer condition is true. For example, for permission to drive, first the age is checked and then the licence.",
          "Very deep nesting makes code hard to read. If two conditions lead to the same result, joining them with && is usually easier to read.",
        ],
      ],
      [
        "Mixing up = and ==",
        [
          "When you write if (x = 5), x is given the value 5 and the value of the condition becomes 5; a value other than zero counts as true, so the block always runs. There is no compile error, which is why this is dangerous.",
          "With /W4 MSVC usually reports this with a warning. Reading warnings and removing them is a good habit.",
        ],
      ],
      [
        "Always write the curly braces",
        [
          "If a block has a single statement the braces can be left out; but if a second line is added later, that line does not belong to the if and always runs. In these lessons every if and else has braces.",
          "Also, putting a semicolon after the condition, as in if (condition); creates an empty statement; the block that follows runs regardless of the condition.",
        ],
      ],
    ],
    terimler: [
      "A statement that runs a block if the condition is true.",
      "The block that runs when the if condition is false.",
      "A group of statements inside curly braces.",
      "Another if placed inside an if block.",
    ],
    hatalar: [
      [
        "Writing = in the condition",
        "An assignment is made and the condition is judged by the assigned value; a value other than zero is always true.",
        "Use == for equality and read the /W4 warnings.",
      ],
      [
        "Wrong order in an else if chain",
        "If puan >= 50 is tried first, a score of 90 also satisfies it; the chain stops there and an A is never given.",
        "Order the limits from the strictest to the widest (85, 70, 50).",
      ],
      [
        "A semicolon after the condition",
        "if (x > 0); is an empty statement; the next block does not depend on the condition and always runs.",
        "Do not put a semicolon at the end of the if line; open { directly.",
      ],
      [
        "A block of several lines without braces",
        "Without braces only the first statement belongs to the if; the second line runs in every case.",
        "Write { } even for a single line.",
      ],
    ],
    gercek: [
      "Exam systems turn a score into a letter grade with an else if chain.",
      "If the amount asked for is larger than the balance, a cash machine does not give the money and shows a warning.",
      "Parking machines choose different fee bands with else if, depending on the length of the stay.",
    ],
    notlar: [
      "We will find the letter grade of a student whose score is 72. harf is started so that it stays F if no condition holds.",
      "puan = 72.",
      "harf = 'F' (the default value).",
      "puan >= 85 → 72 >= 85 is false. The A block is skipped and the next else if is tried.",
      "puan >= 70 → 72 >= 70 is true. This block is entered.",
      "harf = 'B'. Because one condition was true, the rest of the chain (puan >= 50) is not tried at all.",
      "The line after the chain runs and prints the result.",
    ],
  },
  "cpp.c05-for-dongusu": {
    baslik: "The for loop",
    ozet: "Learn to write a counted loop on one line, count backwards and in steps, off-by-one errors and a first look at range-based for.",
    neden:
      "Repetitions whose number of rounds is known from the start are very common: from 1 to 10, for 12 months, for 5 students. The for loop puts the start, the condition and the update on one line, so such loops are written with fewer mistakes.",
    kullanim:
      "Multiplication tables, factorials, the average of a certain number of measurements, monthly payment tables and going through the elements of an array are written with for.",
    giris: [
      [
        "The three parts of the for line",
        [
          "In for (start; condition; update) { body } the start runs once, before the loop is entered. The condition is checked before every round. The update runs at the end of every round, after the body.",
          "for (int i = 1; i <= 3; i++) is read like this: set i to 1; run the body as long as i is less than or equal to 3; after every round increase i by 1.",
        ],
      ],
      [
        "for and while do the same job",
        [
          "Every for loop can be turned into a while loop. Because for shows the four parts (start, condition, body, update) in one place, it is easier to read in loops with a counter.",
        ],
        [
          ["Part", "for", "while"],
          ["Start", "int i = 1;", "int i = 1; (before the loop)"],
          ["Condition", "i <= 3;", "while (i <= 3)"],
          ["Body", "{ ... }", "{ ... }"],
          ["Update", "i++", "i++; (at the end of the body)"],
        ],
      ],
      [
        "A loop with a counter: multiplication table",
        [
          "The counter variable (i) can be used in the body. The program below prints the first 5 lines of the multiplication table of 7.",
        ],
      ],
      [
        "Counting backwards and skipping",
        [
          "The update does not have to be i++: i-- counts backwards and i += 2 goes in steps of two. The condition must match the update: when you count backwards it should be something like i >= 1.",
        ],
      ],
    ],
    ayrinti: [
      [
        "One too few or one too many",
        [
          "The most common loop mistake is a limit that is one too small or one too large (off-by-one error). To count from 1 to 10 you use i = 1 and i <= 10, or i = 0 and i < 10 (with i + 1 as the value); if you write i = 1 and i < 10, 10 is left out.",
          "To be sure, fill in the table by hand with a small limit (for example 3): what is i in the first and the last round?",
        ],
      ],
      [
        "The scope of the counter variable",
        [
          "The i defined on the for line exists only inside the loop. If i is used after the loop, the compiler gives an “undeclared name” error. If you need the value after the loop too, define the variable before the loop.",
        ],
      ],
      [
        "Range-based for (introduction)",
        [
          "Since C++11 there is a short form that goes through every element of a list in order: for (int x : liste). No counter, condition or update is written; the loop ends on its own at the end of the list. It will be used more in the lesson on arrays.",
        ],
      ],
      [
        "Choosing a type for large results",
        [
          "Values that grow fast, such as factorials, easily go over the limit of int: 13! = 6 227 020 800 does not fit in a 32-bit int, and signed overflow is undefined behaviour. That is why fakt was defined as long long in the trace; after 20! even that is not enough.",
        ],
      ],
    ],
    terimler: [
      "A loop in which a counter changes from a start to a limit.",
      "The expression on the for line that runs after every round (for example i++).",
      "A loop that makes one round too few or too many.",
      "A form of for that goes through every element of a list in order.",
    ],
    hatalar: [
      [
        "Mixing up < and <=",
        "With i < 10 the value 10 is never handled; with i <= 10 it is. The difference is a single round and is easy to miss.",
        "Check by writing down the value of i in the first and the last round.",
      ],
      [
        "Putting a semicolon on the for line",
        "for (...); repeats an empty body; the real block runs once after the loop.",
        "End the for line directly with {.",
      ],
      [
        "Writing the update in the wrong direction",
        "If you write i++ while counting backwards, the condition may stay true for ever.",
        "Check that the condition and the update point in the same direction.",
      ],
      [
        "Changing the counter inside the loop as well",
        "Changing i in the body makes the number of rounds hard to predict.",
        "Change the counter only with the update on the for line.",
      ],
    ],
    gercek: [
      "Loan calculators produce a payment table for 12 or 24 months with a for loop.",
      "School software works out the average mark of every student in a class with for.",
      "A factory report adds up the production of each of the 8 hours of a shift with for.",
    ],
    notlar: [
      "4! = 1 × 2 × 3 × 4 will be calculated.",
      "n = 4.",
      "fakt = 1 (multiplying by 1 changes nothing).",
      "Start: i = 1. Condition: 1 <= 4 is true → round 1.",
      "fakt *= i → 1 × 1 = 1.",
      "Update: i++ → 2. Condition: 2 <= 4 is true → round 2.",
      "fakt = 1 × 2 = 2.",
      "i → 3. 3 <= 4 is true → round 3.",
      "fakt = 2 × 3 = 6.",
      "i → 4. 4 <= 4 is true → round 4 (the last round).",
      "fakt = 6 × 4 = 24.",
      "i → 5. 5 <= 4 is false: the loop ends. i cannot be used after this.",
      "The line after the loop prints the result. The body ran 4 times.",
    ],
  },
};
