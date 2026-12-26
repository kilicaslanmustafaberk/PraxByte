/**
 * HTML ve CSS eğitiminin liste, tablo ve CSS temeli derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_WEB2: Record<string, DersCevirisi> = {
  "web.w01-listeler-ve-tablolar": {
    baslik: "Lists and tables",
    ozet: "Put sequences in lists, and rows and columns in tables.",
    neden:
      "When similar pieces of information form a list or a table, both the eye and a screen reader know how many items there are and which value belongs to what.",
    kullanim: "Shopping lists, menus, timetables, price tables.",
    giris: [
      [
        "Unordered and ordered lists",
        [
          "If changing the order does not break the meaning use ul; if it does, use ol. Every item is an li element. ol adds the numbers itself; if you insert an item, it counts again.",
        ],
      ],
      [
        "A list inside a list",
        [
          "The inner list is written inside the item (li) it belongs to, not between two items.",
        ],
      ],
      [
        "Data tables",
        [
          "A table is made of rows (tr) and rows are made of cells. th is a header cell and td is a data cell. scope says whether the header belongs to the column or to the row.",
          "caption is the name of the table. thead groups the header row and tbody groups the data rows.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Merging cells",
        [
          "colspan widens a cell sideways and rowspan stretches it downwards. No other cell is written in the places that a merged cell covers.",
        ],
      ],
      [
        "Tables are not for page layout",
        [
          "Pages with columns used to be built with tables. Today CSS has grid and flexbox for this. A table is only for data that has rows and columns.",
        ],
      ],
    ],
    terimler: [
      "Items whose order does not matter; written with ul.",
      "Items whose order matters; written with ol.",
      "A th cell that carries the name of a column or a row.",
      "The element that gives the name of the table.",
    ],
    hatalar: [
      [
        "Writing items in ul without li.",
        "The only direct children of ul should be li elements; a screen reader cannot say how many items there are.",
        "Put every item inside <li>…</li>.",
      ],
      [
        "Using td in the header row and making the text bold.",
        "It looks bold, but nobody can tell which cell is the header.",
        "Use th for headers and give the direction with scope.",
      ],
    ],
    gercek: [
      "The top menus of sites are mostly written with ul and the dots are hidden with CSS; a screen reader says “list with 5 items”.",
    ],
  },
  "web.w03-css-kurali": {
    baslik: "CSS rules and selectors",
    ozet: "Write which element looks like what.",
    neden:
      "When you separate the appearance from the content, you can change the colour of a hundred pages with a single line. A CSS rule is the form in which this line is written.",
    kullanim: "The colours, text sizes, spacing and layout of every site.",
    giris: [
      [
        "The parts of a rule",
        [
          "A rule says “which element, and how should it look”. The selector finds the element; each line inside the curly braces is a property and a value. Every line ends with a semicolon.",
        ],
      ],
      [
        "The class selector",
        [
          'class is used to give the same look to the elements you choose. In HTML you write class="uyari" and in CSS you write .uyari. A class can be used on as many elements as you like.',
        ],
      ],
      [
        "Three basic selectors",
        [
          "A class is the most useful one for appearance. An id is used once on a page; it is mostly for links and JavaScript.",
        ],
        [
          ["Selector", "HTML", "What does it select?"],
          ["p", "<p>", "All paragraphs"],
          [".uyari", 'class="uyari"', "The elements that carry that class"],
          ["#baslik", 'id="baslik"', "The single element that carries that id"],
          ["h1, h2", "<h1>, <h2>", "Both of them"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Selecting an inner element",
        [
          "Selectors separated by a space find nested elements: nav a means the links inside nav. The > sign selects only direct children.",
        ],
      ],
      [
        "Depending on the state: hover and focus-visible",
        [
          "Pseudo-classes, which start with a colon, select the state of an element. :hover applies while the pointer is over it and :focus-visible applies when you reach it with the keyboard. A person who uses the keyboard learns from this look where they are.",
        ],
      ],
    ],
    terimler: [
      "The language that decides how the page looks.",
      "The part that says which elements the rule applies to.",
      "The aspect of the look that is changed: colour, spacing, width.",
      "A selector that starts with a dot and looks at the class value.",
      "A form that starts with a colon and selects the state of an element.",
    ],
    hatalar: [
      [
        "Forgetting the dot in a class selector.",
        "The browser looks for an HTML element called uyari and cannot find it.",
        "Write .uyari.",
      ],
      [
        "Forgetting the semicolon.",
        "The browser takes two lines as a single value; neither is applied.",
        "End every line with a semicolon, including the last one.",
      ],
      [
        "Writing outline: none and putting nothing in its place.",
        "A person who uses the keyboard cannot see which button they are on.",
        "Do not remove the outline; give your own look with :focus-visible.",
      ],
    ],
    gercek: [
      "When a brand colour changes, all the pages of the company are renewed at once, because the colour is in a single CSS file.",
    ],
  },
  "web.w03-oncelik-ve-kalitim": {
    baslik: "Priority and inheritance",
    ozet: "When rules conflict, which one applies?",
    neden:
      "The most common reason for “I wrote it but nothing changes” is that another rule wins. When you know which one wins, you stop guessing.",
    kullanim:
      "On large sites, when writing on top of a ready theme, when looking for a mistake.",
    giris: [
      [
        "With equal strength, the last one wins",
        [
          "If two rules give the same property to the same element and their selectors are equally strong, the one that comes later in the file is applied.",
        ],
      ],
      [
        "The more specific one wins",
        [
          "Order matters only when the strength is equal. An id is stronger than a class and a class is stronger than an element name. Below, the p rule comes last but .onemli wins.",
        ],
      ],
      [
        "Counting the strength",
        [
          "Count the ids, classes and element names in the selector separately. Compare them starting from the left; at the first difference the larger one wins.",
        ],
        [
          ["Selector", "Id", "Class", "Element"],
          ["p", "0", "0", "1"],
          ["nav a", "0", "0", "2"],
          [".uyari", "0", "1", "0"],
          ["p.uyari", "0", "1", "1"],
          ["#menu a", "1", "0", "1"],
        ],
      ],
      [
        "Inheritance",
        [
          "Properties about text (color, font-size, line-height) pass from a parent element to its children. The ones about the box (border, padding, margin) do not.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Why is !important the last resort?",
        [
          "!important skips the whole strength calculation. Once you use it, you write a second one to beat it and the order of the rules loses its meaning. Fix the strength of the selector first.",
        ],
      ],
      [
        "CSS variables",
        [
          "Custom properties, which start with two dashes, keep a value in one place. They pass to the whole page by inheritance and are read with var().",
        ],
      ],
    ],
    terimler: [
      "The order that decides which of the rules giving the same property is applied.",
      "The priority that comes from the number of ids, classes and elements in the selector.",
      "The passing of some properties of a parent element to its children.",
      "A value that starts with -- and is read with var().",
    ],
    hatalar: [
      [
        "Adding !important as soon as a rule does not work.",
        "The next change needs a stronger !important.",
        "See which rule wins; fix the selector or the order.",
      ],
      [
        "Using an id selector for appearance.",
        "It is very strong; it cannot be changed with a class.",
        "Write the appearance in classes.",
      ],
    ],
    gercek: [
      "The developer tools of the browser cross out the lines that are not applied; the winning rule appears at the top.",
    ],
  },
  "web.w04-kutu-modeli": {
    baslik: "The box model",
    ozet: "Calculate content, padding, border and margin.",
    neden:
      "The browser places every element as a box. If you cannot calculate the real width of a box, two parts that should fit side by side end up one below the other.",
    kullanim:
      "Cards, buttons, columns; everything that has a size and spacing.",
    giris: [
      [
        "Four layers",
        [
          "From the inside out: content, inner spacing (padding), border, outer spacing (margin). The background colour also paints the padding; the margin is always transparent.",
          "Press “Open in the lab”. There, press “Pick an element” and click the box to see the sizes of the layers.",
        ],
      ],
      [
        "Width of what?",
        [
          "Normally width is only the width of the content. The card above takes up not 200 but 200 + 20 + 20 + 5 + 5 = 250 pixels. With box-sizing: border-box, width becomes the total width including the border.",
        ],
      ],
      [
        "A short way to write four sides",
        [
          "padding and margin take from one to four values. Four values are read clockwise.",
        ],
        [
          ["Written as", "Top", "Right", "Bottom", "Left"],
          ["10px", "10", "10", "10", "10"],
          ["10px 20px", "10", "20", "10", "20"],
          ["10px 20px 30px", "10", "20", "30", "20"],
          ["10px 20px 30px 40px", "10", "20", "30", "40"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Margins collapse",
        [
          "The vertical margins of two blocks one below the other are not added; the larger one applies. Below, 30 and 20 collapse and 30 pixels remain between them.",
        ],
      ],
      [
        "Content that overflows",
        [
          "Text that does not fit in a box with a fixed height spills out. overflow: auto adds a scroll bar when it is needed. In most cases it is best not to give a height; the box grows with its content.",
        ],
      ],
      [
        "Rounded corners and shadow",
        [
          "border-radius rounds the corners. The larger the value, the softer the corner; 50% turns a square box into a circle.",
          "box-shadow puts a shadow behind the box. The order of the values is: shift to the side, shift down, blur, colour. Both only change the look: the size of the box and the place of its neighbours stay the same.",
        ],
      ],
      [
        "A common first line",
        [
          "Many projects start their CSS file with *, *::before, *::after { box-sizing: border-box; }. This way, when you write width, you have written the real width of the box.",
        ],
      ],
    ],
    terimler: [
      "The structure of an element made of content, padding, border and margin.",
      "The space between the content and the border.",
      "The line around the padding.",
      "The space between the box and its neighbours.",
      "The property that decides what the width value measures.",
    ],
    hatalar: [
      [
        "Writing width: 100% and then adding padding.",
        "The total width goes over 100% and the page scrolls sideways.",
        "Use box-sizing: border-box or do not write width.",
      ],
      [
        "Thinking that two margins between two boxes are added.",
        "Vertical margins collapse; the larger one stays.",
        "Give the space from one side only, or use gap inside flex or grid.",
      ],
    ],
    gercek: [
      "The clickable area of a button is made larger with padding; margin only pushes its neighbour away and does not make the clickable area larger.",
    ],
  },
};
