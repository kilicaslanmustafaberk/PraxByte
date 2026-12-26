/**
 * JavaScript eğitiminin karar, fonksiyon ve dizi derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts
 * ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS3: Record<string, DersCevirisi> = {
  "javascript.j02-mantiksal": {
    baslik: "Logical operators",
    ozet: "And, or, not; default values and the ternary operator.",
    neden:
      "Real conditions do not end with one question: “older than 18 and a member” or “a student or over 65”. Logical operators join small questions together.",
    kullanim:
      "Discount rules, permission checks, form validation and default values.",
    giris: [
      [
        "And, or, not",
        [
          "&& gives true if both sides are true, || if at least one is true. ! reverses the result. && is done before ||; when you mix them, use parentheses.",
        ],
      ],
      [
        "Asking about a range",
        [
          "“Between 1 and 100” needs two separate questions. The mathematical form 1 <= x <= 100 gives no error in JavaScript but the result is wrong: 1 <= x is calculated first, and the resulting true counts as 1 and is compared with 100.",
        ],
      ],
      [
        "Default value: ??",
        [
          "a ?? b gives b if a is null or undefined. It suits cases where the user has never chosen a setting and you want to use the default.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Short circuit",
        [
          "If the left side is false, && never looks at the right side; if the left side is true, || never does. So a call on the right may not run. Safe access relies on this. In the example, () => { … } defines a small function that runs when it is called; functions are covered in module J04.",
        ],
      ],
      [
        "Operators give the value itself",
        [
          "&& and || do not always give true or false; they give the value on the side where they stop. If you need a strict logical value, use Boolean(...) or !!.",
        ],
      ],
      [
        "The conditional operator",
        [
          "kosul ? a : b gives a if the condition is true, otherwise b. It replaces if for short choices. Do not nest it; it becomes hard to read.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ && and || always give a bool, and there is no ??. In JavaScript the result is the value itself, which is why you can write ad || 'Misafir'. Short circuit exists in both languages.",
        ],
      ],
    ],
    terimler: [
      "Not calculating the right side at all once the result is known.",
      "??: giving a fallback value only for null and undefined.",
      "A choice written as kosul ? a : b.",
    ],
    hatalar: [
      [
        "Writing gun === 'Cumartesi' || 'Pazar'",
        "The text on the right counts as true by itself; the condition is true every day.",
        "Write gun === 'Cumartesi' || gun === 'Pazar'.",
      ],
      [
        "Writing 1 <= x <= 100",
        "The intermediate true is turned into a number; the condition is always true.",
        "Write x >= 1 && x <= 100.",
      ],
      [
        "Using || everywhere for defaults",
        "If 0 and '' are valid values, they are lost.",
        "Use ??.",
      ],
    ],
    gercek: [
      "If a muted music app returns to fifty percent the next time it opens, the cause is very likely a line such as kayitliSes || 50.",
      "The “free delivery” rule: tutar >= 500 || uyelik === 'gold'.",
    ],
  },
  "javascript.j02-dogru-ve-yanlis-sayilanlar": {
    baslik: "Truthy and falsy values",
    ozet: "How do an empty string, 0 and an empty array behave in a condition?",
    neden:
      "When you write if (ad), ad is a text, not true or false. JavaScript itself counts every value in a condition as true or false; if you do not know the rule, a score of 0 is taken for “no score”.",
    kullanim:
      "Checking for empty fields, asking whether a list has items, optional settings.",
    giris: [
      [
        "A condition accepts any value",
        [
          "If you put a value that is not logical into a condition, the engine first turns it into true or false. Boolean(value) does the same conversion by hand.",
        ],
      ],
      [
        "Falsy values are a short list",
        [
          "false, 0, -0, 0n, empty text, null, undefined and NaN count as false (falsy). Everything else counts as true (truthy).",
        ],
      ],
      [
        "Surprising truthy values",
        [
          "An empty array and an empty object count as true, because there is an object. '0' and 'false' are not empty either: every text with a character in it counts as true.",
        ],
      ],
    ],
    ayrinti: [
      [
        "When 0 is a valid value",
        [
          "The question if (puan) also drops a student who scored 0. If the real question is “is there a value?”, compare with null and undefined.",
        ],
      ],
      [
        "|| versus ??",
        [
          "|| gives the right side if the left value counts as false. ?? moves to the right only for null and undefined. If 0, empty text and false are valid settings, use ??.",
        ],
        [
          ["Left value", "left || 50", "left ?? 50"],
          ["0", "50", "0"],
          ["''", "50", "''"],
          ["false", "50", "false"],
          ["null", "50", "50"],
          ["undefined", "50", "50"],
        ],
      ],
      [
        "&& and || return a value",
        [
          "These operators give the value where they stop, not true or false. && stops at the first falsy value, || at the first truthy one.",
        ],
      ],
      [
        "Double exclamation mark",
        [
          "!!value is a short way to turn a value into true or false. The first mark converts and reverses, the second reverses again. Boolean(value) says the same thing more clearly.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ too, 0 and nullptr are false in a condition. But a std::string cannot be written as a condition; you ask with empty(). In JavaScript empty text counts as false directly.",
        ],
      ],
    ],
    terimler: [
      "A value that behaves like true in a condition but does not have to be true.",
      "A value that behaves like false in a condition: false, 0, -0, 0n, '', null, undefined, NaN.",
    ],
    hatalar: [
      [
        "Testing that an array has items with if (dizi)",
        "An empty array counts as true as well.",
        "Write dizi.length > 0.",
      ],
      [
        "Writing sayi || 10 when 0 is valid",
        "0 counts as false and is replaced by 10.",
        "Write sayi ?? 10.",
      ],
      [
        "Thinking that the text 'false' is false",
        "Text with something in it counts as true.",
        "Compare it: metin === 'true'.",
      ],
    ],
    gercek: [
      "When an app returns to 50% after the volume was set to 0, the usual cause is || written instead of ??.",
      "Is the form field empty: if (!ad.trim()).",
    ],
  },
  "javascript.j03-switch": {
    baslik: "switch",
    ozet: "Write specific options one below the other, clear at a glance.",
    neden:
      "When the same value is compared with five options, the else if chain gets crowded. switch lists the options one below the other, visible at a glance.",
    kullanim:
      "For values with a fixed set of options, such as menu choices, command names and order states.",
    giris: [
      [
        "Listing the options",
        [
          "switch compares the value in parentheses with the case lines in order. It starts at the matching line and leaves when it sees break. If nothing matches, default runs.",
        ],
      ],
      [
        "Without break the next case runs too",
        [
          "The engine continues downwards from the match and does not stop until it sees break. The sign of a forgotten break is extra lines in the output.",
        ],
      ],
      [
        "One answer for several values",
        [
          "This behaviour is also used on purpose: empty cases are written one below the other and fall through to the shared line.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The comparison uses ===",
        [
          "switch does not convert types. The text '1' that came from the user does not match case 1.",
        ],
      ],
      [
        "Mapping with an object",
        [
          "If the answer for each option is just one value, reading it from an object is shorter. Objects are covered in detail in module J06.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ a case takes only constants such as integers, char and enum. In JavaScript you can write text and values of any type. The break rule is the same.",
        ],
      ],
    ],
    terimler: [
      "Running the next case as well because there is no break.",
      "The part that runs when no case matches.",
    ],
    hatalar: [
      [
        "Forgetting break",
        "The lines after the matching case run too.",
        "End each case with break or return.",
      ],
      [
        "Writing case puan > 50:",
        "case takes a value to compare, not a condition; true/false is compared with puan.",
        "Use if / else if for ranges.",
      ],
    ],
    gercek: [
      "Choosing a direction in a game from the key pressed: ArrowUp, ArrowDown, ArrowLeft, ArrowRight.",
      "Telling command names such as /yardim and /temizle apart in a chat bot.",
    ],
  },
  "javascript.j03-while": {
    baslik: "while and do...while",
    ozet: "Repeat while a condition holds and recognise an endless loop.",
    neden:
      "Sometimes you do not know in advance how many rounds are needed: asking until the right password is entered, saving until a target is reached.",
    kullanim:
      "When asking the user for valid input, in game loops, when splitting a number into its digits.",
    giris: [
      [
        "As long as the condition holds",
        [
          "while asks the condition first, runs the body if it is true, then asks again. The line that changes the condition must be inside the body.",
        ],
      ],
      [
        "Do first, then ask",
        [
          "do...while runs the body at least once. It suits asking the user a question, because you cannot know whether an answer is valid before you see it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The digits of a number",
        [
          "The remainder of a division by 10 gives the last digit; the whole-number quotient gives the rest. Without knowing how many digits there are, the loop ends when it reaches 0.",
        ],
      ],
      [
        "A loop that never ends",
        [
          "If the line that changes the condition is forgotten, the loop never ends. In a browser the page freezes. This lab stops a program that runs for 3 seconds without a pause. A loop written as while (true) on purpose must contain a break.",
        ],
      ],
      [
        "for or while?",
        [
          "If you know the number of rounds or walk through a list, use for; if the end depends on an event, while is clearer. Either can replace the other. The rules are the same in C++.",
        ],
      ],
    ],
    terimler: [
      "A loop whose condition is never false.",
      "Checking whether an incoming value follows the rule.",
    ],
    hatalar: [
      [
        "Not changing the variable that affects the condition inside the body",
        "The condition stays true; the program freezes.",
        "Make sure that every round has a line that gets closer to the end.",
      ],
      [
        "Writing while (yanit = 'evet')",
        "The assignment gives a value that always counts as true.",
        "Use ===.",
      ],
    ],
    gercek: [
      "In a loan account, instalments are taken month by month until the debt is zero; how many months it takes is known only at the end.",
      "A game goes on until the player has no lives left.",
    ],
  },
  "javascript.j04-fonksiyonlar": {
    baslik: "Functions",
    ozet: "Write a job once, call it by name, get its result back.",
    neden:
      "If you write the same calculation in three places, you must find and fix all three when the rule changes. A function lets you write a job once and call it by name.",
    kullanim:
      "VAT calculation, date formatting, form checks: any job that repeats or deserves a name.",
    giris: [
      [
        "Define and call",
        [
          "After the word function come the name, the parameters in parentheses and the work in braces. The definition alone runs nothing; you call the function by putting parentheses after its name.",
        ],
      ],
      [
        "return: giving the result back",
        [
          "return puts the value in place of the call and ends the function. This way you can store the result or use it in another calculation.",
        ],
      ],
      [
        "Without return the result is undefined",
        [
          "Printing to the screen and returning a value are different jobs. The function below prints but gives nothing back.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Default parameter",
        [
          "A parameter that is not given in the call is undefined. You can write a default value with =; it is used only when no value or undefined is given.",
        ],
      ],
      [
        "Too many and too few values",
        [
          "The engine does not check the number of values. Extra ones are dropped, missing ones become undefined. Instead of an error you see an odd result such as NaN.",
        ],
      ],
      [
        "Do not break the return line",
        [
          "If a line break comes right after the word return, the engine puts a semicolon there and the function returns undefined. Start the value on the same line.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "You do not write the types of the parameters and the return value. If you define two functions with the same name, there is no overloading as in C++; the later definition replaces the earlier one.",
        ],
      ],
    ],
    terimler: [
      "The name in the function definition.",
      "The value given in the call.",
      "The result that takes the place of the call.",
    ],
    hatalar: [
      [
        "Forgetting return",
        "The call gives undefined; the calculation becomes NaN.",
        "Give the result back with return.",
      ],
      [
        "Writing the function without parentheses: console.log(kdvli)",
        "No call is made; the function itself is printed.",
        "Call it as kdvli(100).",
      ],
    ],
    gercek: [
      "In shop code the discount rule lives in one function; when the campaign changes, only that is edited.",
      "Tests call small functions with sample values and check the result.",
    ],
  },
  "javascript.j04-ok-fonksiyonlari": {
    baslik: "Arrow functions",
    ozet: "Short syntax, implicit return and the difference in this.",
    neden:
      "A long definition is clutter when you hand a short job to another function. An arrow function does it in one line, and it is everywhere in modern JavaScript code.",
    kullanim: "In array methods, button events and timers.",
    giris: [
      [
        "Three spellings, same job",
        [
          "A function is a value too; it can be bound to a name with const. An arrow function has no word function; => goes between the parameters and the body.",
        ],
      ],
      [
        "A single expression returns by itself",
        [
          "Without braces, the value of the expression to the right of the arrow is returned. With braces you have written a block, and return is needed.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Number of parameters",
        [
          "With no parameters you write empty parentheses. With one parameter the parentheses may be left out; the lessons always write them, so the spelling does not change when you add a second one.",
        ],
      ],
      [
        "Returning an object",
        [
          "Braces after the arrow count as a block. If you are returning an object, put it in parentheses.",
        ],
      ],
      [
        "The this difference",
        [
          "In a normal function, this depends on how the function is called. An arrow function has no this of its own; it uses the one from the place where it is written. So do not use an arrow function as an object method. You will see this again in the lesson on objects.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "A C++ lambda wants to know inside [ ] what it takes from outside: [&](int a) { return a + x; }. JavaScript has no capture list; an arrow function sees the outer names by itself.",
        ],
      ],
    ],
    terimler: [
      "A short function written with =>.",
      "A function bound to a value or handed to another function.",
    ],
    hatalar: [
      [
        "Writing (n) => { n * 2 } and expecting a result",
        "A body with braces needs return; undefined is returned.",
        "Write (n) => n * 2 or { return n * 2; }.",
      ],
      [
        "Writing -> or => = instead of =>",
        "-> belongs to C++ and other languages; it causes a syntax error.",
        "Write the equals and greater-than signs together: =>",
      ],
    ],
    gercek: [
      "Saying what happens when a button is clicked: dugme.addEventListener('click', () => sayac++).",
      "Sorting a price list: fiyatlar.sort((a, b) => a - b).",
    ],
  },
  "javascript.j04-kapsam": {
    baslik: "Scope",
    ozet: "Find where a name is valid.",
    neden:
      "The same name can hold different values in two places. Knowing where a name is valid explains the “is not defined” error and values that change by accident.",
    kullanim: "In every program with more than one function.",
    giris: [
      [
        "A name lives in the block where it is defined",
        [
          "A name defined with let or const cannot be seen outside the braces that contain it. Code inside can see what is outside, but not the other way round.",
        ],
      ],
      [
        "The search goes from inside out",
        [
          "The engine looks for a name first in the current block and, if it is not there, in the next one outside. If the same name is defined again inside, the outer one is shadowed but does not change.",
        ],
      ],
      [
        "Definition or assignment?",
        [
          "With let in front, a new name is created. Without it, the value of the outer name changes. A single word changes the result.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The loop variable",
        [
          "A loop variable written with let lives only in the loop. One written with var is still there after the loop.",
        ],
      ],
      [
        "Use fewer global variables",
        [
          "A name defined at the outermost level can be changed by any function; it becomes hard to find who changed it. Pass the value as a parameter and take the result with return. In the example, [...sepet, urun] builds a new array with the old items followed by the new one.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "Block scope is the same. In C++ a local object is destroyed when the block ends. In JavaScript the value goes on living if an inner function still uses it; you will see this in the closure lesson.",
        ],
      ],
    ],
    terimler: [
      "The region where a name can be seen.",
      "An inner name covering the same name outside.",
      "An outermost name that every function can see.",
    ],
    hatalar: [
      [
        "Using a variable from inside a function outside it",
        "The name exists only in that block; you get an “is not defined” error.",
        "Give the value back with return.",
      ],
      [
        "Writing let inside by mistake",
        "The outer one does not change; a new local name is created.",
        "To change the existing one, write only ad = value.",
      ],
    ],
    gercek: [
      "In large projects every file has its own scope; the same name in two files does not clash.",
      "If both the campaign code and the delivery code change the basket total, the result depends on the order in which they run; that is why the value is passed as a parameter.",
    ],
  },
  "javascript.j04-hoisting": {
    baslik: "Hoisting",
    ozet: "Learn how names used before their definition behave.",
    neden:
      "Some names can be used before the line that defines them, others give an error. Knowing the difference makes the message “Cannot access before initialization” clear.",
    kullanim:
      "When reading old code and when writing functions at the end of the file.",
    giris: [
      [
        "A function definition is ready in advance",
        [
          "Before running the code, the engine scans the definitions. Definitions written with function are ready from the start, so the call may come before the definition.",
        ],
      ],
      [
        "let and const are not ready",
        [
          "The engine knows that the name exists but does not let you use it until the definition line. This stretch is called the temporal dead zone. Arrow functions follow the same rule because they are written with const.",
        ],
      ],
      [
        "var gives undefined",
        [
          "With var only the name is moved up, not its value. You see no error; you silently read undefined. This is one reason to avoid var.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Comparison",
        [
          "The table shows what happens when the name is used before its definition line.",
        ],
        [
          ["Spelling", "Before the definition"],
          ["function f() {}", "Can be called"],
          ["var x = 1", "undefined is read"],
          ["let x = 1 / const x = 1", "ReferenceError"],
          ["const f = () => {}", "ReferenceError"],
        ],
      ],
      [
        "What matters is running order, not line order",
        [
          "A function body can use a name that is defined later, as long as the call is made after the definition.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ you must write at least the declaration of a function before you call it. In JavaScript this is not needed for a function definition in the same file.",
        ],
      ],
    ],
    terimler: [
      "Recording definitions in the scope before the code runs.",
      "The stretch where a let or const name is in scope but cannot be used yet.",
    ],
    hatalar: [
      [
        "Calling an arrow function before its definition",
        "A name written with const is not ready; you get a ReferenceError.",
        "Move the call after the definition or use function.",
      ],
      [
        "Thinking the value was deleted when var gives undefined",
        "The value has not been assigned yet.",
        "Use let; the problem then shows up as an error message.",
      ],
    ],
    gercek: [
      "Many developers write the main flow at the top of the file and the helper function definitions below; this layout works thanks to hoisting.",
    ],
  },
  "javascript.j04-callback": {
    baslik: "Callbacks",
    ozet: "Pass the job to be done as a function.",
    neden:
      "“Do this when the button is pressed”, “call this when the list ends”: you give the work to be done as a function. This idea is the basis of events, array methods and timers.",
    kullanim: "addEventListener, setTimeout, array methods and sorting.",
    giris: [
      [
        "Giving a function as a value",
        [
          "When you write the name of a function without parentheses, you hand over the function itself. The receiver calls it at the right time. A function given this way is called a callback.",
        ],
      ],
      [
        "f or f()?",
        [
          "f is the function itself. f() runs it at once and gives its result. If you give a timer f(), the work is done immediately and the timer receives undefined.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Taking the rule from outside",
        [
          "The same function can do different work depending on the rule it is given. The filter method of arrays works like this.",
        ],
      ],
      [
        "Extra values",
        [
          "The caller may send more than one value; the callback takes what it wants. Array methods send the item, its index and the array. This can surprise you when you pass a ready-made function directly: parseInt takes the second value for a number base.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ you give a function pointer, a std::function or a lambda, and its type is known. In JavaScript every function is passed directly as a value; if something else is given where a function is expected, the error appears at the call.",
        ],
      ],
    ],
    terimler: [
      "A function given to another function, which calls it.",
      "A function that takes or returns a function.",
    ],
    hatalar: [
      [
        "Writing setTimeout(kaydet(), 1000)",
        "kaydet runs at once; nothing happens a second later.",
        "Write setTimeout(kaydet, 1000) or setTimeout(() => kaydet(5), 1000).",
      ],
      [
        "Forgetting return inside a callback",
        "The selection rule returns undefined; no item is selected.",
        "Write a single-expression arrow function or add return.",
      ],
    ],
    gercek: [
      "A map app takes the function to run when the location is found; the location arrives a few seconds later.",
      "Game engines ask for the function to run on every frame as a callback.",
    ],
  },
  "javascript.j04-closure": {
    baslik: "Closures",
    ozet: "Write functions that carry their variables with them.",
    neden:
      "A function carries the variables of the place where it was written. This lets you write a counter that cannot be broken from outside, or a function that keeps a setting inside.",
    kullanim:
      "In button events, in libraries such as React, in timers and for private state.",
    giris: [
      [
        "A function that carries its variable",
        [
          "You would expect n to disappear when sayacYap ends. But n lives on, because the returned function still uses it. A function kept together with the variables of the place where it was written is called a closure.",
        ],
      ],
      [
        "Every call creates a new variable",
        [
          "If sayacYap is called twice, two separate n variables are created. The counters do not affect each other.",
        ],
      ],
      [
        "Keeping a setting inside",
        [
          "Functions that produce functions let you give a value once at the start and not write it again.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Not a copy of the value, the variable itself",
        [
          "A closure holds the variable, not its value at that moment. If the variable changes later, the function sees the new value.",
        ],
      ],
      [
        "The var trap in a loop",
        [
          "With var all callbacks share the same i; by the time they run, the loop has ended and i is 3. let creates a separate i for each round.",
        ],
      ],
      [
        "Private state",
        [
          "If you expose only the operations you allow, the balance cannot be changed directly.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In a C++ lambda you choose what to capture; if you capture a local variable by reference with [&] and return the lambda from the function, the variable is gone and the behaviour is undefined. In JavaScript the engine keeps the variable alive as long as it is used.",
        ],
      ],
    ],
    terimler: [
      "A function kept together with the variables of the scope where it was written.",
      "A function that produces a new object or function on every call.",
    ],
    hatalar: [
      [
        "Thinking that a closure stores the old value",
        "The variable itself is held; later changes are visible.",
        "To freeze the value, copy it into a new const.",
      ],
      [
        "Creating callbacks in a loop with var",
        "They all see the same variable.",
        "Use let.",
      ],
    ],
    gercek: [
      "The function that sends a request when typing stops in a search box keeps the number of the last timer in a closure.",
      "An “Undo” button can remember the deleted item with a closure.",
    ],
  },
  "javascript.j05-diziler": {
    baslik: "Arrays",
    ozet: "Create, read, add and remove ordered values.",
    neden:
      "You do not write thirty variables for the marks of thirty students. An array gathers ordered values under one name.",
    kullanim: "A basket, a list of messages, search results, measurements.",
    giris: [
      [
        "Creating and reading",
        [
          "The values are separated by commas inside square brackets. The first item is number 0. length gives the number of items. at(-1) reads the last one.",
        ],
      ],
      [
        "Changing",
        [
          "You change an item by assigning to it with square brackets. push adds to the end, pop removes from the end and gives the removed value.",
        ],
      ],
      [
        "Adding and removing at the start",
        [
          "unshift adds to the start, shift removes from the start. The numbers of all the remaining items move.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Out of bounds",
        [
          "Reading a number that does not exist gives undefined, not an error. Writing to one makes the array longer and leaves gaps. An array with gaps is almost always a mistake.",
        ],
      ],
      [
        "splice: removing from the middle",
        [
          "splice(position, count, ...newItems) removes count items from the given position and, if you wish, puts new ones in their place. It gives the removed items as an array.",
        ],
      ],
      [
        "Two-dimensional array",
        [
          "The items of an array can be arrays too. The first number chooses the row, the second the column.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "A JavaScript array grows like std::vector and can hold values of different types. In C++ reading out of bounds with [] is undefined behaviour; in JavaScript you get undefined.",
        ],
        [
          ["Job", "std::vector", "JavaScript"],
          ["Add to the end", "push_back(x)", "push(x)"],
          [
            "Remove from the end",
            "pop_back() (gives no value)",
            "pop() (gives the value)",
          ],
          ["Length", "size()", "length (no parentheses)"],
          ["Last item", "back()", "at(-1)"],
        ],
      ],
    ],
    terimler: [
      "A list of ordered values.",
      "A single value in an array.",
      "The position of an item, starting from 0.",
    ],
    hatalar: [
      [
        "Writing dizi.length()",
        "length is a property, not a method; you get a “not a function” error.",
        "Write it without parentheses: dizi.length",
      ],
      [
        "Reading the last item with dizi[dizi.length]",
        "Numbers start at 0; that place is empty.",
        "Use dizi[dizi.length - 1] or dizi.at(-1).",
      ],
    ],
    gercek: [
      "A printer queue: a new job is added to the end with push, the next one is taken from the start with shift.",
      "An “undo” feature: actions are stacked with push, and pop takes out the last one.",
    ],
  },
  "javascript.j05-dizi-metotlari": {
    baslik: "Array methods",
    ozet: "Search, check, slice and join.",
    neden:
      "You do not need a new loop each time you search, cut or join. The ready-made array methods are shorter and less error-prone.",
    kullanim:
      "When looking for a product, checking a tag or splitting a list into pages.",
    giris: [
      [
        "Is it there, and where?",
        [
          "includes gives true or false. indexOf gives the position, or -1 if it is not there. Since 0 is a valid position, do not use the result directly in an if.",
        ],
      ],
      [
        "The first item that fits",
        [
          "find gives the first item that fits the condition, findIndex its position. If there is none, you get undefined and -1.",
        ],
      ],
      [
        "All of them, or at least one?",
        [
          "every gives true if all items fit the condition, some if at least one does.",
        ],
      ],
    ],
    ayrinti: [
      [
        "slice and splice",
        [
          "Their names are alike but their jobs differ. slice(start, end) copies a part, the end is not included, and the original array does not change. splice changes the array.",
        ],
      ],
      [
        "Joining",
        [
          "concat makes a new array from two arrays. join joins the items with the text you give and returns a text. reverse turns the array around in place; to keep the original order use toReversed.",
        ],
      ],
      [
        "Which ones change the original array?",
        ["Most unexpected changes come from mixing up these two columns."],
        [
          ["Changes the array", "Gives a new value, array stays the same"],
          ["push, pop, shift, unshift", "slice, concat, join"],
          ["splice", "toSpliced, filter"],
          ["sort, reverse", "toSorted, toReversed"],
          ["fill", "map"],
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ std::find, std::any_of and std::all_of are separate functions that need begin/end. In JavaScript these are methods of the array itself.",
        ],
      ],
    ],
    terimler: [
      "Changing the content of an existing array.",
      "A callback that returns true or false.",
    ],
    hatalar: [
      [
        "Writing if (dizi.indexOf('mavi'))",
        "For the first item the result is 0, which counts as false; -1 counts as true.",
        "Use dizi.includes('mavi').",
      ],
      [
        "Writing splice instead of slice",
        "Items are removed from the original array.",
        "slice to copy, splice to remove.",
      ],
      [
        "Reading a property of the find result without checking",
        "If nothing is found you get undefined and the error “Cannot read properties of undefined”.",
        "Write sonuc?.ad, or check with if (sonuc) first.",
      ],
    ],
    gercek: [
      "A news site splits its articles into pages of ten with slice(sayfa * 10, sayfa * 10 + 10).",
      "A sign-up form asks with some whether the chosen user name is already in the list.",
    ],
  },
  "javascript.j05-map-filter-reduce": {
    baslik: "map, filter and reduce",
    ozet: "Transform a list, filter it and reduce it to one result.",
    neden:
      "Transforming, filtering and summing up lists is a large part of working with data. These three methods say what is being done more clearly than a loop.",
    kullanim:
      "When turning a product list into something on screen, choosing the students who passed, or finding the basket total.",
    giris: [
      [
        "map: transform every item",
        [
          "map calls the callback for each item and builds a new array of the same length from the returned values.",
        ],
      ],
      [
        "filter: choose the ones that fit",
        [
          "filter puts the items for which the callback gives true into a new array. If none fits, you get an empty array.",
        ],
      ],
      [
        "reduce: bring down to one value",
        [
          "The callback of reduce takes two values: the result so far and the next item. What you return becomes the result for the next round. The second parameter is the starting value; always write it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Follow reduce step by step",
        [
          "Compare it with the loop that does the same job: the accumulator variable is the first parameter of the callback.",
        ],
      ],
      [
        "Chaining",
        [
          "filter and map return an array, so they can be written one after the other. Filtering first and transforming afterwards is usually easier to read.",
        ],
      ],
      [
        "Counting and grouping",
        [
          "The starting value can also be an object. Below, the number of times each letter appears is counted.",
        ],
      ],
      [
        "The forEach difference",
        [
          "forEach only walks through the array and returns nothing. If you need a new array use map; if you only need to do something, use forEach or for...of.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "std::transform corresponds to map, std::copy_if to filter and std::accumulate to reduce. The C++ versions want a place to write the result; JavaScript returns a new array.",
        ],
      ],
    ],
    terimler: [
      "Producing a new value from every item.",
      "Choosing the items that fit the condition.",
      "Producing one result from all items.",
    ],
    hatalar: [
      [
        "Giving reduce no starting value",
        "An empty array causes an error; with an array of objects the first item is taken for the accumulator.",
        "Write the second parameter: reduce(…, 0)",
      ],
      [
        "Forgetting return in a map callback with a block",
        "Every item becomes undefined.",
        "Add return or write a single expression.",
      ],
      [
        "Using map only to walk through the array",
        "It produces an array nobody uses and misleads the reader.",
        "Use forEach or for...of.",
      ],
    ],
    gercek: [
      "A weather screen narrows hourly readings to today with filter and turns them into points to draw with map.",
      "The monthly spending on a bank statement is added up with reduce.",
    ],
  },
  "javascript.j05-siralama": {
    baslik: "Sorting",
    ozet: "Sort numbers, Turkish names and records correctly.",
    neden:
      "Without a rule, sort orders numbers like text too: 100 comes before 25. The default order is also wrong for Turkish names. Writing the right rule takes two lines.",
    kullanim: "Listing by price, name or date; score tables.",
    giris: [
      [
        "sort without a rule sorts like text",
        [
          "If sort gets no rule, it turns the items into text and puts them in dictionary order. Give a compare function for numbers.",
        ],
      ],
      [
        "How does a compare function work?",
        [
          "The function takes two items. If you return a negative number a goes first, if positive b goes first, and if 0 they keep their order. That is why a - b sorts from small to large.",
        ],
      ],
      [
        "Turkish names",
        [
          "The default order looks at character numbers; letters outside the English alphabet fall to the end. localeCompare uses the rules of the language.",
        ],
      ],
    ],
    ayrinti: [
      [
        "sort changes the array",
        [
          "sort orders the original array in place and gives the same array back. If you need the original order, use toSorted or [...dizi].sort().",
        ],
      ],
      [
        "Sorting by two criteria",
        [
          "If the first criterion is equal, the second is used. When the result is 0, || moves on to the comparison on the right.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "The comparator of std::sort answers the question “does a come before b?” with a bool: a < b. In JavaScript a number is returned. true and false count as 1 and 0, a negative result never appears, and the order becomes unreliable.",
        ],
      ],
    ],
    terimler: [
      "A function that says with a number which of two items comes first.",
      "Sorting that keeps the original order of equal items; sort is stable in JavaScript.",
    ],
    hatalar: [
      [
        "Sorting numbers with sort and no rule",
        "They are compared like text; 100 goes before 25.",
        "Write sort((a, b) => a - b).",
      ],
      [
        "Writing sort((a, b) => a > b)",
        "true/false never produce a negative value.",
        "Use a - b or localeCompare.",
      ],
    ],
    gercek: [
      "If a name that starts with a Turkish C-cedilla comes after Zeynep in a contacts app, the language rule is not being used.",
      "A score table is sorted by score first, and by name when scores are equal.",
    ],
  },
};
