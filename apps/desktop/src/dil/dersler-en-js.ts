/**
 * JavaScript'in ilk altı dersinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS: Record<string, DersCevirisi> = {
  "javascript.j00-javascript-nedir": {
    baslik: "What is JavaScript?",
    ozet: "Tell the language, the engine and the browser apart, and see where your code runs.",
    neden:
      "JavaScript is the programming language that makes web pages interactive. A list that changes when you press a button and a form that is checked before it is sent are both written in it. Knowing where the code runs helps you tell what comes from the language and what comes from the browser.",
    kullanim:
      "It is used in pages that run in a browser, in servers written with Node.js, and in desktop and phone apps.",
    giris: [
      [
        "Language, engine and environment",
        [
          "JavaScript is a language: its rules are written in the ECMAScript standard. The program that reads and runs your text is called an engine. Chrome and Edge use V8, Firefox uses SpiderMonkey, and this application uses QuickJS.",
          "The program that contains the engine is called the environment. A browser is an environment, and it gives the engine extra tools: document to reach the page, setTimeout to wait, fetch to request data. These belong to the environment, not to the language.",
          "The program below uses only the language itself and the console, so it gives the same result in a browser, in Node.js and here.",
        ],
      ],
      [
        "Three languages, three jobs",
        [
          "Three languages build a web page together. HTML describes the content, CSS the appearance and JavaScript the behaviour. In the example below the page arrives ready in HTML, and JavaScript only changes the text of the heading.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Does a name come from the language or the environment?",
        [
          "The typeof operator shows whether a name is defined, without causing an error. Array and Math exist in every engine. document exists only in environments that have a page, and process exists only in Node.js.",
        ],
      ],
      [
        "Is it related to Java?",
        [
          "The names are similar, but they are two separate languages. Their rules, the way they run and the places they are used are different. You do not need Java to learn JavaScript.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "A C++ program is compiled first, which produces an executable file. JavaScript source is given straight to the engine, which can turn it into machine code while it runs. You do not write the types of variables, and you do not free memory by hand; the engine clears objects that are no longer used.",
        ],
        [
          ["", "C++", "JavaScript"],
          ["Running", "Compiled first", "The engine takes the source directly"],
          ["Type", "Written: int adet", "Comes from the value: let adet"],
          [
            "Memory",
            "You manage the lifetime of objects",
            "The engine cleans up",
          ],
          ["Entry point", "The main function", "The first line of the file"],
        ],
      ],
    ],
    terimler: [
      "The program that reads and runs JavaScript code.",
      "The program that contains the engine and gives it extra tools, such as a browser.",
      "The name of the standard that defines the rules of JavaScript.",
    ],
    hatalar: [
      [
        "Trying to use document in Node.js",
        "document is an object given by the browser, not by the language; there is no page in Node.js.",
        "Run code that works with a page in the browser.",
      ],
      [
        "Thinking JavaScript is short for Java",
        "The names are similar for historical reasons; the languages are different.",
        "Type the full word “JavaScript” when you search for resources.",
      ],
    ],
    gercek: [
      "When you add a product to the cart in an online store, the total changes without reloading the page. The code that calculates the total and writes it on the page is JavaScript.",
      "The check that tells you your password is too short before you send the sign-up form is JavaScript running in the browser.",
    ],
  },
  "javascript.j00-ilk-program": {
    baslik: "Your first program",
    ozet: "Write a few lines, run them and learn to recognise a syntax error.",
    neden:
      "A program is a set of instructions given to the computer in order. Reading your first program line by line shows you how to follow the code in all later lessons.",
    kullanim:
      "Programs of a few lines are written for small calculations, for trying out an idea and for finding errors. The browser console and the lab in this application exist for this.",
    giris: [
      [
        "Lines run from top to bottom",
        [
          "The program below does three things: it stores a price, stores a quantity, then multiplies them and prints the result. The engine runs the lines in the order they are written.",
          "const gives a name to a value. console.log prints the value in parentheses to the console. Each instruction is called a statement and ends with a semicolon.",
        ],
      ],
      [
        "Text and numbers are different",
        [
          "Text inside quotes stays exactly as it is. Without quotes, 5 + 3 is calculated. There is no difference between single and double quotes; just close with the same quote you opened with.",
        ],
      ],
      [
        "Comments",
        [
          "Everything from // to the end of the line does not exist for the engine; it is for the person reading. For several lines use /* and */. A good comment does not say what the code does, but why it is done that way.",
        ],
      ],
    ],
    ayrinti: [
      [
        "With a syntax error the program never starts",
        [
          "The engine reads the whole file first. If a parenthesis or quote is not closed, no line runs at all; even the output of the correct lines above does not appear. When you run this example you will see an explanation of the error and its line.",
        ],
      ],
      [
        "Errors that happen while running",
        [
          "A program whose syntax is correct can still stop while it runs. In that case the lines before the error have run and the lines after it have not.",
        ],
      ],
      [
        "Are semicolons required?",
        [
          "The engine adds most missing semicolons at the end of lines by itself. Even so, a line that starts with a parenthesis or a square bracket can be joined to the wrong place. In the lessons we end every statement with one, so you do not have to memorise the exceptions.",
        ],
      ],
    ],
    terimler: [
      "A single instruction that the engine carries out.",
      "An explanation written for people; the engine skips it.",
      "Code that breaks the rules of the language; the program never starts.",
    ],
    hatalar: [
      [
        "Writing Console.log",
        "JavaScript treats upper and lower case letters as different; there is no object called Console.",
        "Write console.log.",
      ],
      [
        "Writing text without quotes: console.log(Merhaba)",
        "A word without quotes is treated as a variable name, which causes the error “Merhaba is not defined”.",
        "Write console.log('Merhaba').",
      ],
    ],
    gercek: [
      "To check the total at a till, typing 3 * 45 + 2 * 15 in the console is faster than opening a calculator.",
      "To understand what a function returns, developers often write a test program of a few lines first.",
    ],
  },
  "javascript.j00-konsol": {
    baslik: "The console and console.log",
    ozet: "Print values, use template literals and show data as a table.",
    neden:
      "You cannot see what happens inside a program while it runs; the console opens a window for you. Knowing how to print values properly is half of finding errors.",
    kullanim:
      "The same console object is used in the developer tools you open with F12 in a browser, in the Node.js command window and in the Output section of this lab.",
    giris: [
      [
        "Printing several values",
        [
          "console.log takes every value separated by commas and writes them on one line with a space between them. An empty call just leaves a blank line.",
        ],
      ],
      [
        "Template literals",
        [
          "In text written with backticks, ${ } inserts a value. The expression inside the braces is calculated first and its result is placed in the text. In long messages this is easier to read than joining with +.",
        ],
      ],
      [
        "Warning and error lines",
        [
          "console.warn and console.error also print values. The console shows them in different colours; they do not stop the program.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Printing lists and objects",
        [
          "The console shows arrays with square brackets and objects with braces. It puts quotes around text inside them, so you can tell the text '5' from the number 5.",
        ],
      ],
      [
        "Viewing data as a table",
        [
          "console.table splits a list of objects that share the same properties into rows and columns.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "std::cout does not move to a new line by itself; you have to write \\n. console.log moves to a new line at the end of every call and puts spaces between the values.",
        ],
      ],
    ],
    terimler: [
      "The developer window that shows the messages of a program.",
      "Text written with backticks that can contain values inside ${ }.",
      "A piece of code that gives a value when it is calculated, such as 3 * fiyat.",
    ],
    hatalar: [
      [
        "Writing a template with single quotes: '${ad}'",
        "Values are inserted only inside backticks; with single quotes ${ad} is printed as it is.",
        "Start and end the text with backticks.",
      ],
      [
        "Thinking that a console.error line stops the program",
        "error only prints a red message; the next line still runs.",
        "Use throw to stop the program; you will see it in the lesson on handling errors.",
      ],
    ],
    gercek: [
      "When the total on a payment page is wrong, a developer prints the subtotal, the discount and the shipping cost one by one to find the step where it breaks.",
      "Live sites write warnings with console.warn, so they can be filtered separately from error lines.",
    ],
  },
  "javascript.j01-let-const-var": {
    baslik: "let, const and var",
    ozet: "Name a value and decide whether it will change or not.",
    neden:
      "A program gives names to the values it will use later. Saying from the start whether a name can change lets the engine catch values that are overwritten by mistake.",
    kullanim:
      "A price, a score, a user name, a counter: every value stored in a program is kept under a name.",
    giris: [
      [
        "const: a name that will not change",
        [
          "A name given with const stays tied to the value it was defined with. If you try to assign another value later, the program stops with an error. This is protection, not an obstacle: you notice at once when a rate is changed by mistake.",
          "Write const first. Use let if the value really has to change.",
        ],
      ],
      [
        "let: a name that can change",
        [
          "The = sign gives a new value to a name declared with let. Do not write let again in the second assignment; that would declare the same name twice and cause a syntax error.",
        ],
      ],
      [
        "A variable without a value",
        [
          "A variable declared with let but given no value has the value undefined. It means “no value has been set yet”. const requires a value when it is declared.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An array inside a const can change",
        [
          "const ties the name to the value; it does not freeze what is inside the value. Adding an item to an array does not tie the name to something else, so it is not an error. Tying the name to a new array is an error. An array, written with square brackets, is an ordered list of values; push adds an item to the end. Arrays are covered in module J05.",
        ],
      ],
      [
        "Why is var not used?",
        [
          "var is how variables were declared before let and const existed. It leaks out of braces and does not complain when the same name is declared twice. You will see it in old code; do not use it in new code.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ you write the type of a variable and it never changes. In JavaScript the type belongs to the value: the same let name can hold a number first and text later. The language allows it, but readers are confused; let one name hold one kind of value.",
        ],
      ],
      [
        "Rules for names",
        [
          "A name starts with a letter, _ or $; it cannot start with a digit or contain spaces or hyphens. Several words are joined as in sonAd. Upper and lower case letters are different: puan and Puan are two separate names.",
        ],
      ],
    ],
    terimler: [
      "A name given to a value.",
      "Putting a value into a name with the = sign.",
      "The value of a variable that has not been given one.",
    ],
    hatalar: [
      [
        "Assigning a new value to a const",
        "A const name is tied to its first value; a TypeError occurs.",
        "Use let if the value will change.",
      ],
      [
        "Writing let again in the second assignment",
        "The same name cannot be declared twice in the same scope; the program never starts.",
        "Write only puan = 20.",
      ],
      [
        "Thinking = asks whether two values are equal",
        "= assigns; equality is asked with ===.",
        "Use === in comparisons.",
      ],
    ],
    gercek: [
      "In payment code the tax rate is declared with const; if another line changes it by mistake, the error is seen before release.",
      "In a game the score is kept with let because it changes all the time, and the width of the map is kept with const.",
    ],
  },
  "javascript.j01-veri-turleri": {
    baslik: "Data types",
    ozet: "Numbers, text, boolean values, null and undefined.",
    neden:
      "The same + sign adds numbers and joins text. Knowing the type of a value is the first step to understanding why a program gives an unexpected result.",
    kullanim:
      "Everything that comes from a form is text, a calculation needs numbers, and settings are either true or false. The difference between types appears in every program.",
    giris: [
      [
        "The types you will use most",
        [
          "number is for numbers; there is no separate type for whole and decimal numbers. string is text. boolean is only true or false. The typeof operator gives the name of a value's type.",
        ],
      ],
      [
        "undefined and null",
        [
          "undefined means “no value has been set yet”; the engine gives it by itself. null means “empty on purpose”; the programmer writes it. For example, you use null if a phone number was asked for but the user has no phone.",
        ],
      ],
      [
        "Arrays and objects",
        [
          "When several values are kept together the type is object. An array is an object too; ask whether something is an array with Array.isArray.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Decimal numbers are not stored exactly",
        [
          "Numbers are kept in binary with 64 bits. 0.1 cannot be written exactly in binary; the nearest value is stored, and small differences show up in sums. This is why it is common to calculate money in whole kurus, or to round the result with toFixed when showing it.",
        ],
      ],
      [
        "Special numbers: NaN and Infinity",
        [
          "A calculation whose result is not a number gives NaN. Dividing by zero does not cause an error; it gives Infinity. NaN is not equal to anything, not even to itself; test for it with Number.isNaN.",
        ],
      ],
      [
        "Very large whole numbers",
        [
          "The number type keeps every whole number up to 9 007 199 254 740 991 without loss. If you need a larger one, put n at the end of the number; that is a separate type called bigint.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ int, double, char and bool are separate types, and 7 / 2 is an integer division. JavaScript has one ordinary number type, and 7 / 2 gives 3.5. There is no separate type for a single character; 'A' is a string.",
        ],
      ],
    ],
    terimler: [
      "What a value is and which operations can be done with it.",
      "A value that is not made of parts, such as a number, text, a boolean, null or undefined.",
      "The result of an invalid number operation.",
    ],
    hatalar: [
      [
        "Expecting typeof null to give null",
        "For historical reasons typeof null gives object.",
        "Test with deger === null.",
      ],
      [
        "Comparing decimal results with ===",
        "0.1 + 0.2 === 0.3 gives false; the stored values differ very slightly.",
        "Use whole numbers such as kurus, or check whether the difference is very small.",
      ],
      [
        "Writing deger === NaN",
        "NaN is not equal to itself, so the condition is never true.",
        "Use Number.isNaN(deger).",
      ],
    ],
    gercek: [
      "Online stores usually keep prices as whole numbers in kurus; 19.90 lira is 1990 kurus.",
      "In a user profile, null can mean “birthday not entered” while undefined means “field not loaded yet”.",
    ],
  },
  "javascript.j01-tur-donusumleri": {
    baslik: "Type conversion",
    ozet: "Safely turn a number that arrives as text into a real number.",
    neden:
      "The 12 typed by a user reaches the program as the text '12'. If you add 3 without converting it, the result is 123, not 15. This is one of the errors beginners meet most often.",
    kullanim:
      "In form fields, prompt answers, files and address bar data, numbers arrive as text.",
    giris: [
      [
        "A number that arrives as text",
        [
          "prompt always gives text. If either side is text, + joins them; -, * and / try to turn both sides into numbers. This is why the error shows only in addition.",
        ],
      ],
      [
        "Converting on purpose",
        [
          "Number(text) gives the number if the whole text is a number, otherwise NaN. String(value) converts to text and Boolean(value) converts to a boolean.",
        ],
      ],
      [
        "Catching input that cannot be converted",
        [
          "The user may type words instead of a number. Test the result with Number.isNaN before you start calculating. if runs its block when the condition in parentheses is true; module J03 covers it in detail.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Number, parseInt and parseFloat",
        [
          "parseInt reads the whole number at the start and drops the rest. It is useful for '12px', but it also silently accepts wrong input such as '12abc'. Number is safer for user input. Writing 10 as the second value of parseInt means base ten.",
        ],
      ],
      [
        "Values treated as true or false",
        [
          "A value written inside if is converted to a boolean. false, 0, '' (empty text), null, undefined and NaN count as false. Almost everything else counts as true, even an empty array and the text '0'.",
        ],
      ],
      [
        "Decimals with a comma",
        [
          "JavaScript expects a dot as the decimal separator. Number gives NaN for the text '12,5'. If you accept Turkish input, turn the comma into a dot first.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ std::cin >> yas converts the text it reads to the type of the variable, and the stream enters an error state if that fails. In JavaScript you do the conversion yourself and a failure arrives as NaN; the program does not stop.",
        ],
      ],
    ],
    terimler: [
      "Producing the equivalent of a value in another type.",
      "A conversion the engine makes by itself during an operation.",
      "A value that behaves like false in a condition: 0, '', null, undefined, NaN, false.",
    ],
    hatalar: [
      [
        "Adding to a prompt answer without converting it",
        "'20' + 1 gives the text '201'.",
        "Write Number(yanit) + 1.",
      ],
      [
        "Reading user input with parseInt",
        "'12abc' is accepted as 12; the wrong input goes unnoticed.",
        "Use Number and check for NaN.",
      ],
      [
        "Treating an empty field as a number",
        "Number('') gives 0.",
        "First check yanit.trim() === ''.",
      ],
    ],
    gercek: [
      "The 2 typed in the quantity box of a cart is text. If it is added without converting, 1 + '2' gives '12' and the screen shows 12 items instead of 3.",
      "Prices read from a CSV file arrive as text; in a Turkish file the comma is the decimal separator and must be turned into a dot first.",
    ],
  },
};
