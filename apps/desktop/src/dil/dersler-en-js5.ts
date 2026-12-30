/**
 * JavaScript eğitiminin this, özyineleme, metin, hata ve JSON derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS5: Record<string, DersCevirisi> = {
  "javascript.j06-this": {
    baslik: "What does this point to?",
    ozet: "Find the object from the form of the call; do not detach the method.",
    neden:
      'The same function can work in one place and give a "Cannot read properties of undefined" error in another. The reason is usually that the value of this changes with the call.',
    kullanim: "Object methods, classes, methods given to a button, timers.",
    giris: [
      [
        "The object to the left of the dot",
        [
          "When you call a method as nesne.metot(), this is the object to the left of the dot. The same function can give two different results on two objects.",
        ],
      ],
      [
        "When you detach a method",
        [
          "If you put the method in a variable and call it, no object is left on the left of the dot. In modules and classes this becomes undefined; in an old-style script it is the global object. In both cases the name you are looking for is not there.",
        ],
      ],
      [
        "Passing it as a callback",
        [
          "dizi.forEach(nesne.metot) also detaches the method. An arrow function in between makes the call go through the object again.",
        ],
      ],
    ],
    ayrinti: [
      [
        "bind: fixing this",
        [
          "f.bind(nesne) gives a new function whose this is that object. The original function does not change, and bind does not call it.",
        ],
      ],
      [
        "call and apply: choosing once",
        [
          "f.call(nesne, a, b) calls the function at once and sets this for that call. apply takes the values as an array.",
        ],
      ],
      [
        "Arrow functions have no this of their own",
        [
          "An arrow function takes this from the place where it is written. So it is useful in a timer inside a method, but written as a method of an object it does not point to the object.",
        ],
      ],
      [
        "The order to check",
        [
          "Look at the call in this order; the first line that fits gives the value of this.",
        ],
        [
          ["Call", "this"],
          ["Arrow function", "this of the place where it is written"],
          ["new Sinif()", "the newly created object"],
          ["bind, call, apply", "the object passed in"],
          ["nesne.metot()", "the object to the left of the dot"],
          ["f()", "undefined, or the global object in an old script"],
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ this is always the address of the object the method belongs to, and a method cannot be detached from its object. In JavaScript a function is an independent value; this is decided again in every call.",
        ],
      ],
    ],
    terimler: [
      "The object that this points to inside the function in that call.",
      "Producing a new function with a fixed value of this.",
      "Rules that make some silent errors visible; it is on by itself in modules and classes.",
    ],
    hatalar: [
      [
        "Writing dugme.addEventListener('click', kutu.ekle)",
        "The method is detached; this is not kutu.",
        "Pass () => kutu.ekle() or kutu.ekle.bind(kutu).",
      ],
      [
        "Writing an object method as an arrow function",
        "The arrow function sees the this outside and not the object.",
        "Use the form ad() { … }.",
      ],
      [
        "Not using the result of bind",
        "f.bind(x); on its own changes nothing.",
        "Keep the result: const g = f.bind(x);",
      ],
    ],
    gercek: [
      'If the button of a component written as a class gives an "undefined" error when clicked, the first suspect is a detached method.',
      "Libraries often pass the value as a parameter instead of through this; it is less surprising.",
    ],
  },
  "javascript.j06-ozyineleme": {
    baslik: "Recursion",
    ozet: "Walk a tree with a function that calls itself, and watch the stack.",
    neden:
      "A folder inside a folder, a reply to a reply: a function that calls itself walks through structures of unknown depth in a few lines.",
    kullanim: "Folder trees, menus, comment threads, page elements, JSON.",
    giris: [
      [
        "A function that calls itself",
        [
          "Recursion has two parts: the case where the work ends and the call that makes the problem smaller. Below every call lowers n by one, and it stops at 0.",
        ],
      ],
      [
        "Calls pile up",
        [
          "Every call has its own variable n. The outer call does not finish before the inner one; the waiting calls lie on top of each other on the call stack and finish from the last to the first.",
        ],
      ],
      [
        "Without a stopping condition",
        [
          "The stack has a limit. Recursion that never stops passes this limit and ends with an error. The kind of the error and its message depend on the engine.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Walking through a tree",
        [
          "The contents of a folder can be folders too. The function does its own work and hands the subfolders over to itself. With an empty array the loop never runs; this is the stopping condition.",
        ],
      ],
      [
        "Combining the results",
        [
          'The results from the branches are added up. The answer to "How many are this item and those below it?" is 1 plus the sum of its branches.',
        ],
      ],
      [
        "A loop or recursion?",
        [
          "For a flat list a loop is clearer and faster. For structures with branches recursion is shorter. With very deep data (tens of thousands of levels) the stack can fill up; then you write a loop that keeps the waiting items in an array.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The idea is the same. In C++ a stack overflow is undefined behaviour and the program crashes; JavaScript throws an error that can be caught.",
        ],
      ],
    ],
    terimler: [
      "A function calling itself.",
      "The case where the recursion returns without a new call.",
      "The unfinished calls pass the limit of the stack.",
    ],
    hatalar: [
      [
        "Writing the stopping condition after the call",
        "Its turn never comes.",
        "Check the stopping condition first.",
      ],
      [
        "Writing only topla(n - 1) instead of return topla(n - 1)",
        "The inner result does not come out; undefined is returned.",
        "Use the result and return it.",
      ],
      [
        "Calling without making the problem smaller: f(n)",
        "Every call is the same, and the stack fills up.",
        "Come closer to the stopping condition in the call: f(n - 1).",
      ],
    ],
    gercek: [
      "File explorers, menus and comment threads are drawn on the screen with recursion.",
      "structuredClone and JSON.stringify walk through nested objects with the same idea.",
    ],
  },
  "javascript.j07-metin-islemleri": {
    baslik: "Working with text",
    ozet: "Search, split and trim text; convert Turkish letters correctly.",
    neden:
      "Extra spaces in a user name, an e-mail address in capital letters, tags separated by commas: most of the data that programs handle is text.",
    kullanim:
      "Search boxes, cleaning up forms, splitting file names, building messages.",
    giris: [
      [
        "Length, characters, searching",
        [
          "The characters of a string are numbered from 0 as well. includes, startsWith and endsWith give true or false.",
        ],
      ],
      [
        "A string does not change in place",
        [
          "String methods return a new string and do not touch the original. If you do not keep the result, the change is lost.",
        ],
      ],
      [
        "Splitting and joining",
        [
          "split turns a string into an array, join turns an array into a string. In between you can use the array methods.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Cutting and replacing",
        [
          "slice(bas, son) does not include the position son. replace changes the first match, replaceAll all of them. padStart fills a string up to a given length.",
        ],
      ],
      [
        "The Turkish letters i and dotless i",
        [
          "toUpperCase does not know about languages and turns the letter i into I. In Turkish text use toLocaleUpperCase('tr') and toLocaleLowerCase('tr'). When you compare, convert both sides in the same way.",
        ],
      ],
      [
        "A simple search",
        [
          "If you turn both what the user typed and the text being searched into lower case before comparing, the difference between capital and small letters disappears.",
        ],
      ],
      [
        "The difference from C++",
        [
          "std::string changes in place: s[0] = 'A' is valid. In JavaScript assigning to a character of a string has no effect. In both languages == (=== in JavaScript) compares the content.",
        ],
      ],
    ],
    terimler: [
      "A value whose content cannot be changed once it exists; strings are like this.",
      "The text that split and join use in between.",
    ],
    hatalar: [
      [
        "Writing ad.trim(); without using the result",
        "The original string does not change.",
        "Write ad = ad.trim();",
      ],
      [
        "Using toUpperCase on Turkish text",
        "i becomes I, and words that differ only in case no longer match.",
        "Use toLocaleUpperCase('tr').",
      ],
      [
        "Expecting replace to change every match",
        "If you pass a string, only the first match changes.",
        "Use replaceAll.",
      ],
    ],
    gercek: [
      "An e-mail field is cleaned with trim and lower case before it is saved.",
      "A file extension: ad.split('.').at(-1).",
    ],
  },
  "javascript.j07-hata-yonetimi": {
    baslik: "Error handling",
    ozet: "Catch an expected error and report your own.",
    neden:
      "Damaged data, wrong input and lost connections are normal. try and catch let the program take a clear path instead of stopping.",
    kullanim:
      "In work with files and the network, when parsing user data, when checking your own rules.",
    giris: [
      [
        "Catching an error",
        [
          "If an error occurs inside try, the remaining lines are skipped and catch runs. The name and message properties of the error object say what happened. The program goes on after catch.",
        ],
      ],
      [
        "Reporting your own error",
        [
          "throw ends the function at that point and carries the error to the caller. If nobody catches it, the program stops. Throw new Error(...) and not a string; the information about the line where the error occurred comes with it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "finally always runs",
        [
          'Whether there is an error or not, and even if there is a return, finally runs. It is for cleaning up, such as removing the text "Loading".',
        ],
      ],
      [
        "Kinds of error",
        [
          "TypeError says that the value does not suit the job, ReferenceError that the name was not found and RangeError that the value is out of range. Handle only the error you expect and throw again the one you do not know.",
        ],
      ],
      [
        "Do not leave catch empty",
        [
          "A catch that silently swallows the error hides the problem; it comes out months later as wrong data. At least log it or tell the user what they can do.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The structure is similar, but C++ has no finally; cleaning up is left to the destructor (RAII). In C++ one of several catch blocks is chosen by type; JavaScript has a single catch, and you ask for the type yourself with instanceof.",
        ],
      ],
    ],
    terimler: [
      "An error that interrupts the normal flow and is carried upwards.",
      "Reporting an error and sending it to the caller.",
      "Handling an error that was thrown.",
    ],
    hatalar: [
      [
        "Writing throw 'Hata oldu'",
        "A string has no name, no message and no information about the place.",
        "Write throw new Error('Hata oldu').",
      ],
      [
        "Putting the whole program in a single try",
        "You cannot tell which step went wrong.",
        "Wrap only the step where you expect an error.",
      ],
    ],
    gercek: [
      'A payment page shows "Try again" when the connection is lost; if it did not catch the error, the page would look frozen.',
      "If the settings file is damaged, the program opens with the default settings and reports the situation.",
    ],
  },
  "javascript.j07-json": {
    baslik: "JSON",
    ozet: "Turn an object into text and text into an object.",
    neden:
      "To write an object to a file or to the network, you have to turn it into text. JSON is the common format for this; almost every server speaks it.",
    kullanim:
      "Server responses, settings files, the local storage of the browser.",
    giris: [
      [
        "From object to text, from text to object",
        [
          "stringify produces text; parse builds a new object from text. In JSON text the property names are always in double quotes.",
        ],
      ],
      [
        "Writing it readably",
        ["The third parameter is the number of spaces for indentation."],
      ],
      [
        "Damaged text throws an error",
        [
          "Text that comes from outside may be damaged. Put the call to parse inside try.",
        ],
      ],
    ],
    ayrinti: [
      [
        "What JSON cannot carry",
        [
          "Properties that are undefined or functions are skipped. NaN becomes null. A date is turned into text and stays text, not a date, when you parse it.",
        ],
      ],
      [
        "The difference between JSON and object syntax",
        [
          "In JSON double quotes are required, and there are no comments and no trailing commas. So a valid JavaScript object may not be valid JSON.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The C++ standard library has no JSON support; you need an extra library. In JavaScript the JSON object is part of the language.",
        ],
      ],
    ],
    terimler: [
      "The common format for carrying data as text.",
      "Turning an object into text that can be stored or sent.",
      "Reading text and turning it into a data structure.",
    ],
    hatalar: [
      [
        "Reading a property of the text: metin.fiyat",
        "JSON text is a string; you get undefined.",
        "First call JSON.parse(metin).",
      ],
      [
        "Turning an object into text with '' + nesne",
        '"[object Object]" is written.',
        "Use JSON.stringify.",
      ],
      [
        "Using single quotes in JSON",
        "parse gives a SyntaxError.",
        "Use double quotes; produce the text with stringify and not by hand.",
      ],
    ],
    gercek: [
      'A weather server sends a text such as { "sehir": "Ankara", "derece": 7 }.',
      "The file package.json keeps the name of the project and its dependencies as JSON.",
    ],
  },
};
