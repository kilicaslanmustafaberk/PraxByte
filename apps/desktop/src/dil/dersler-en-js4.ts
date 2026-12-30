/**
 * JavaScript eğitiminin nesne ve koleksiyon derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile
 * aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS4: Record<string, DersCevirisi> = {
  "javascript.j05-ic-ice-diziler": {
    baslik: "Nested arrays",
    ozet: "Build a board with rows and columns, then flatten it.",
    neden:
      "A game board, a seating plan and a spreadsheet consist of rows and columns. In JavaScript the way to do this is an array whose items are arrays too.",
    kullanim: "Board games, calendars, tables, grouped results.",
    giris: [
      [
        "Row first, then column",
        [
          "tahta[1] is the second row and is itself an array. tahta[1][2] is the third item of that row.",
        ],
      ],
      [
        "Walking through all of it",
        [
          "The outer loop walks through the rows, the inner loop through the items of that row.",
        ],
      ],
      [
        "Building an empty board",
        [
          "Array.from runs the function again for each row, so the rows are independent of each other.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Repeating the same row",
        [
          "fill puts the one array you give it everywhere. Since the rows refer to the same array, changing one changes them all.",
        ],
      ],
      [
        "A row that does not exist",
        [
          "tahta[5] gives undefined, but tahta[5][0] gives an error. ?. is a short way to check the edges.",
        ],
      ],
      [
        "Flattening",
        [
          "flat opens one level; flat(Infinity) opens all levels. flatMap does a map and flattens the result by one level.",
        ],
      ],
      [
        "A copy of the board",
        [
          "[...tahta] copies only the outer array; the rows stay shared. Copy the rows too, or use structuredClone.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ int t[2][3] is one piece of memory with a fixed size. In JavaScript every row is a separate array; rows may have different lengths.",
        ],
      ],
    ],
    terimler: [
      "An array whose items are arrays; it describes rows and columns.",
      "Taking the items of nested arrays into a single array.",
    ],
    hatalar: [
      [
        "Building a board with Array(3).fill([])",
        "All three rows are the same array.",
        "Write Array.from({ length: 3 }, () => []).",
      ],
      [
        "Writing t[1, 2]",
        "The comma gives the last value; t[2] is read.",
        "Write t[1][2].",
      ],
      [
        "Mixing up row and column",
        "With t[x][y] the board lies on its side.",
        "Row first: t[y][x].",
      ],
    ],
    gercek: [
      "In tic-tac-toe the winner is found by walking through rows, columns and diagonals.",
      "A calendar screen is a table in which every row is an array of seven days.",
    ],
  },
  "javascript.j06-nesneler": {
    baslik: "Objects",
    ozet: "Keep related values together under their names.",
    neden:
      "A student's name, number and mark make sense together. An object keeps values that belong together, each with its name.",
    kullanim:
      "User information, product records, settings and all data that comes from a server.",
    giris: [
      [
        "Pairs of name and value",
        [
          "Inside braces, name: value pairs are separated by commas. You reach a property with a dot. If you give a value to a name that does not exist, the property is added.",
        ],
      ],
      [
        "Square brackets if the name is in a variable",
        [
          "The name you write after a dot is searched for as it is. If you want to decide the name while the program runs, use square brackets.",
        ],
      ],
      [
        "Method: the function of an object",
        [
          "The value of a property can be a function; this is called a method. Inside the method, this is the object to the left of the dot.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Missing properties and ?.",
        [
          "A property that does not exist gives undefined. Going one step further from undefined causes an error. ?. stops and gives undefined if the value on its left is null or undefined.",
        ],
      ],
      [
        "Walking through the properties",
        [
          "Object.keys gives the names, Object.values the values and Object.entries the pairs as an array. This lets you use array methods with objects too.",
        ],
      ],
      [
        "Does a property exist, and how is it deleted?",
        [
          "'ad' in nesne asks whether the property exists, even if its value is undefined. delete removes the property.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ the fields of a struct are known before compiling and cannot be added later. A JavaScript object can grow while the program runs; a typing error creates a new property and stays silent: ogrenci.nott = 5.",
        ],
      ],
    ],
    terimler: [
      "A collection of name and value pairs.",
      "A name in an object and its value.",
      "A property whose value is a function.",
      "Stopping without an error, with ?., when there is no value.",
    ],
    hatalar: [
      [
        "Writing nesne.degisken and expecting the name in the variable",
        "The dot looks for a property called “degisken”.",
        "Write nesne[degisken].",
      ],
      [
        "Reading a nested object that does not exist",
        "You get the error “Cannot read properties of undefined”.",
        "Use ?. or check first that it exists.",
      ],
      [
        "Writing a method as an arrow function",
        "In an arrow function this does not point to the object.",
        "Use the form ad() { … }.",
      ],
    ],
    gercek: [
      "A product from the server: { id: 7, ad: 'Kalem', stok: { magaza: 2, depo: 14 } }.",
      "App settings are kept in one object and written to a file together.",
    ],
  },
  "javascript.j06-basvuru-ve-kopya": {
    baslik: "References and copies",
    ozet: "Why does the original change when the copy changes, and how do you prevent it?",
    neden:
      "“I changed the copy, but the original changed too.” The reason for this surprise is that a name holds not the object itself but the way to it, that is, a reference.",
    kullanim:
      "When giving a list to a function, copying settings or updating React state.",
    giris: [
      [
        "A number is copied, an object is shared",
        [
          "Primitive values such as numbers and text are copied by assignment. For objects and arrays the name holds not the object itself but a reference to it. Assignment copies the reference; two names point to the same object.",
        ],
      ],
      [
        "An object given to a function",
        [
          "The parameter points to the same object. If the function changes the inside of the object, the one outside changes too. Assigning a new object to the parameter affects only the parameter.",
        ],
      ],
      [
        "Taking a copy",
        [
          "The spread forms { ...nesne } and [...dizi] build a new object or array and carry the properties over one by one.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Shallow copy",
        [
          "Spread copies only the first level. The objects inside are still shared.",
        ],
      ],
      [
        "Deep copy",
        [
          "structuredClone copies all levels. It cannot copy functions; it is for objects that carry data.",
        ],
      ],
      [
        "Freezing",
        [
          "Object.freeze prevents first-level properties from changing. In ordinary code the assignment is silently ignored; in modules and with 'use strict' it gives an error.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "In C++ Nesne b = a; copies all fields; to share, you write & or a pointer. In JavaScript sharing is the default; you ask for the copy.",
        ],
      ],
    ],
    terimler: [
      "Not the object itself, but the way to reach it.",
      "Copying only the first level.",
      "Copying all nested objects.",
    ],
    hatalar: [
      [
        "Writing const kopya = asil; and thinking you have a copy",
        "Two names point to the same object.",
        "Use { ...asil } or structuredClone(asil).",
      ],
      [
        "Thinking that spread is enough for a nested object",
        "The inner object is shared.",
        "Spread the inner object too, or use structuredClone.",
      ],
    ],
    gercek: [
      "If a text editor does not copy each step for its “undo” history, all steps show the latest state.",
      "React understands that the state has changed from a change of reference; that is why a new object is created.",
    ],
  },
  "javascript.j06-parcalama": {
    baslik: "Destructuring",
    ozet: "Take the parts of an array or object in one line.",
    neden:
      "Instead of writing three lines to take three values from an object, you can name them all in one line.",
    kullanim:
      "In function parameters, server answers, import lines and React components.",
    giris: [
      [
        "Destructuring an object",
        [
          "In the braces on the left you write the names of the properties you want. The order does not matter; the names are matched.",
        ],
      ],
      [
        "Destructuring an array",
        [
          "An array has no names; the order is matched. You can leave the place of an item you do not want empty.",
        ],
      ],
      [
        "Default value and new name",
        [
          "= gives the value to use if the property is missing, : gives the variable its new name.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Destructuring in a parameter",
        [
          "In a function with many parameters you do not need to memorise the order. The = {} at the end prevents an error when no value is given at all.",
        ],
      ],
      ["Swapping two variables", ["No temporary variable is needed."]],
      [
        "In loops and nested",
        [
          "You can destructure every pair or object that comes from for...of on the spot.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "The C++17 form auto [x, y] = cift; looks only at the order. In JavaScript arrays go by order, objects by name.",
        ],
      ],
    ],
    terimler: [
      "Taking the parts of an array or object directly into variables.",
    ],
    hatalar: [
      [
        "Destructuring an object with square brackets: const [ad] = kisi",
        "Square brackets want a value that can be walked in order; you get an “is not iterable” error.",
        "Write const { ad } = kisi.",
      ],
      [
        "Writing { a } = nesne for an existing variable",
        "Braces at the start of a line count as a block; it is a syntax error.",
        "Put it in parentheses: ({ a } = nesne);",
      ],
      [
        "Destructuring null",
        "The property of null cannot be read; you get a TypeError.",
        "Write const { ad } = kisi ?? {}.",
      ],
    ],
    gercek: [
      "In React the line const [sayi, setSayi] = useState(0) is array destructuring.",
      "Only the needed fields are taken from a server answer: const { id, ad } = await yanit.json().",
    ],
  },
  "javascript.j06-yayma-ve-toplama": {
    baslik: "Spread and rest",
    ozet: "With three dots, merge, copy and collect the rest.",
    neden:
      "Three dots do two different jobs: they open an array into its items or gather separate values in an array. Where they stand decides which one it is.",
    kullanim:
      "When joining lists, updating settings, and in functions that take any number of values.",
    giris: [
      [
        "Spread: opening",
        [
          "Where you give a value, ... opens the items one by one. It is used to join arrays and to give an array to a function that expects separate values.",
        ],
      ],
      [
        "Rest: gathering",
        [
          "... at the end of a parameter list gathers all remaining values in a real array.",
        ],
      ],
      [
        "Updating an object",
        [
          "If the same name comes twice, the last one wins. So spread the old one first, then write what changes.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The rest in destructuring",
        [
          "At the end of a destructuring, ... gathers the remaining items or properties. It is a short way to make a copy without one property.",
        ],
      ],
      [
        "Opening text and dropping duplicates",
        [
          "Text can also be walked in order. A Set holds no duplicates; with spread you go back to an array.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "The Args... form of C++ opens types while compiling. The ... of JavaScript works on a real array while the program runs.",
        ],
      ],
    ],
    terimler: [
      "Opening an array or object into its items.",
      "A parameter that gathers the remaining values in an array.",
      "A collection that holds each value once.",
    ],
    hatalar: [
      [
        "Writing Math.max(dizi)",
        "A single array is given; the result is NaN.",
        "Write Math.max(...dizi).",
      ],
      [
        "Writing the update in the wrong order: { puan: 5, ...eski }",
        "The old puan comes later and overwrites the new one.",
        "Write { ...eski, puan: 5 }.",
      ],
      [
        "Putting the rest parameter in the middle: (...a, b)",
        "Only the last parameter can gather; it is a syntax error.",
        "Move the rest parameter to the end of the list: (a, ...b).",
      ],
    ],
    gercek: [
      "A settings screen spreads the user's choices over the defaults.",
      "Secret fields are separated with rest before sending to a server.",
    ],
  },
  "javascript.j06-map-ve-set": {
    baslik: "Map and Set",
    ozet: "Count, group, remove duplicates and look up quickly.",
    neden:
      "Searching an array from the start each time to ask “have I seen this e-mail before?” gets slower as the list grows. Set and Map answer directly.",
    kullanim: "Dropping duplicates, counting, caching, finding a record by id.",
    giris: [
      [
        "Set: each value once",
        [
          "add adds, has asks whether it is there, delete removes. Adding an existing value again changes nothing.",
        ],
      ],
      [
        "Map: from key to value",
        [
          "set(key, value) writes, get(key) reads. If the key does not exist, get gives undefined.",
        ],
      ],
      [
        "Counting",
        [
          "Read the old number, count it as 0 if there is none, write back one more. These three steps are the pattern for counting and grouping.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Walking through",
        [
          "When you walk a Map with for...of, each step gives a [key, value] pair. The order is the order of adding.",
        ],
      ],
      [
        "Object or Map?",
        [
          "The key of an object is turned into text: 1 and '1' are the same key. A Map keeps the type of the key and accepts objects as keys too. Use an object for a record with known fields, and a Map for a dictionary that grows while the program runs.",
        ],
        [
          ["Structure", "When?"],
          ["Array", "If order and repetition matter"],
          ["Object", "For one record whose fields are known in advance"],
          ["Map", "Finding by key, counting, grouping"],
          ["Set", "Is it there, and dropping duplicates"],
        ],
      ],
      [
        "Objects are compared by reference",
        [
          "Two objects with the same content are two different values. A Set does not count them as duplicates. Use the id field.",
        ],
      ],
      [
        "Turning into JSON",
        [
          "JSON does not know Map and Set and writes them as empty objects. Turn them into an array first.",
        ],
      ],
      [
        "How it differs from C++",
        [
          "std::map keeps its keys sorted, std::unordered_map promises no order. The Map of JavaScript keeps the order of adding. In C++ m[k] adds a missing key; get does not.",
        ],
      ],
    ],
    terimler: [
      "A collection that binds a value to each key.",
      "The same value appearing more than once in a collection.",
    ],
    hatalar: [
      [
        "Writing m['a'] = 1",
        "It is written to a property of the object, not to the Map; size does not change.",
        "Write m.set('a', 1).",
      ],
      [
        "Putting objects with the same content in a Set",
        "Each object is a separate value.",
        "Add the id: kume.add(x.no).",
      ],
      [
        "Reading m.length",
        "Map and Set have no length; you get undefined.",
        "Write m.size.",
      ],
    ],
    gercek: [
      "The ids of selected rows are kept in a Set: the question “is it selected?” is answered at once.",
      "Users that come from a server are found by number with new Map(liste.map((k) => [k.no, k])).",
    ],
  },
};
