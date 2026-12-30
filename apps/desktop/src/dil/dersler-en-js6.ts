/**
 * JavaScript eğitiminin olay, form, yerel kayıt ve asenkron derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_JS6: Record<string, DersCevirisi> = {
  "javascript.j08-olaylar": {
    baslik: "Events",
    ozet: "Respond to clicks and keys.",
    neden:
      'A page cannot know when the user will click. An event listener is the way to say "when this happens, do that".',
    kullanim: "Buttons, keyboard shortcuts, dragging, sending forms.",
    giris: [
      [
        "Listening for a click",
        [
          "addEventListener takes the name of the event and the function to run. The function is called again for every click. After you run the code, press the button on the page.",
        ],
      ],
      [
        "The event object",
        [
          "The listener receives an object with information about the event. target is the element where the event happened. In keyboard events key is the name of the key that was pressed.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Events travel upwards",
        [
          "A click on an element also reaches the elements above it, one after the other. So instead of a separate listener on every row you put a single one on the list; rows added later work too.",
        ],
      ],
      [
        "Stopping the bubbling and the default behaviour",
        [
          "stopPropagation prevents the event from travelling upwards, preventDefault prevents the browser's own behaviour (sending a form, following a link). They are two different things.",
        ],
      ],
      [
        "Removing a listener",
        [
          "removeEventListener needs the same function, so give the function a name. If it should run only once, { once: true } is enough.",
        ],
      ],
    ],
    terimler: [
      "Something that happens, such as a click, a key press or the page finishing loading.",
      "The function that is called when the event happens.",
      "An event travelling from the inner element to the outer ones.",
      "Putting a single listener on the container for many elements.",
    ],
    hatalar: [
      [
        "Writing addEventListener('click', kaydet())",
        "kaydet runs at once; nothing happens on a click.",
        "Pass it without parentheses: kaydet",
      ],
      [
        "Adding a listener inside another listener",
        "Every click adds one more listener, and the work is repeated more and more often.",
        "Add the listener once, outside.",
      ],
      [
        "Using the name 'onclick'",
        "In addEventListener the name of the event is 'click'.",
        "Leave out the prefix on.",
      ],
    ],
    gercek: [
      "In a to-do list a single listener is enough for hundreds of rows.",
      "The Ctrl+S shortcut: keydown is listened for, and preventDefault stops the browser's save window.",
    ],
  },
  "javascript.j08-formlar": {
    baslik: "Working with forms",
    ozet: "Take the input, check it and show a clear message.",
    neden:
      "Getting what the user typed, checking it and explaining a mistake clearly is the job of almost every page.",
    kullanim: "Forms for registration, login, search, orders and comments.",
    giris: [
      [
        "Catching the form",
        [
          "The submit event is triggered both by the button and by the Enter key. When a form is sent, the browser reloads the page; preventDefault stops this. The content of a field is in its value property and is always text.",
        ],
      ],
      [
        "Checking and giving feedback",
        [
          "An error message should say what is wrong and how to correct it, and it should be next to the field. What the user typed is not deleted.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Reading all fields at once",
        [
          "FormData collects the fields that have a name attribute. Object.fromEntries turns it into an object. A field without a name is not included.",
        ],
      ],
      [
        "Reacting while the user types",
        [
          "The input event runs on every change; change runs when the field is left or a choice changes. For live search input is used. The state of a checkbox is in its checked property.",
        ],
      ],
      [
        "Checking in the browser is not enough",
        [
          "The check on the page is there to answer the user quickly. Anyone who wants to can bypass it and send a request straight to the server; so the same rules must be checked on the server too.",
        ],
      ],
    ],
    terimler: [
      "Completing a form with the button or Enter.",
      "Checking whether the input follows the rules.",
    ],
    hatalar: [
      [
        "Listening for the click event of the button",
        "If the form has no submit button, sending with Enter is not caught and the page reloads. Also, click runs even when fields are invalid.",
        "Listen for the submit event of the form.",
      ],
      [
        "Leaving out preventDefault",
        "The page reloads; the messages in the console and the data are lost.",
        "Put olay.preventDefault() on the first line.",
      ],
      [
        "Using alan instead of alan.value",
        "The element object is not text.",
        "Use alan.value.",
      ],
    ],
    gercek: [
      "A registration form shows the rules while you type the password and marks only the missing field when you send it.",
      "A search box narrows the list with every key.",
    ],
  },
  "javascript.j08-yerel-kayit": {
    baslik: "LocalStorage",
    ozet: "Store small data in the browser and read it back.",
    neden:
      "When the page reloads, the variables are gone. localStorage keeps small data in the same browser; a list or a setting is still there when you open the page again.",
    kullanim:
      "The chosen theme, draft texts, recent searches, an offline to-do list.",
    giris: [
      [
        "Storing and reading",
        [
          "setItem writes a key and a value, getItem reads it. If there is no value, null comes back. In this lab the storage belongs to your file; the example in the lesson starts empty every time.",
        ],
      ],
      [
        "Only text is stored",
        [
          "If you pass an object or an array, it is turned into text and spoiled. Use JSON.stringify for writing and JSON.parse for reading.",
        ],
      ],
      [
        "Reading safely",
        [
          "The entry may not exist at all, or it may be damaged. Put the reading into a function that gives a default value.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Deleting",
        [
          "removeItem deletes a single key, clear the whole storage of that site.",
        ],
      ],
      [
        "Limits",
        [
          "The storage belongs to the site and is limited to about 5 MB. If the user clears the browser data, it is lost; do not keep important data only here.",
        ],
      ],
      [
        "What should not be stored?",
        [
          "All code that runs on the page can read localStorage. Do not keep secrets such as passwords, card numbers and session keys here.",
        ],
      ],
      [
        "The difference from C++",
        [
          "A C++ program writes its data to a file itself. For security reasons, code in the browser cannot freely reach the files of the computer; localStorage is a limited area that the browser provides.",
        ],
      ],
    ],
    terimler: [
      "The permanent key-value area that the browser sets aside for a site.",
      "The name used to find an entry.",
    ],
    hatalar: [
      [
        "Storing an array without stringify",
        "It becomes a single text such as 'Oku,Yaz'; when you read it back it is not an array.",
        "Use JSON.stringify.",
      ],
      [
        "Using the result of getItem without checking it",
        "The first time null comes back and the program fails.",
        "Give a default value with ??.",
      ],
    ],
    gercek: [
      "Local storage can bring back an unfinished comment even if the page was closed by accident.",
      "The high score of a game is kept on the same computer.",
    ],
  },
  "javascript.j08-oturum-kaydi": {
    baslik: "SessionStorage and data lifetime",
    ozet: "Choose where data lives and for how long.",
    neden:
      "Should an unfinished form be deleted when the tab is closed, or should it still be there tomorrow? Depending on the answer you choose a variable, SessionStorage or LocalStorage.",
    kullanim:
      "Forms with several steps, chosen filters, theme settings, temporary baskets.",
    giris: [
      [
        "Three places, three lifetimes",
        [
          "A variable is lost when the page reloads. SessionStorage survives a reload in the same tab and is deleted when the tab is closed. LocalStorage stays even if the browser is closed.",
        ],
        [
          [
            "Place",
            "When the page reloads",
            "When the tab is closed",
            "In another tab",
          ],
          ["Variable", "deleted", "deleted", "not visible"],
          ["SessionStorage", "stays", "deleted", "not visible"],
          ["LocalStorage", "stays", "stays", "visible on the same site"],
        ],
      ],
      [
        "They are used in the same way",
        [
          "SessionStorage also works with setItem, getItem and removeItem and stores only text.",
        ],
      ],
      [
        "The two do not get mixed up",
        [
          "You can use the same name in both places; the values are kept separately.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Bringing back an unfinished form",
        [
          "Store the draft while the user types, put it back when the page opens and delete it when the form is sent. This way an accidental reload does not destroy what was typed.",
        ],
      ],
      [
        "Three questions for choosing",
        [
          "Is it needed tomorrow as well? If so, LocalStorage. Only until this job is done? SessionStorage. If it does not matter that it is lost on a reload, a variable is enough.",
          "If it has to be visible on another device too, none of them is enough; the data must be on a server.",
        ],
      ],
      [
        "Not suitable for secrets",
        [
          "Every script that runs on the page can read both. Passwords and access keys are not written here.",
        ],
      ],
      [
        "In this lab",
        [
          "In the PraxByte lab the content of localStorage is kept together with your file. sessionStorage starts empty every time you run the code; this is like closing the tab and opening it again.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In a desktop program temporary data is in memory and permanent data in a file, and you manage both. The browser does not let you open files; instead it gives you these two stores with fixed lifetimes.",
        ],
      ],
    ],
    terimler: [
      "A text store of the browser that lasts as long as the tab is open.",
      "The time from the creation of data until it is deleted.",
    ],
    hatalar: [
      [
        "Writing a permanent setting to SessionStorage",
        "The setting is lost when the tab is closed.",
        "Use LocalStorage.",
      ],
      [
        "Writing an unfinished form to LocalStorage and not deleting it",
        "Weeks later an old draft comes back.",
        "Use SessionStorage or delete it when the form is sent.",
      ],
      [
        "Storing an object directly",
        "It is turned into text and becomes [object Object].",
        "Write with JSON.stringify and read with JSON.parse.",
      ],
    ],
    gercek: [
      "On a payment screen with several steps, the step you are at is kept in the session storage.",
      "The choice of a theme is permanent; it is kept in LocalStorage.",
    ],
  },
  "javascript.j09-asenkron": {
    baslik: "Asynchronous code and timers",
    ozet: "Do other work while waiting; start and stop a timer.",
    neden:
      "It can take a second until a server answers. Meanwhile the page must not freeze, and the buttons must work. Asynchronous code is the way to do other work while waiting.",
    kullanim: "Network requests, timers, reading files, animation.",
    giris: [
      [
        "The written order is not the running order",
        [
          "setTimeout leaves a job that runs when the given time is over and returns at once. The program does not wait; it goes on to the next line. The time is in milliseconds: 1000 is one second.",
        ],
      ],
      [
        "Repeated work",
        [
          "setInterval repeats the job at a fixed interval and returns a number. clearInterval stops it with this number. If you do not stop it, it goes on until the page is closed.",
        ],
      ],
      [
        "The time is a lower limit",
        [
          'A timer runs after this much time "at the earliest". If other code is running at that moment, it waits until it ends. So even with a time of 0 the job is done after the current code has finished.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Changing your mind",
        [
          "clearTimeout cancels a job that has not run yet. In a search box it is used to send one request when the user stops typing instead of one for every key.",
        ],
      ],
      [
        "You cannot get an asynchronous result with return",
        [
          "The function sets the timer and ends at once. The return inside does not become the result of the outer function. You carry the result with a callback or with a Promise, which you will see in the next lesson.",
        ],
      ],
      [
        "The difference from C++",
        [
          "In C++ std::this_thread::sleep_for stops the thread; for other work you open a second one. In JavaScript the code of a page runs in a single thread; waiting does not mean stopping but putting the job in a queue.",
        ],
      ],
    ],
    terimler: [
      "Work whose result comes later and that does not stop the program while it waits.",
      "Work done in order, where the next one does not start before the previous one ends.",
      "A tool that runs a job after a certain time or at intervals.",
    ],
    hatalar: [
      [
        "Thinking that the line after setTimeout waits",
        "The next line runs at once.",
        "Put the code that has to wait into the callback.",
      ],
      [
        "Not stopping setInterval",
        "The work is repeated until the page is closed.",
        "Keep the number and call clearInterval.",
      ],
    ],
    gercek: [
      'The countdown "Code sent, ask again in 60 seconds" is made with setInterval.',
      "A notification closes after a few seconds with setTimeout.",
    ],
  },
  "javascript.j09-promise": {
    baslik: "Promise",
    ozet: "Wait for a result that will come later and catch its error.",
    neden:
      'If you write three asynchronous jobs with nested callbacks, the code moves to the right and error handling is scattered. A Promise represents "a value whose result will come later" with a single object.',
    kullanim:
      "fetch, reading files, asking for permission: modern asynchronous tools all return a Promise.",
    giris: [
      [
        "Three states",
        [
          "At first a Promise is pending. If the work ends well, it is fulfilled with resolve; if it fails, it is rejected with reject. Once it is settled, it does not change. then receives the result, catch the error.",
        ],
      ],
      [
        "Chaining",
        [
          "then returns a new Promise. The value you return from it goes to the next then. If you return a Promise, the chain waits for it. A single catch at the end of the chain covers all steps above it.",
        ],
      ],
      [
        "An error jumps along the chain",
        [
          "If a step throws an error, the thens in between are skipped and the first catch runs. After catch the chain goes on normally.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Waiting together",
        [
          "Promise.all waits for all jobs at the same time and gives the results as an array in the order you passed them. If one is rejected, all count as rejected. To see every result separately, allSettled is used.",
        ],
      ],
      [
        "The first to finish",
        [
          "Promise.race gives the first one that is settled. It is a short way to set a time limit.",
        ],
      ],
      [
        "The difference from C++",
        [
          "The result of std::future is taken with get(), and the thread waits until it arrives. With a Promise there is no waiting; you give the function that is called when the result comes.",
        ],
      ],
    ],
    terimler: [
      "An object that represents a job whose result will come later.",
      "The job ended successfully.",
      "The job ended with an error.",
    ],
    hatalar: [
      [
        "Not returning a new Promise inside then",
        "The chain does not wait for it; the next then receives undefined.",
        "Write return bekle(…) or use an arrow function with a single expression.",
      ],
      [
        "Leaving out catch",
        "The error appears in the console as unhandled, and the user sees nothing.",
        "Put a catch at the end of the chain.",
      ],
    ],
    gercek: [
      "A product page asks for the image, the comments and the stock at the same time with Promise.all; the total time is that of the slowest one.",
      "Promise.race sets a time limit against a slow server.",
    ],
  },
  "javascript.j09-async-await": {
    baslik: "async and await",
    ozet: "Write asynchronous steps so that they read in order.",
    neden:
      "async and await turn asynchronous code into plain lines that are read in order. In the background there is still a Promise; only the writing becomes easier.",
    kullanim: "In almost all modern code that gets data from a server.",
    giris: [
      [
        "await waits for the result",
        [
          "await is written only inside an async function (or a module). That function pauses until the Promise is settled; the rest of the program does not.",
        ],
      ],
      [
        "An async function always returns a Promise",
        [
          "The value you return becomes the result of the Promise. So the caller has to use await too; otherwise it gets a Promise and not the value.",
        ],
      ],
      [
        "try and catch for errors",
        [
          "A rejected Promise throws an error on the line with await. You catch it with the try/catch you know.",
        ],
      ],
    ],
    ayrinti: [
      [
        "One after the other or together?",
        [
          "If two awaits are written one after the other, the second job starts when the first one ends. If the jobs do not depend on each other, start both first and then wait with Promise.all.",
        ],
      ],
      [
        "await in a loop",
        [
          "Inside for...of await waits in every round. forEach does not wait; it starts all the async functions you pass at once.",
        ],
      ],
      [
        "await directly in a module",
        [
          "A file that contains import or export is a module, and await can be written at its top level.",
        ],
      ],
      [
        "The difference from C++",
        [
          "co_await in C++20 looks similar, but to use it you need a suitable coroutine type. In JavaScript the support is part of the language and works with every Promise.",
        ],
      ],
    ],
    terimler: [
      "A function in which await can be used and that always returns a Promise.",
      "Making only the function it is in wait until the Promise is settled.",
    ],
    hatalar: [
      [
        "Forgetting to write await",
        'You get a Promise instead of the value; a calculation gives NaN and a text "[object Promise]".',
        "Put await in front of a call that returns a Promise.",
      ],
      [
        "Waiting for independent jobs one after the other",
        "The total time becomes longer for no reason.",
        "Use Promise.all.",
      ],
      [
        "Expecting forEach to keep the order with await",
        "forEach does not wait for the Promises that are returned.",
        "Use for...of.",
      ],
    ],
    gercek: [
      "A login button: check the user, get the profile, show the page; three steps are three lines with await.",
      "A dashboard asks for the data of independent cards together with Promise.all.",
    ],
  },
};
