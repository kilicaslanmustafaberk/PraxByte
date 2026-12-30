/**
 * JavaScript eğitiminin son bölümünün (hata ayıklama, güvenlik, sınama, uygulama kurma) İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS8: Record<string, DersCevirisi> = {
  "javascript.j11-hata-ayiklama": {
    baslik: "Debugging",
    ozet: "Reproduce the problem, make it smaller and find its cause.",
    neden:
      "Programmers spend a large part of their time finding out why their code does not work as expected. Following a path instead of changing things at random makes the job shorter.",
    kullanim: "In every project, every day.",
    giris: [
      [
        "Read the error message",
        [
          "The message says three things: the kind of error, what happened and on which line. In the program below the line number takes you straight to the problem: kullanici is undefined, so ad cannot be read.",
        ],
      ],
      [
        "If there is no error message",
        [
          "If the program runs but the result is wrong, print the values in between. Printing them inside braces shows which value is which. Below toplam starts as text; typeof brings this to light.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Four steps",
        ["Follow this order before you change anything at random."],
        [
          ["Step", "What do you do?"],
          [
            "1. Reproduce",
            "Find the shortest way that brings out the error every time.",
          ],
          [
            "2. Make it smaller",
            "Take out half of the code; if the error is still there, the problem is in the half that remains.",
          ],
          [
            "3. Test your assumption",
            'Where you say "this should be 5", print the value.',
          ],
          [
            "4. Fix and confirm",
            "Make a single change, try again in the same way and check whether anything else broke.",
          ],
        ],
      ],
      [
        "Stopping and watching in the browser",
        [
          "In the Sources section of the developer tools, clicking a line number sets a breakpoint. The program stops there; you see the variables and move on line by line. Writing debugger; in the code does the same. This lab has no breakpoints; the line with debugger is skipped.",
        ],
      ],
      [
        "Writing rules with console.assert",
        [
          "It writes a message if the condition is false and stays silent if it is true. It is the shortest way to check a small function with a few examples.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ a memory error can show up long after the faulty line. In JavaScript reading out of bounds gives undefined; the symptom usually appears when the next property is read.",
        ],
      ],
    ],
    terimler: [
      "Finding the cause of an error and correcting it.",
      "A line where the program is stopped to be examined.",
      "A list of the calls that led to the error.",
    ],
    hatalar: [
      [
        "Changing five things at the same time",
        "You cannot tell which one fixed or broke it.",
        "Make a single change and try it.",
      ],
      [
        "Taking the line of the error for the only suspect",
        "The value may have been spoiled earlier.",
        "Go back towards the place the value comes from.",
      ],
    ],
    gercek: [
      'If an error report gives the steps, the expected result and the actual one instead of "it does not work", the solution comes faster.',
      'A "wrong total" often comes from numbers that arrive as text.',
    ],
  },
  "javascript.j11-guvenli-kod": {
    baslik: "Safe code",
    ozet: "Show user text safely and validate input.",
    neden:
      "A comment written on your page can run code in the browsers of other users. A few simple rules close the most common holes.",
    kullanim: "In code that shows, stores or sends any data from a user.",
    giris: [
      [
        "Text from a user is not code",
        [
          "If a comment is inserted with innerHTML, the tags in it become part of the page; in a real browser a tag with an event attribute can run code. This hole is called XSS. textContent shows the text as it is.",
        ],
      ],
      [
        "Define what is allowed",
        [
          "Instead of listing forbidden values, write down the form you accept. The regular expression asks whether the whole text follows the rule: ^ is the start and $ the end.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Do not run text as code",
        [
          "eval and new Function treat the given text as a program. If the text comes from outside, you run someone else's code. JSON.parse is enough for reading data, and a lookup in an object for choosing an option.",
        ],
      ],
      [
        "There are no secrets in the front end",
        [
          "The user can read every line of JavaScript sent to the page. API keys, passwords or the secret part of a discount rule are not written in browser code; they are kept on the server.",
        ],
      ],
      [
        "Be careful with packages",
        [
          "Adding an npm package means taking someone else's code into your project. Check whether you really need it, whether it is still maintained and whether its name is right; fix the version and read the output of npm audit.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ many holes come from memory overflows. JavaScript protects memory; its holes come mostly from untrusted text being taken for code, an address or a query. The common rule is the same: do not trust input.",
        ],
      ],
    ],
    terimler: [
      "Text from an attacker running as code on the page.",
      "A list that names only the accepted values.",
      "Turning special characters into a form that is not taken for code.",
    ],
    hatalar: [
      [
        "Checking only in the browser",
        "A request can also be sent without the page.",
        "Apply the same rules on the server.",
      ],
      [
        "Showing text from a user with innerHTML",
        "The tags in the text take effect.",
        "Use textContent.",
      ],
      [
        "Writing an API key in the code",
        "Everyone who opens the source sees it.",
        "Keep the key on the server.",
      ],
    ],
    gercek: [
      "Forums that allow formatting accept only a few safe tags and turn the rest into text.",
      "PraxByte runs the JavaScript you write in a separate engine that cannot reach files or the network, and not in the app itself.",
    ],
  },
  "javascript.j11-birim-sinama": {
    baslik: "Unit testing",
    ozet: "Write the expected result as code and keep bugs from coming back.",
    neden:
      "It is easy to fix one line and break three places. A unit test writes down in code what a function should do and checks it again within seconds after every change.",
    kullanim:
      "Every function that calculates something, fixing errors, working in a team.",
    giris: [
      [
        "Compare the expected with the actual value",
        [
          "A test has three steps: prepare the input, call the function, compare the result with the expected one. The small helper below gives details only where they do not match.",
        ],
      ],
      [
        "A test makes an error visible",
        [
          "The function below did not think of an empty list. The program does not crash, but the test catches the result NaN. In JSON text NaN is written as null.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Which examples?",
        ["Choose different behaviours instead of many random examples."],
        [
          ["Kind", "Example for an average function"],
          ["Normal", "5 for [4, 6]"],
          ["Single item", "7 for [7]"],
          ["Empty", "the agreed result for []: 0"],
          ["Boundary", "0 for [0, 0]; 0 for [-2, 2]"],
          ["Wrong input", "a clear error for ['a']"],
        ],
      ],
      [
        "Expecting an error is a test too",
        [
          "Check that a function which should throw an error for wrong input really does so.",
        ],
      ],
      [
        "Write functions that can be tested",
        [
          "Take the date, a random number and the page from a parameter and not from inside the function. Then the test gives the same result every day.",
        ],
      ],
      [
        "Before you fix an error",
        [
          "When you find an error, first write a test that shows it and see it fail. Then fix the error and see the test pass. This way you are sure that you fixed it, and the same error cannot come back silently.",
          "Such a test is called a regression test.",
        ],
      ],
      [
        "In a real project",
        [
          "In Node.js, node:test and node:assert are built in; node --test runs the files. PraxByte's own tests are written with this tool too. The lab has no file system and no Node modules, so we used a small helper in this lesson.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The idea is the same. In C++ a library such as GoogleTest or Catch2 is added, and the test is compiled as a separate program.",
        ],
      ],
    ],
    terimler: [
      "A small program that checks whether a single function or part gives the expected result.",
      "A test that checks that a fixed error has not come back.",
      "An extreme input where the behaviour may change, such as an empty list or 0.",
    ],
    hatalar: [
      [
        "Copying the expected value from the output of the function",
        'A wrong result counts as "correct" too.',
        "Work out the expected value by hand.",
      ],
      [
        "Comparing arrays with ===",
        "Two separate arrays are never equal.",
        "Compare the content: JSON.stringify or assert.deepEqual.",
      ],
      [
        "Trying only the easy example",
        "Errors are often in empty and boundary inputs.",
        "Add at least one empty and one boundary example.",
      ],
    ],
    gercek: [
      "Teams do not take code into the main branch before the tests pass.",
      "When an error report arrives, the first job is to write a short test that reproduces it.",
    ],
  },
  "javascript.j11-uygulama-kurmak": {
    baslik: "Building a real app",
    ozet: "Separate state, drawing and events.",
    neden:
      "When the parts you learned one by one come together, they become an app. Separating the state, the view and the events keeps a small app from getting messy as it grows.",
    kullanim:
      "On every interactive page, such as a to-do list, a basket, a quiz or an expense tracker.",
    giris: [
      [
        "One-way flow",
        [
          "Three parts are enough. State: the data the app knows. Drawing: the function that writes the state to the page. Event: the code that changes the state and has it drawn again. Always draw from the state instead of reading data from the page.",
        ],
      ],
      [
        "A small to-do list",
        [
          "The same pattern: the array gorevler is the state, ciz builds the list from scratch, and the events change the array. Saving is done in a single place too.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Separate the calculation from the page",
        [
          "Put rules such as the total of a basket into functions that do not use document. Then you can test them without opening the page.",
        ],
      ],
      [
        "Before you call it finished",
        [
          "The first version that works is a beginning. Ask your app the questions in this list.",
        ],
        [
          ["Question", "What do you look at?"],
          [
            "What is shown when it is empty?",
            "Is there an explanation when there are no tasks at all?",
          ],
          ["What does wrong input do?", "Empty, very long or negative values"],
          ["Can it be used with the keyboard?", "Tab, Enter, visible focus"],
          ["What happens after a reload?", "Does the saved data come back?"],
          [
            "What happens with a lot of data?",
            "Is the list still readable with a hundred rows?",
          ],
        ],
      ],
      [
        "What do libraries add?",
        [
          "Libraries such as React set up exactly this pattern: when the state changes, they draw the view again for you and update only the element that changed. Having written it by hand first helps you understand what they solve.",
        ],
      ],
    ],
    terimler: [
      "The data the app knows at that moment.",
      "Turning the state into the view on the screen.",
      "A function that always gives the same result for the same input and changes nothing outside.",
    ],
    hatalar: [
      [
        "Reading data back from the page",
        'When the view changes, the calculation breaks: the text "12 TL" is not a number.',
        "Keep the data in the state.",
      ],
      [
        "Updating a different place of the page by hand in every event",
        "One place is forgotten, and the number and the list do not agree.",
        "Change the state and call the single function ciz.",
      ],
    ],
    gercek: [
      "If the number on the basket icon and the total on the basket page are drawn from the same state, they never differ.",
    ],
  },
  "javascript.j11-degismez-durum": {
    baslik: "Immutable state",
    ozet: "Do not mutate; produce a new value and undo easily.",
    neden:
      "An undo button wants the old state; but if the old state was changed in place, it no longer exists. Producing a new state instead of changing it makes undo and finding errors easier.",
    kullanim: "Undo and redo, baskets, the state in libraries such as React.",
    giris: [
      [
        "Do not change it, produce a new one",
        [
          "push, splice and sort change an array in place. Spread, filter, map and toSorted give a new array and leave the old one alone.",
        ],
      ],
      [
        "Updating a single record",
        [
          "Build the list again with map: produce a new object for the record you are looking for and pass the others on as they are.",
        ],
      ],
      [
        "Undo comes by itself",
        [
          "The old states are not spoiled, so it is enough to keep them in an array.",
        ],
      ],
    ],
    ayrinti: [
      [
        'Asking "did it change?" becomes cheap',
        [
          "Everything that changes is a new object, so if eski === yeni is false, something has changed. This is how libraries know which part of the screen to draw again.",
        ],
      ],
      [
        "Nested state",
        [
          "Every object on the way to the changed place is renewed. If the way gets long, think about a flatter state.",
        ],
      ],
      [
        "Methods that change in place and methods that give a new one",
        [
          "In recent versions of the language most of these methods have a partner that produces a copy.",
        ],
        [
          ["Changes in place", "Gives a new one"],
          ["push(x)", "[...l, x]"],
          ["splice(i, 1)", "toSpliced(i, 1)"],
          ["sort(f)", "toSorted(f)"],
          ["reverse()", "toReversed()"],
          ["l[i] = x", "l.with(i, x)"],
        ],
      ],
      [
        "What does it cost?",
        [
          "Every change produces a copy. With hundreds of items you do not notice it. Copying tens of thousands of items one by one in a loop is slow; in that case build the array locally inside a function and give the finished result to the outside.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ the compiler prevents changes to a const object. In JavaScript const fixes only the name; for the content you need the habit or Object.freeze.",
        ],
      ],
    ],
    terimler: [
      "All the data the app remembers at that moment.",
      "Changing the content of an existing object instead of producing a new value.",
    ],
    hatalar: [
      [
        "Writing gecmis.push(durum); durum.push(x);",
        "The array in the history is the same array; it changes as well.",
        "Write durum = [...durum, x].",
      ],
      [
        "Using liste.sort() for a sorted copy",
        "The original list is sorted too.",
        "Use liste.toSorted().",
      ],
      [
        "Spreading only the outer object",
        "The inner object is still shared and changes with it.",
        "Spread the inner object that changes too.",
      ],
    ],
    gercek: [
      "If you change the state in place, React may not notice the change; that is why it wants a copy.",
      "The undo list of a drawing program is an array of old states.",
    ],
  },
  "javascript.j11-yavas-kodu-bulmak": {
    baslik: "Finding slow code",
    ozet: "Count operations, measure, and remove the hidden loop.",
    neden:
      "Code that runs instantly with a hundred records can freeze with ten thousand. The reason is often a single line; you find it by counting and not by guessing.",
    kullanim:
      "Large lists, searching, drawing tables, a page that opens slowly.",
    giris: [
      [
        "Count the operations",
        [
          "The time depends on the computer, the number of operations does not. With two nested loops the work grows fourfold when the list doubles.",
        ],
      ],
      [
        "A hidden nested loop",
        [
          "includes, find and indexOf search the array from the start. Used inside a loop, they form a second loop that you do not see.",
        ],
      ],
      [
        "Look once with a Set",
        [
          "First turn the list into a Set. has answers without searching the array from the start; a single question remains for every item.",
        ],
      ],
    ],
    ayrinti: [
      [
        "How does the growth feel?",
        [
          "The table shows the approximate number of operations as the list grows.",
        ],
        [
          ["Items", "With a Set (n)", "Nested loop (n × n)"],
          ["100", "100", "10,000"],
          ["1,000", "1,000", "1,000,000"],
          ["10,000", "10,000", "100,000,000"],
        ],
      ],
      [
        "Measuring the time",
        [
          "performance.now() gives milliseconds. A single measurement is misleading; measure several times and use data of the real size. The time changes in every run, so this example prints only its sign.",
        ],
      ],
      [
        "Not repeating the same calculation",
        [
          "Storing a result by its input is called a cache. Use it only for functions that always give the same result for the same input.",
        ],
      ],
      [
        "On the page",
        [
          "Long work occupies the main thread, and clicks wait meanwhile. First reduce the work. If that is not enough, split it into parts or move it to a separate thread called a Web Worker. PraxByte runs student code in such a worker.",
        ],
      ],
      [
        "When should you stop?",
        [
          "Speeding up a place that the user does not notice only makes the code more complicated. Measure, fix the slowest place, measure again.",
        ],
      ],
      [
        "The difference from C++",
        [
          "C++ does the same work in less time, but a growth of n × n is n × n there too. The speed of a language does not save a wrong algorithm.",
        ],
      ],
    ],
    terimler: [
      "Results that are stored so that they are not calculated again.",
      "The slowest part, which decides the total time.",
      "Finding with a tool on which lines the time is spent.",
    ],
    hatalar: [
      [
        "Starting to speed things up without measuring",
        "The effort goes into the wrong line.",
        "First count operations or measure the time.",
      ],
      [
        "Looking for a record with find inside a loop",
        "Every round searches the array from the start.",
        "Build a Map before the loop.",
      ],
      [
        "Trying it with little data and calling it good enough",
        "A growth of n × n shows only with large data.",
        "Try it with a size close to the real one.",
      ],
    ],
    gercek: [
      "A screen that matches orders with customers goes from seconds to an instant once the customers are put into a Map.",
      "The Performance section of the browser's developer tools shows the bottleneck.",
    ],
  },
  "javascript.j11-bitirme-projesi": {
    baslik: "Final project",
    ozet: "Plan, test and explain your project.",
    neden:
      "Following an example from a lesson and starting with an empty file are different skills. A final project teaches you to split work into parts and to defend your own decisions.",
    kullanim:
      "In a school project, in work you show at a job interview, in a real team.",
    giris: [
      [
        "Design the data first",
        [
          'You are going to write an expense tracker. The first question should not be "what will the screen look like?" but "what information does an expense consist of?". When you write the data as a small example, the calculations appear by themselves.',
        ],
      ],
      [
        "Write steps that can be tested",
        [
          '"Make the app" is not a step. For every step write a test that shows it is finished; tick it off when it is done. The small setup below does this.',
        ],
      ],
    ],
    ayrinti: [
      [
        "The order of work",
        ["At the end of every stage you should have a version that works."],
        [
          ["Stage", "Result"],
          [
            "1. Data and calculations",
            "Functions that give the correct result in the console",
          ],
          ["2. Drawing", "A page that shows sample data"],
          ["3. Events", "Adding, deleting, filtering"],
          [
            "4. Saving and errors",
            "Data that stays after a reload, clear messages",
          ],
          ["5. Review", "Keyboard, empty state, a trial by someone else"],
        ],
      ],
      [
        "The projects in PraxByte",
        [
          "The Projects section has three JavaScript projects: an expense tracker, an offline quiz and a product catalogue. Each has requirements, stages, test data and a sample solution. Write your own solution first, then compare it with the sample.",
        ],
      ],
      [
        "Explaining your project",
        [
          "For a presentation the order can be: which problem it solves, how the data is kept, what the hardest decision was, what you left out on purpose. Do not read out every line of code; show the path of one event from the click to the screen.",
        ],
      ],
    ],
    terimler: [
      "Something the app is expected to do and that can be checked.",
      "The smallest version that does the main job from start to end.",
    ],
    hatalar: [
      [
        "Starting with the design and leaving the calculation to the end",
        "When the data structure changes, the view is written again.",
        "First data and calculation, then the view.",
      ],
      [
        "Writing all features together",
        "None works completely, and it is unclear where an error is.",
        "Finish a single feature, try it and go on to the next.",
      ],
    ],
    gercek: [
      'Teams split the work into small items such as "the user can add an expense" and test each one separately.',
    ],
  },
};
