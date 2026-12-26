/**
 * JavaScript eğitiminin ağ, olay döngüsü, modül ve sınıf derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS7: Record<string, DersCevirisi> = {
  "javascript.j09-fetch": {
    baslik: "fetch",
    ozet: "Get data from a server, send data and tell errors apart.",
    neden:
      "Most apps get their data from a server. fetch is the browser's tool for sending requests; it is normal both that an answer comes and that it comes damaged.",
    kullanim: "Weather, product lists, login, sending messages.",
    giris: [
      [
        "Getting data",
        [
          "fetch returns a Promise that ends with a Response. Reading the body takes time too, so json() also needs await.",
          "PraxByte works offline. The address ornek.praxbyte in the examples is a sample server inside the app; no request goes to the real internet.",
        ],
      ],
      [
        "An answer came, but was it successful?",
        [
          "fetch throws an error only if the network cannot be reached. If the server sends 404 or 500, the Promise is still fulfilled. So always check the value yanit.ok.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Sending data",
        [
          "The second parameter carries the method, the headers and the body of the request. The body is text; you turn an object into text with JSON.stringify. The sample server sends back the order it received.",
        ],
      ],
      [
        "Loading, error, result",
        [
          "Every request goes through three states. The user should see all three. finally removes the loading text in both cases.",
        ],
      ],
      [
        "A damaged body",
        [
          "A server may send some other text instead of JSON. In that case json() is rejected with a SyntaxError and caught in the same try.",
        ],
      ],
      [
        "The origin rule",
        [
          'The browser prevents a page from reading data from another site unless that site allows it. This rule is called CORS. The message "Blocked by CORS policy" is about the settings of the server and not about your code.',
        ],
      ],
    ],
    terimler: [
      "Asking a server for something.",
      "The status, headers and body that the server sends.",
      "A number that tells the result: 200 success, 404 not found, 500 server error.",
      "The rule by which a site allows other sites to read from it.",
    ],
    hatalar: [
      [
        "Not checking yanit.ok",
        "A 404 page is taken for data; the error appears much later in another place.",
        "Write if (!yanit.ok) throw …",
      ],
      [
        "Not putting await in front of yanit.json()",
        "You get a Promise, and its properties are undefined.",
        "Write await yanit.json().",
      ],
      [
        "Passing an object directly as the body",
        '"[object Object]" is sent.',
        "Use JSON.stringify.",
      ],
    ],
    gercek: [
      "A parcel tracking screen sends the tracking number and lists the steps that come back.",
      'If the connection is lost while the page opens, the "Try again" button calls the same function.',
    ],
  },
  "javascript.j09-olay-dongusu": {
    baslik: "The event loop",
    ozet: "Predict which line runs when.",
    neden:
      "If you write setTimeout 0 and then side by side, it is not random which one runs first. If you know the event loop, you can predict the order of the output.",
    kullanim:
      "When looking for asynchronous errors and for the reason why a page freezes.",
    giris: [
      [
        "Three places, one rule",
        [
          "The call stack holds the functions that are running now. The microtask queue holds what comes after then and await. The task queue holds timers and clicks.",
          "The rule is: when the stack is empty, first all microtasks run and then a single task; after that the microtasks are looked at again.",
        ],
      ],
      [
        "Until there are no microtasks left",
        [
          "If a microtask adds a new one, that runs in the same round too. The timer waits until all of them are done.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Where does await go?",
        [
          "The lines after await become a microtask. The part up to await runs on the stack at once.",
        ],
      ],
      [
        "Long work makes everything wait",
        [
          "Neither clicks nor timers run before the stack is empty. A long calculation freezes the page. The solution is to split the work into parts or give it to a separate Worker. That is why PraxByte runs your program in a separate worker.",
        ],
      ],
      [
        "The call stack",
        [
          "Every call is put on top of the stack and taken off when it ends. A function that keeps calling itself fills the stack, and a RangeError occurs.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The C++ standard has no ready event loop; interface libraries bring their own. In JavaScript the environment runs the loop; you only leave work for it.",
        ],
      ],
    ],
    terimler: [
      "The mechanism that takes the jobs in the queue to the stack one by one.",
      "The list of functions that are running.",
      "A job that runs before tasks, such as what follows then and await.",
      "A job that enters the queue, such as a timer or a click.",
    ],
    hatalar: [
      [
        "Thinking that setTimeout 0 runs at once",
        "First the stack ends, then the microtasks.",
        "Write code that depends on the order in the same chain.",
      ],
      [
        "Thinking that await makes a long calculation lighter",
        "await does not split the calculating code; it still runs on the stack.",
        "Split the work into parts or use a Worker.",
      ],
    ],
    gercek: [
      "A page that processes a large table in one go does not answer clicks for seconds; if the rows are processed in parts, it stays smooth.",
    ],
  },
  "javascript.j09-zaman-asimi-ve-yeniden-deneme": {
    baslik: "Timeouts and retries",
    ozet: "Cope with a slow network and discard late, outdated responses.",
    neden:
      'Sometimes the network is slow, and sometimes the order of the answers gets mixed up. If "Loading" goes on forever or the result of an old search is written over the new one, nobody thought of these cases.',
    kullanim: "Search boxes, save buttons, sending files, weak connections.",
    giris: [
      [
        "A time limit",
        [
          "Promise.race gives the result of the first one to finish. If you put a Promise that fails after a certain time next to the real job, the waiting has an upper limit.",
        ],
      ],
      [
        "Trying again",
        [
          "With temporary problems it helps to try a few times. Limit the number of attempts, wait a little longer before each one, and in the end report the error instead of hiding it.",
        ],
      ],
    ],
    ayrinti: [
      [
        "An old answer that arrives late",
        [
          'The user searched for "a" and then for "ab"; the answer for "a" came later. Give every request a number, and when an answer comes, check whether its number is still the last one.',
        ],
      ],
      [
        "What should not be tried again?",
        [
          "A request that reads can be repeated. If a request for a payment or an order is repeated, the job may be done twice: the answer was lost, but the server may have received the first request. Repeating permanent errors such as 404 makes no sense either.",
        ],
        [
          ["Situation", "Try again?"],
          ["The connection was lost while reading data", "Yes, a few times"],
          ["500 server error", "A limited number of times"],
          ["404 not found, 400 bad request", "No; the request is wrong"],
          ["An order was sent but no answer came", "Ask for its state first"],
        ],
      ],
      [
        "Waiting for the result and stopping the job",
        [
          "Promise.race does not stop the job that loses the race; it goes on in the background and only its result is ignored. In a browser AbortController or AbortSignal.timeout is used to really cut off a fetch. The PraxByte lab does not have these two.",
        ],
      ],
      [
        "Double clicks",
        [
          "Disabling the button while the job is running, or remembering the running job, prevents the same request from being sent twice.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ std::future::wait_for sets a time limit, but it does not stop the job either; std::jthread with stop_token is used for that. The idea is the same: to stop waiting and to cancel the job are different things.",
        ],
      ],
    ],
    terimler: [
      "The time allowed for a job is over.",
      "Waiting longer after every failed attempt.",
      "The result depends on the order in which the jobs finish.",
    ],
    hatalar: [
      [
        "Trying again without a limit",
        "While the server is down, the program sends requests forever.",
        "Limit the number of attempts and tell the user.",
      ],
      [
        "Thinking that answers come in the order of the requests",
        "The network does not promise an order; an old result overwrites the new one.",
        "Use a number and show only the last request.",
      ],
      [
        "Sending an order again automatically",
        "The first request may have arrived, and there would be two orders.",
        "Ask for the state of the order first.",
      ],
    ],
    gercek: [
      'The error "the old result came back" in search boxes is the third example of this lesson.',
      "Cloud services advise their clients to try again with growing waiting times.",
    ],
  },
  "javascript.j09-geciktirme-ve-seyreltme": {
    baslik: "Debounce and throttle",
    ozet: "Reduce frequent events with debounce and throttle.",
    neden:
      "When the user types 10 letters, 10 requests do not have to go to the server. A scroll event comes dozens of times per second. Reducing events makes an app faster.",
    kullanim: "Search boxes, automatic saving, scrolling, window size.",
    giris: [
      [
        "Debounce: run when it stops",
        [
          "Every new call cancels the previous timer. The function runs once when no call has come for a certain time. It suits search boxes and automatic saving.",
        ],
      ],
      [
        "Throttle: run at fixed intervals",
        [
          "The first call runs at once, and the next ones are skipped until the time is over. It suits regular updates while scrolling.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Which one should you choose?",
        [
          "Ask it like this: does only the last state matter, or are updates needed along the way too?",
        ],
        [
          ["Job", "Method", "Why"],
          [
            "Searching while typing",
            "Debounce",
            "So that half words are not searched",
          ],
          ["Automatic saving", "Debounce", "Once, when typing stops"],
          ["Scroll indicator", "Throttle", "So that it moves while scrolling"],
          [
            "Preventing double clicks",
            "Throttle",
            "The first one runs, the second is skipped",
          ],
        ],
      ],
      [
        "Why a closure?",
        [
          "The variable z is created anew in every call of geciktir and is visible only to the returned function. Two search boxes do not cancel each other's timers.",
        ],
      ],
      [
        "Using it on a page",
        ["Create the wrapped function once and pass it to the event listener."],
      ],
      [
        "Do not forget closing",
        [
          "A delayed save may not have run yet when the page is closed. With important data, do the waiting save at once before closing.",
        ],
      ],
      [
        "The difference from C++",
        [
          "Embedded code that removes the bouncing of a button does the same: it counts repeated signals within a short time as one press. There it is called debounce as well.",
        ],
      ],
    ],
    terimler: [
      "Waiting until the calls stop and doing the job once.",
      "Doing the job at most once in a certain time.",
    ],
    hatalar: [
      [
        "Writing geciktir(...)() inside the event",
        "Every event creates a new timer variable, and none is cancelled.",
        "Create the wrapped function once outside.",
      ],
      [
        "Using debounce for scrolling",
        "The indicator does not change at all until the scrolling ends.",
        "Use throttle.",
      ],
      [
        "Choosing a time that is too long",
        "The user thinks that the search does not work.",
        "For search, 200 to 400 ms is usually enough.",
      ],
    ],
    gercek: [
      "The PraxByte lab saves your code shortly after you stop typing; this is a debounce.",
      "Libraries such as Lodash offer debounce and throttle ready to use.",
    ],
  },
  "javascript.j10-moduller": {
    baslik: "Modules",
    ozet: "Split code into files and export what is needed.",
    neden:
      "In a single file of a thousand lines it is hard to find what you are looking for, and names collide. A module splits the code into files by topic and lets you decide what to open to the outside.",
    kullanim: "In every project with more than one file; when using a library.",
    giris: [
      [
        "Exporting and importing",
        [
          "A name written with export can be taken by another file. A name without it stays inside the file. import wants the names in braces and the path of the file in quotes.",
          "In this lab you can write several files in a single editor: the line // === ad.js === starts a new file. The program starts with the file ana.js.",
        ],
      ],
      [
        "Default export",
        [
          "If the file has a single main part, export default can be used. When you import it, there are no braces and you choose the name.",
        ],
      ],
    ],
    ayrinti: [
      [
        "New names and importing everything",
        [
          "as changes a name that collides. * as collects all exports in a single object.",
        ],
      ],
      [
        "A module runs once",
        [
          "No matter from how many places a file is imported, its code runs once and its variables are shared. An imported name is read-only; to change it, you call a function that the module offers.",
        ],
      ],
      [
        "Modules in the browser",
        [
          'In HTML you write <script type="module" src="ana.js">. The files must be opened through a server; at a file:// address, which opens when you double-click the file, the browser blocks import.',
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ #include copies the text of a file, and header and source are separate. import does not copy text; it connects to the ready exports. C++20 modules are based on a similar idea.",
        ],
      ],
    ],
    terimler: [
      "A file with its own scope that opens chosen names to the outside.",
      "Opening a name to other files.",
      "Using a name that another file opened.",
    ],
    hatalar: [
      [
        "Importing a named export without braces",
        "import x from … looks for a default export, and a SyntaxError occurs.",
        "Write import { x } from …",
      ],
      [
        "Leaving out ./ in the path: from 'vergi.js'",
        "A name without ./ in front counts as the name of a package, and the browser cannot find it.",
        "Write './vergi.js'.",
      ],
      [
        "Using import in a file that is not a module",
        'The error "Cannot use import statement outside a module" occurs.',
        "Load the file as a module.",
      ],
    ],
    gercek: [
      "On a shopping site sepet.js, odeme.js and bicim.js are separate files; the main file brings them together.",
      "If you take only the function you need from a library, the page downloads less code.",
    ],
  },
  "javascript.j10-siniflar": {
    baslik: "Classes",
    ozet: "Write a template for objects with the same structure.",
    neden:
      "Instead of writing a hundred objects for a hundred products with the same properties and methods, you define the pattern once.",
    kullanim:
      "Game characters, bank accounts, interface components, data models.",
    giris: [
      [
        "Pattern and instance",
        [
          "class defines the pattern, and new produces an object from it. constructor runs once when the object is created and sets up the properties with this. Every instance has its own properties.",
        ],
      ],
      [
        "Private fields",
        [
          "A field that starts with # can be reached only from inside the class. So the balance cannot be changed except by the methods that check the rule. A private field is declared at the top of the class.",
        ],
      ],
    ],
    ayrinti: [
      [
        "get and set",
        [
          "A method written with get is read without parentheses; it suits calculated values. set runs when something is assigned.",
        ],
      ],
      [
        "static",
        [
          "A static member belongs to the class itself and not to an instance; it is called with the name of the class.",
        ],
      ],
      [
        "Passing a method as a callback",
        [
          "When you separate a method from its object, this is lost. The solution is to make the call inside an arrow function.",
        ],
      ],
      [
        "The difference from C++",
        ["The table shows how classes compare in the two languages."],
        [
          ["Topic", "C++", "JavaScript"],
          ["Constructor", "With the name of the class", "constructor"],
          ["Privacy", "private:", "#alan"],
          [
            "Object",
            "Urun d(…); can be on the stack",
            "new Urun(…) always gives a reference",
          ],
          [
            "Destruction",
            "The destructor runs",
            "There is no destructor; the garbage collector cleans up",
          ],
        ],
      ],
    ],
    terimler: [
      "The pattern of objects with the same structure.",
      "An object produced from a class with new.",
      "The method that runs when an object is created.",
      "A field written with # that can be reached only inside the class.",
    ],
    hatalar: [
      [
        "Leaving out new: Urun('Defter')",
        "The error \"Class constructor … cannot be invoked without 'new'\" occurs.",
        "Write new Urun('Defter').",
      ],
      [
        "Leaving out this in a method: fiyat -= 5",
        "A variable named fiyat is looked for, and a ReferenceError occurs.",
        "Write this.fiyat.",
      ],
      [
        "Putting commas between the methods",
        "The body of a class is not an object literal; a syntax error occurs.",
        "Delete the commas.",
      ],
    ],
    gercek: [
      "In a game every enemy is an object produced from the class Dusman that carries its own life points.",
      "Date, Map and Error are used like classes too: new Date().",
    ],
  },
  "javascript.j10-kalitim": {
    baslik: "Inheritance and prototypes",
    ozet: "Derive from a parent class and see where a method comes from.",
    neden:
      'A cat and a dog are both animals; instead of writing the common properties twice, you put them into a base class. JavaScript does this with the prototype chain; that is where the answer to "where did this method come from?" is.',
    kullanim:
      "Your own kinds of errors, interface components, the methods of built-in arrays and strings.",
    giris: [
      [
        "Deriving from a base class",
        [
          "extends brings the methods of the base class into the derived class. If the derived class has a constructor, super(...) must be called before this. A method with the same name takes the place of the one above; you reach that one with super.ad().",
        ],
      ],
      [
        "The prototype chain",
        [
          "If a property is not on the object, the engine looks at the prototype of the object and, if it is not there either, at the prototype of that. If it is not found by the end of the chain, you get undefined. The class syntax is built on this mechanism.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Methods are shared",
        [
          "The methods of a class are not copied into every object; they exist once on the prototype. map and push of arrays are on Array.prototype too.",
        ],
      ],
      [
        "Your own kind of error",
        [
          "A class derived from Error lets you tell with instanceof which problem occurred.",
        ],
      ],
      [
        "Inheritance or composition?",
        [
          'Deep chains of inheritance produce code that is hard to change. If you would not say "a car is an engine", put the engine in as a property. For common behaviour an ordinary function is often enough.',
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ the method of the base class must be virtual for the version of the derived class to be called. In JavaScript the search always happens at run time; all methods behave as if they were virtual. There is no multiple inheritance.",
        ],
      ],
    ],
    terimler: [
      "A derived class carries the properties of its base class.",
      "The connected object where a property is looked for if the object does not have it.",
      "The derived class writes a method with the same name again.",
    ],
    hatalar: [
      [
        "Not calling super in the constructor of a derived class",
        "this is not set up yet, and a ReferenceError occurs.",
        "Write super(…) on the first line.",
      ],
      [
        "Adding your own method to Array.prototype",
        "It affects all arrays and libraries, and names may collide.",
        "Write an ordinary function.",
      ],
    ],
    gercek: [
      'Payment code separates "not enough balance" and "no connection" with different classes and shows a different message for each.',
      "A button element in the browser takes its methods from the chain HTMLElement, Element, Node.",
    ],
  },
  "javascript.j10-uretecler": {
    baslik: "Iterators and generators",
    ozet: "Produce values on demand and make your object iterable.",
    neden:
      "for...of works in the same way on arrays, strings and Maps. Behind it there is a small agreement; once you know it, you can make your own object iterable too.",
    kullanim: "Processing a large list in parts, producing ids, data in pages.",
    giris: [
      [
        "A generator is a function that can pause",
        [
          "When a function written with function* is called, its body does not run at once; a generator object comes back. Whenever for...of asks for a value, the body goes on to the next yield and stops there.",
        ],
      ],
      [
        "Moving on by hand",
        [
          "next() moves one step and gives an object with two fields: value is the value produced, and done answers whether it is finished.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Producing on demand",
        [
          "A generator runs only as far as asked. So you can even write a series without an end; the one who iterates stops with break.",
        ],
      ],
      [
        "Making your own object iterable",
        [
          "Every object with a method named Symbol.iterator can be used with for...of and spread. Writing the method as a generator is the shortest way.",
        ],
      ],
      [
        "Processing in parts",
        [
          "If you want to send a list of a thousand records in groups of a hundred, a generator gives the parts one after the other; they are not all in memory at the same time.",
        ],
      ],
      [
        "A generator is used up once",
        [
          "A finished generator does not go back to the start. Call the function again to iterate again.",
        ],
      ],
      [
        "Handing over with yield*",
        ["yield* produces the items of another iterable value one by one."],
      ],
      [
        "The difference from C++",
        [
          "In C++ being iterable means having the iterators begin and end. std::generator and co_yield in C++23 follow the same idea as function* and yield in JavaScript.",
        ],
      ],
    ],
    terimler: [
      "An object that gives the next value with its method next.",
      "The result of a function that pauses at yield and produces values on demand.",
      "A value with a Symbol.iterator method that can be used with for...of.",
    ],
    hatalar: [
      [
        "Forgetting the asterisk: function say()",
        "yield can be used only in a generator; a syntax error occurs.",
        "Write function* say().",
      ],
      [
        "Spreading an endless generator: [...tekler()]",
        "It tries to build an array that never ends, and the program is stopped.",
        "Iterate with for...of and stop with break.",
      ],
      [
        "Iterating a finished generator again",
        "It comes back empty.",
        "Call the function again.",
      ],
    ],
    gercek: [
      "Code that takes all records from a server with pages offers the pages through a generator as if they were a single list.",
      "Library tools that read large files line by line use the same agreement.",
    ],
  },
};
