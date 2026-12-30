/**
 * HTML ve CSS eğitiminin kalan derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_WEB3: Record<string, DersCevirisi> = {
  "web.w01-anlamli-yapi": {
    baslik: "Meaningful page structure",
    ozet: "Name the sections with header, nav, main and article.",
    neden:
      "If you write everything with div, the page may look right on screen, but nothing says where the menu, the main content and the footer are. Semantic elements give these parts a name.",
    kullanim: "The header, menu, main content and footer of every site.",
    giris: [
      [
        "The regions of a page",
        [
          "A screen reader offers a list of these regions; the user can skip the menu and go straight to the main content. A page has one main.",
        ],
      ],
      [
        "article and section",
        [
          "article is content that still makes sense when taken on its own and put elsewhere: a news item, a product, a comment. section is a part of a topic and usually has its own heading.",
        ],
      ],
      [
        "When to use div and span?",
        [
          "div and span have no meaning. If no suitable element exists, they are used only for layout or colour with CSS: div is a block, span an inline piece.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Button or link?",
        [
          "If it takes you somewhere else use a; if it does something on this page use button. Making a div clickable shuts out keyboard users: a div cannot be reached with Tab or pressed with Enter.",
        ],
      ],
      [
        "Which element should I choose?",
        [
          "Ask the questions below in order and use the first element that fits.",
        ],
        [
          ["Question", "Element"],
          ["Are these the main links?", "nav"],
          ["Is it the main content of the page?", "main"],
          ["Does it make sense on its own?", "article"],
          ["Is it a part with a heading?", "section"],
          ["Is it extra information loosely related to the topic?", "aside"],
          ["Is it needed only for layout?", "div"],
        ],
      ],
    ],
    terimler: [
      "Choosing an element by the meaning of the content, not by its look.",
      "A part that a screen reader can jump to: main, nav, header, footer.",
      "The nav element, which gathers the main links.",
      "The div and span elements, which carry no meaning.",
    ],
    hatalar: [
      [
        "Writing every part with div.",
        "The regions of the page are unknown; the menu cannot be skipped.",
        "First look for a semantic element; use div if there is none.",
      ],
      [
        "Making a clickable div.",
        "It cannot be reached with the keyboard and the screen reader does not say it is a button.",
        "Use button for an element that does something.",
      ],
      [
        "Putting two main elements on a page.",
        "The “go to main content” command cannot know where to go.",
        "Gather the main content in one main.",
      ],
    ],
    gercek: [
      "The reading view of browsers uses the article and main elements to drop ads and menus and find the text.",
    ],
  },
  "web.w02-formlar": {
    baslik: "Forms",
    ozet: "Connect each field to its label and choose the right type.",
    neden:
      "A form is how you get information from the user. A field without a label is like a sheet of paper that does not say what to write on it.",
    kullanim: "Sign-up, search, order and feedback screens.",
    giris: [
      [
        "Label and field",
        [
          "label is the name of the field. When the for value equals the id of the field, the two are linked: pressing the label selects the field, and the screen reader says its name.",
          "name decides under which name the information is sent. A field without name is not sent. Fill in the form and press Send; what would be sent is written below.",
        ],
      ],
      [
        "Field types",
        [
          "The right type opens the right keyboard on a phone and prevents wrong input from the start.",
        ],
      ],
      [
        "Choosing: checkbox, radio and list",
        [
          "A checkbox is on or off; more than one can be chosen. Among radio buttons with the same name, only one can be chosen. select saves space for long lists.",
          "fieldset gathers related options, legend writes the question of the group.",
        ],
      ],
    ],
    ayrinti: [
      [
        "placeholder does not replace a label",
        [
          "The placeholder disappears when you start typing; the user may forget what the field is. A visible label is always needed. placeholder is only for showing an example.",
        ],
      ],
      [
        "The type of a button",
        [
          'A button inside a form sends the form if no type is written. Write type="button" on a button that only does something on the page.',
        ],
        [
          ["Type", "When pressed"],
          ["submit", "Sends the form (this applies if no type is written)"],
          ["button", "Does nothing; JavaScript gives it a job"],
          ["reset", "Returns the fields to their first values"],
        ],
      ],
    ],
    terimler: [
      "An element that sends the information taken from the user together.",
      "The visible name of an input field.",
      "The name that the information carries when it is sent.",
      "A field where only one of the same group can be chosen.",
      "A choice field that can be on or off.",
    ],
    hatalar: [
      [
        "Giving radio buttons different names.",
        "They do not form a group; both can be chosen.",
        "Give the options of one question the same name.",
      ],
      [
        "Writing different values for the label's for and the field's id.",
        "The label is not linked to any field; pressing it does nothing.",
        "Write the two values letter for letter the same.",
      ],
      [
        "Leaving out name.",
        "The field is visible but is not part of what is sent.",
        "Give a name to every field you want to send.",
      ],
    ],
    gercek: [
      'When you touch a type="email" field on a phone, the @ sign is ready on the keyboard; a small attribute reduces typing errors.',
    ],
  },
  "web.w02-form-denetimi": {
    baslik: "Form validation",
    ozet: "Catch wrong input before sending and write clear messages.",
    neden:
      "If missing or wrong information is caught before it is sent, the user does not have to wait. The browser does most of this check without a line of JavaScript.",
    kullanim: "Required fields, password length, postcode format.",
    giris: [
      [
        "The browser's check",
        [
          'required prevents empty fields, minlength short input and type="email" a wrong address. The form is sent only if all fields are valid. Try leaving the fields empty and pressing Send.',
        ],
      ],
      [
        "Asking for a format: pattern",
        [
          "pattern gives the shape that the text must fit. [0-9]{5} means five digits. The user cannot know the pattern; write the expected format clearly in the label. An empty field passes the pattern and minlength checks; if it must be filled in, add required too.",
        ],
      ],
      [
        "Writing your own message",
        [
          'The browser\'s bubble disappears quickly. You can turn it off with novalidate and write the message under the field. aria-describedby links the message to the field; role="alert" makes it read out at once.',
          "The message should say what to do, not only what is wrong.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The browser's check is not security",
        [
          "The user can change the page's code or send a request directly to the server. The check on the page is for convenience; the server must do the same check again.",
        ],
      ],
      [
        "Showing an error only with colour is not enough",
        [
          "A colour-blind user may not notice a red border. There must be text or an icon next to the colour.",
        ],
      ],
    ],
    terimler: [
      "Checking whether the information entered follows the rules.",
      "A field that stops the form from being sent when it is empty.",
      "The format that the text must fit.",
      "The computer or program that receives the information and answers.",
    ],
    hatalar: [
      [
        "Writing “Invalid input”.",
        "The user does not learn what to correct.",
        "Say what is expected: “Write the phone number with 10 digits.”",
      ],
      [
        "Checking only on the page and not on the server.",
        "A malicious person can skip the page and send wrong data.",
        "Apply the same rules on the server too.",
      ],
    ],
    gercek: [
      "On payment pages the card number field opens the number keyboard and reports a missing digit before sending.",
    ],
  },
  "web.w03-renk-ve-yazi": {
    baslik: "Color and text",
    ozet: "Color, size units, line height and contrast.",
    neden:
      "However good its content, a page that cannot be read is useless. Text size, line spacing and contrast affect reading directly.",
    kullanim: "Article pages, buttons, warnings, table and form text.",
    giris: [
      [
        "Writing a colour",
        [
          "#1a5aa8 and rgb(26, 90, 168) are the same colour. Three numbers of two digits give the amount of red, green and blue between 00–ff (0–255).",
        ],
      ],
      [
        "Units of size",
        [
          "px is fixed. em is calculated from the element's own text size; inside font-size it uses the text size of the parent. rem always uses the text size of the root element. The root size is usually 16 pixels; 1.5rem = 24 pixels.",
          "If the user enlarges text in the browser, sizes written with rem grow too; those written with px do not.",
        ],
      ],
      [
        "Comfortable reading",
        [
          "line-height is the line spacing; 1.5 without a unit means one and a half times the text size. max-width: 60ch limits a line to about 60 characters; in a long line the eye has trouble finding the next one.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Contrast",
        [
          "For normal text the contrast ratio with the background must be at least 4.5. Light grey text may look nice in a design, but it cannot be read in sunlight or with weak eyesight.",
        ],
      ],
      [
        "The font list",
        [
          "font-family takes several names. The browser uses the first font found on the computer. A general name such as serif, sans-serif or monospace goes at the end of the list; it is always available.",
        ],
      ],
      [
        "Gradients, transparency and underlines",
        [
          "linear-gradient draws a smooth change between two or more colours. It counts as an image, not a colour, so it is written with background or background-image, not with background-color. Text on top of a gradient must stay readable at every point.",
          "opacity makes the whole element transparent, together with the text inside it. If you want only the background to be transparent, use a transparent colour such as rgb(0 0 0 / 40%). text-decoration controls the line under a link; if you remove the line from a link inside text, only the colour shows that it is a link, and that is not enough for everyone.",
        ],
      ],
    ],
    terimler: [
      "Six digits that start with # and give the amounts of red, green and blue.",
      "A number that shows the brightness difference between text and background; it is between 1 and 21.",
      "The distance between the baselines of two lines.",
      "A unit measured from the text size of the root element.",
    ],
    hatalar: [
      [
        "Writing line-height in px.",
        "When the text grows, the lines overlap.",
        "Use a number without a unit: line-height: 1.5.",
      ],
      [
        "Giving information only with colour.",
        "A colour-blind person may not tell red from green.",
        "Add text or an icon next to the colour.",
      ],
    ],
    gercek: [
      "News sites keep the text column narrow even on a wide screen; the line length makes reading faster.",
    ],
  },
  "web.w04-blok-ve-satirici": {
    baslik: "Block and inline elements",
    ozet: "display values, centering and hiding.",
    neden:
      "Some elements are stacked below each other, others stand side by side within the text. If you do not know the difference, you say “I set a width but nothing changed”.",
    kullanim: "Tags inside text, menu links, sections that open and close.",
    giris: [
      [
        "Block and inline",
        [
          "A block element (p, div, h1) takes up the whole line it is on. An inline element (a, span, strong) takes up only as much space as its content and ignores width and height.",
        ],
      ],
      [
        "inline-block",
        [
          "inline-block stands side by side like text but accepts width, height and vertical spacing. It suits tags and small buttons.",
        ],
      ],
      [
        "Hiding",
        [
          "display: none also removes the element from its place. visibility: hidden makes it invisible but its place stays empty. A screen reader reads neither.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Centring",
        [
          "Use text-align: center to centre text, and margin: 0 auto to centre a block with a known width. auto divides the remaining space equally between the two sides.",
        ],
      ],
    ],
    terimler: [
      "An element that takes up the whole line and is stacked below the others.",
      "An element that flows within the text and is as wide as its content.",
      "The property that decides how an element is laid out.",
    ],
    hatalar: [
      [
        "Giving width to a span or a element.",
        "An inline element ignores the width.",
        "Set display: inline-block or block.",
      ],
      [
        "Writing margin: 0 auto without a width.",
        "The block already fills the line; no space is left to share.",
        "Give a width or max-width first.",
      ],
    ],
    gercek: [
      "Drop-down menus are in the display: none state while closed; when opened they become block or flex.",
    ],
  },
  "web.w05-flexbox": {
    baslik: "Flexbox",
    ozet: "Lay items out in one direction, center them and share the space.",
    neden:
      "Putting elements in a row, centring them and sharing the space between them used to need tricks. Flexbox brings this down to a few lines.",
    kullanim: "Top menus, button groups, alignment inside a card.",
    giris: [
      [
        "Putting in a row",
        [
          "When you give the container display: flex, its children come side by side. gap is the space between them. The rule is written on the container, not on the children.",
        ],
      ],
      [
        "Sharing the space",
        [
          "justify-content places the elements along the main axis (horizontal in a row). Change the value and try: flex-start, center, flex-end, space-between.",
          "align-items aligns the elements along the cross axis (vertical in a row).",
        ],
      ],
      [
        "Filling the remaining space",
        [
          "A child with flex: 1 takes the remaining space. If two children have it, the space is divided equally. This is how a fixed button next to a search box is made.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Direction and wrapping",
        [
          "flex-direction: column makes the main axis vertical; then justify-content works vertically and align-items horizontally. flex-wrap: wrap moves elements that do not fit to the next line.",
        ],
      ],
      [
        "Where does each property go?",
        [
          "Most of the layout is on the container; children only state their own share.",
        ],
        [
          ["Property", "Where", "What it does"],
          ["display: flex", "Container", "Turns on flexible layout"],
          ["flex-direction", "Container", "Chooses the main axis"],
          ["justify-content", "Container", "Places along the main axis"],
          ["align-items", "Container", "Aligns along the cross axis"],
          ["gap", "Container", "Opens space between elements"],
          ["flex", "Child", "Its share of the space"],
          ["align-self", "Child", "Its own alignment only"],
        ],
      ],
    ],
    terimler: [
      "A layout that places elements along one axis.",
      "The direction in which elements are placed; horizontal in row, vertical in column.",
      "The direction at right angles to the main axis.",
      "The parent element with display: flex.",
    ],
    hatalar: [
      [
        "Writing the display: flex rule on the children.",
        "What gets placed are the children of the container.",
        "Move the rule to the parent.",
      ],
      [
        "Trying to centre horizontally with justify-content in a column.",
        "The main axis has become vertical.",
        "Use align-items for horizontal.",
      ],
    ],
    gercek: [
      "When a site header has the logo on the left and the menu on the right, it is mostly a justify-content: space-between line.",
    ],
  },
  "web.w05-grid": {
    baslik: "Grid",
    ozet: "Build rows and columns together.",
    neden:
      "A list of cards or a page skeleton needs both rows and columns. Grid sets up both at once.",
    kullanim: "Product lists, photo galleries, dashboards.",
    giris: [
      [
        "Defining columns",
        [
          "grid-template-columns writes the column widths in order. fr means a share of the remaining space: 1fr 2fr makes the second column twice as wide.",
        ],
      ],
      [
        "Repeated columns",
        [
          "repeat(3, 1fr) is the same as 1fr 1fr 1fr. When the elements fill a row, they move to the next one by themselves.",
        ],
      ],
      [
        "Spanning several columns",
        [
          "grid-column: span 2 stretches an element over two columns. 1 / -1 means from the first line to the last, that is, the whole row.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Number of columns by screen",
        [
          "repeat(auto-fit, minmax(160px, 1fr)) tells the browser “make the columns at least 160 pixels, put in as many as fit”. Switch the preview between phone and desktop width and look at the number of columns.",
        ],
      ],
      [
        "Flex or grid?",
        [
          "For a single row or column use flex; if you align rows and columns together use grid. They are also used together: the page skeleton can be grid and the inside of a card flex.",
        ],
      ],
    ],
    terimler: [
      "A layout that places elements in rows and columns.",
      "A share of the remaining space in the grid.",
      "A line that separates columns and rows, numbered from 1.",
      "The space between rows and columns.",
    ],
    hatalar: [
      [
        "Writing columns in percent and adding gap.",
        "When the percentages add up to 100%, the gaps overflow.",
        "Use fr; the gaps are taken off first.",
      ],
      [
        "Writing grid-column: 3 and expecting it to cover three columns.",
        "This means start at line 3.",
        "Write span 3 to cover them.",
      ],
    ],
    gercek: [
      "With a single auto-fit rule, photo galleries have two columns on a phone and six on a wide screen.",
    ],
  },
  "web.w05-konumlandirma": {
    baslik: "Positioning",
    ozet: "relative, absolute, fixed and sticky.",
    neden:
      "A notification badge, a sticky header and a pop-up do not follow the normal flow of the page. position puts these elements where you want them.",
    kullanim: "A basket badge, a fixed top menu, text over a picture.",
    giris: [
      [
        "absolute, relative to what?",
        [
          "position: absolute takes the element out of the flow. top, right, bottom and left are measured from the nearest parent that has a position. That is why position: relative is written on the parent.",
        ],
      ],
      [
        "relative: shifting from its place",
        [
          "position: relative shifts the element from where it should be; its old place stays empty and its neighbours do not move.",
        ],
      ],
      [
        "sticky: a header that sticks when you scroll",
        [
          "A position: sticky element is first in its normal place; when scrolling brings it to the top value, it stays there. Scroll the page in the preview.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The difference between the four values",
        [
          "The default value is static: the element is in the flow, and values such as top and left have no effect.",
        ],
        [
          ["Value", "In the flow?", "Relative to what?"],
          ["relative", "Yes, its place is kept", "Its own normal place"],
          ["absolute", "No", "The nearest parent with a position"],
          ["fixed", "No", "The window; stays put when you scroll"],
          [
            "sticky",
            "Yes",
            "The scrolled area; sticks when it reaches the limit",
          ],
        ],
      ],
      [
        "Overlapping elements: z-index",
        [
          "Among overlapping positioned elements, the one with the larger z-index is in front. If no value is written, the later one in the HTML is in front.",
        ],
      ],
    ],
    terimler: [
      "The order in which elements are placed when no position is given.",
      "Taking an element out of the flow and placing it relative to a parent.",
      "An element that stays in a certain place while you scroll.",
      "A number that says which overlapping element is in front.",
    ],
    hatalar: [
      [
        "Forgetting position: relative on the parent.",
        "The badge goes to the corner of the page, not of the card.",
        "Give relative to the parent where the measuring should start.",
      ],
      [
        "Laying out the whole page with absolute.",
        "When the text gets longer or the screen narrower, elements overlap.",
        "Build the layout with flex or grid; keep absolute for small additions.",
      ],
    ],
    gercek: [
      "Site menus that stay on top while you scroll are made with position: sticky.",
    ],
  },
  "web.w06-duyarli-tasarim": {
    baslik: "A page for every screen",
    ozet: "Flexible widths and media queries.",
    neden:
      "The same page opens on a 360-pixel phone and on a 1920-pixel screen. A fixed width forces sideways scrolling on a phone.",
    kullanim: "On every site published today.",
    giris: [
      [
        "Not fixed, but at most",
        [
          "width: 800px overflows on a phone. max-width: 800px means “at most 800, shrink if there is less space”. Switch the preview to phone width and try.",
        ],
      ],
      [
        "Media query",
        [
          "The rules inside @media apply only if the condition is true. (min-width: 600px) means “if the screen is at least 600 pixels”.",
          "Write for the phone first, then add for the wide screen. This is called mobile first: the rules for a small screen are simpler.",
        ],
      ],
      [
        "Making a picture fit",
        [
          "max-width: 100% keeps the picture inside its container. height: auto keeps its proportions; otherwise it looks squashed.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The viewport line",
        [
          'Without <meta name="viewport" content="width=device-width, initial-scale=1"> in the head, a phone draws the page as if for a wide screen and shrinks it; media queries do not work as you expect.',
        ],
      ],
      [
        "How to choose a breakpoint?",
        [
          "Choose by the content, not by particular phone models. Narrow the preview slowly; the width at which the layout breaks is the right breakpoint.",
        ],
        [
          ["Condition", "When is it true?"],
          ["(min-width: 600px)", "600 pixels and above"],
          ["(max-width: 599px)", "599 pixels and below"],
          [
            "(prefers-reduced-motion: reduce)",
            "When the user wants less motion",
          ],
          [
            "(prefers-color-scheme: dark)",
            "When the user has chosen a dark look",
          ],
        ],
      ],
      [
        "Touch area",
        [
          "A finger is thicker than a mouse pointer. Buttons at least 44 pixels high on a phone reduce wrong touches.",
        ],
      ],
    ],
    terimler: [
      "An approach that makes the page fit the screen width.",
      "An @media rule that applies CSS according to a property of the screen.",
      "The width at which the layout changes.",
      "Writing for the small screen first and adding to it for the wide screen.",
    ],
    hatalar: [
      [
        "Writing width: 1200px on the container.",
        "The page scrolls sideways on a phone.",
        "Use max-width: 1200px.",
      ],
      [
        "Writing the media query before the main rule.",
        "A later rule of the same strength overrides it.",
        "Put @media blocks after the rule they belong to.",
      ],
    ],
    gercek: [
      "Most site visits come from phones; that is why designers start drawing from the narrow screen.",
    ],
  },
  "web.w06-gecis-ve-hareket": {
    baslik: "Transitions and motion",
    ozet: "Build smooth transitions and respect reduced motion.",
    neden:
      "A small transition makes you feel that the button has reacted. Too much of it distracts, and makes some people dizzy.",
    kullanim: "Button reactions, opening menus, loading indicators.",
    giris: [
      [
        "A smooth transition",
        [
          "transition says which property changes and how long it takes. The rule is written on the normal state of the element, so it works both on the way there and back. Move the pointer over the button.",
        ],
      ],
      [
        "Transforming without moving others",
        [
          "transform shifts (translate), enlarges (scale) or turns (rotate) the element. Its neighbours stay in place, which is why the motion is smooth.",
        ],
      ],
      [
        "People who want less motion",
        [
          "Operating systems have a setting that reduces motion. prefers-reduced-motion tells CSS about this wish; respect it by turning transitions off.",
        ],
      ],
    ],
    ayrinti: [
      [
        "How long should it take?",
        [
          "0.1–0.2 seconds is enough for a button reaction. A transition longer than half a second keeps the user waiting. Information must not be given by motion alone.",
        ],
      ],
    ],
    terimler: [
      "The value of a property changing over a certain time.",
      "Shifting, enlarging or turning an element.",
      "A setting that says the user wants less motion.",
    ],
    hatalar: [
      [
        "Writing the transition rule only inside :hover.",
        "It changes smoothly when you enter and suddenly when you leave.",
        "Write it in the element's normal rule.",
      ],
      [
        "Making a page that does not turn motion off.",
        "Motion causes dizziness and nausea in some people.",
        "Turn transitions off for prefers-reduced-motion.",
      ],
    ],
    gercek: [
      "The “reduce motion” option in a phone's accessibility settings also works on the web when sites use this query.",
    ],
  },
  "web.w07-uc-dil-birlikte": {
    baslik: "HTML, CSS and JavaScript together",
    ozet: "Separate the three jobs and add behavior to the page.",
    neden:
      "If you draw the line between the three languages correctly, the code stays small: HTML says what it is, CSS how it looks, JavaScript when it changes.",
    kullanim: "A drop-down menu, tabs, a task list, a form warning.",
    giris: [
      [
        "Change the class, leave the look to CSS",
        [
          "JavaScript does not write colours one by one; it only turns a class on and off. When the look changes, you do not touch JavaScript. aria-expanded tells the screen reader that the section is open.",
        ],
      ],
      [
        "From form to list",
        [
          "The event arrives, the data is read, an element is created and added to the page. The user's text is put in with textContent; with innerHTML the tags inside the text would become part of the page.",
        ],
      ],
      [
        "Division of work",
        ["When you are not sure, look at this table."],
        [
          ["Wish", "Language"],
          ["This is a button", "HTML"],
          ["Make the button green", "CSS"],
          ["Make it darker on hover", "CSS (:hover)"],
          ["Make the list longer when pressed", "JavaScript"],
          ["Stack it on a phone", "CSS (@media)"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Keep the state in one place",
        [
          "Instead of reading the number back from the page, keep it in a variable and write it to the screen again at every change. This way the number on screen and the real one never differ.",
        ],
      ],
      [
        "What if JavaScript is off?",
        [
          "Keep the main content and links in HTML. The page should be readable even if the script does not load; JavaScript should only add convenience.",
        ],
      ],
    ],
    terimler: [
      "The object used to add and remove the classes of an element.",
      "An aria- attribute that tells the screen reader the state of an element.",
      "First content that works, then extra convenience.",
    ],
    hatalar: [
      [
        "Writing the user's text with innerHTML.",
        "The tags in the text take effect; a malicious person can put code into the page.",
        "Use textContent.",
      ],
      [
        "Writing the look one by one in JavaScript.",
        "When a colour changes, you have to search inside the code.",
        "Add a class and write the look in CSS.",
      ],
    ],
    gercek: [
      "The “show filters” button on shop sites mostly turns a single class on and off.",
    ],
  },
  "web.w07-sayfayi-denetlemek": {
    baslik: "Checking the page",
    ozet: "Test with a keyboard, a narrow screen and large text; find the CSS mistake.",
    neden:
      "The page may look right to you. Finding the problems that appear in another browser, on a phone or with only a keyboard is cheaper before publishing.",
    kullanim: "The last check before publishing, looking into a bug report.",
    giris: [
      [
        "A five-minute check",
        ["Follow the same order on every page."],
        [
          ["Try", "What to look for?"],
          [
            "Use only Tab and Enter",
            "Can every button be reached, and can you see where you are?",
          ],
          ["Set the width to 375 pixels", "Does sideways scrolling appear?"],
          ["Enlarge the text to 200%", "Is text cut off or overlapping?"],
          [
            "Read the alt texts without the pictures",
            "Is the meaning complete?",
          ],
          ["Send the form empty", "Does the message say what to do?"],
        ],
      ],
      [
        "Finding the element that overflows",
        [
          "If sideways scrolling appears, an element is wider than the page. Below, the card wants 400 pixels. Switch the preview to phone width, then change width to max-width.",
        ],
      ],
      [
        "Why was it not applied?",
        [
          "If a rule does not work, ask in order: Does the selector find the element? Is the property spelled correctly? Is there a stronger rule? Below, the property name is misspelled; the browser skips the line silently. The Check list in the lab shows such lines.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The browser's developer tools",
        [
          "In a browser, F12 opens the Elements section. When you select an element, it shows the rules that apply, the overridden lines struck through and the box sizes. The box sizes and element tree in PraxByte are a simplified version of this.",
        ],
      ],
      [
        "Tab order",
        [
          "The keyboard order is the HTML order. Moving elements with CSS (order) changes the look but not the Tab order; when the two differ, the user is confused.",
        ],
      ],
    ],
    terimler: [
      "The part of the browser for examining a page.",
      "An element being wider than the page; it causes sideways scrolling.",
      "The order in which elements are reached with the Tab key.",
    ],
    hatalar: [
      [
        "Trying it only on your own screen.",
        "Problems on phones and with large text stay hidden.",
        "Try at least one narrow width and the keyboard.",
      ],
      [
        "Hiding the overflow with overflow: hidden.",
        "Content is cut off; the user cannot reach it.",
        "Find the element that overflows and correct its width.",
      ],
    ],
    gercek: [
      "Public sites in many countries must follow accessibility rules; the check starts with the keyboard.",
    ],
  },
  "web.w05-grid-alanlari": {
    baslik: "Named grid areas",
    ozet: "Write a sketch of the page in CSS and place elements by name.",
    neden:
      "Instead of counting column numbers, you write the sketch of the page into the CSS. Whoever reads the code sees the layout from the drawing.",
    kullanim:
      "On pages made of a header, a menu, content and a footer; on dashboards.",
    giris: [
      [
        "Write the sketch",
        [
          "Each pair of quotes in grid-template-areas is a row, and each word inside the quotes is a column. If the same name is written side by side, the area takes that many columns.",
          "With grid-area an element says which area it goes into. You choose the area name; it is not written in quotes.",
        ],
      ],
      [
        "A cell left empty",
        [
          "A dot (.) in the sketch means “leave this empty”. Here the button is in the right column and its left is empty.",
        ],
      ],
      [
        "Row height",
        [
          "grid-template-rows gives the heights of the rows from top to bottom. 1fr fills the height that is left; that is why the footer always stays at the bottom.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Two rules of the sketch",
        [
          "If one of the rules is broken, the browser ignores the whole sketch and the elements do not go to their places.",
        ],
        [
          ["Rule", "Broken example", "Why?"],
          [
            "Every row has the same number of columns.",
            '"ust ust" "icerik"',
            "The first row has two columns, the second has one.",
          ],
          [
            "An area is a rectangle.",
            '"a a" "a b"',
            "The a area is L-shaped; it is not a rectangle.",
          ],
        ],
      ],
      [
        "Visual order and reading order",
        [
          "The sketch changes only where elements appear on the screen. The Tab key and a screen reader follow the order in the HTML. So write the HTML in a meaningful order first, then draw the sketch.",
        ],
      ],
    ],
    terimler: [
      "The rectangular region formed by the cells that have the same name in the sketch.",
    ],
    hatalar: [
      [
        'Writing grid-area: "ust".',
        "A quoted value is invalid here; the element does not go to the area.",
        "Write grid-area: ust.",
      ],
      [
        "Using a name that is not in the sketch.",
        "The browser opens a new row and column at the end for that name; the element appears in an unexpected place.",
        "Check that the name is spelled the same in the sketch.",
      ],
    ],
    gercek: [
      "In admin panels, the menu, the top bar and the content are often placed with a single sketch.",
    ],
  },
  "web.w05-sozde-ogeler": {
    baslik: "Pseudo-elements and selecting by position",
    ozet: "::before, ::after and nth-child.",
    neden:
      "Adding empty tags to the HTML for decoration clutters the page. A pseudo-element adds the decoration with CSS alone.",
    kullanim: "In notification badges, heading strips, striped tables.",
    giris: [
      [
        "::before and ::after",
        [
          "::before is the first part inside the element and ::after is the last. They are not written in the HTML; CSS creates them. That is why they are called pseudo-elements.",
          "content is required. If you need only decoration, write an empty text. The strip above the heading here is a ::before.",
        ],
      ],
      [
        "Badge",
        [
          "If the container gets position: relative and the pseudo-element gets position: absolute, the decoration sits in the corner and takes no space: the height of the card did not change.",
        ],
      ],
      [
        "Selecting by position",
        [
          ":nth-child(even) selects the even positions and :nth-child(odd) the odd ones. It becomes easier to follow the rows in a long list.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Do not put information in content",
        [
          "Text in content cannot be selected or copied. Some screen readers read it, some do not. Write necessary information such as a price, a warning or “required” in the HTML; content is for decoration.",
        ],
      ],
      [
        "How does nth-child count?",
        [
          "n is replaced with 0, 1, 2… and the elements at the resulting positions are selected. Counting starts at 1 and includes all siblings.",
        ],
        [
          ["Written as", "Selected positions"],
          ["nth-child(3)", "Only 3"],
          ["nth-child(3n)", "3, 6, 9…"],
          ["nth-child(3n + 1)", "1, 4, 7…"],
          ["nth-child(-n + 3)", "The first three: 1, 2, 3"],
        ],
      ],
    ],
    terimler: [
      "A part of an element that is not written in the HTML but created or selected by CSS.",
    ],
    hatalar: [
      [
        "Not writing content.",
        "The pseudo-element is never created, so its other properties do not show either.",
        'Add content: "".',
      ],
      [
        "Using ::before on img or input.",
        "These elements have no inside; the pseudo-element does not appear.",
        "Put the element in a container and give the decoration to the container.",
      ],
    ],
    gercek: [
      "The red dot above the notification count is a pseudo-element on most sites.",
    ],
  },
  "web.w06-hesaplanan-olculer": {
    baslik: "Calculated sizes",
    ozet: "Write sizes that fit the screen with calc, min, max and clamp.",
    neden:
      "Instead of writing a separate media query for every width, you let the browser calculate the size.",
    kullanim:
      "In headings that grow with the screen, in content next to a fixed menu.",
    giris: [
      [
        "calc: mix units",
        [
          "calc uses percentages and pixels in the same calculation. Here the content takes the space left by a 200-pixel menu. A space is required on both sides of the plus and minus signs.",
        ],
      ],
      [
        "vw: a percentage of the screen",
        [
          "1vw is one percent of the page width. Used alone, 4vw drops to 15 pixels on a phone and cannot be read; on a wide screen it grows too much. A limit is needed.",
        ],
      ],
      [
        "clamp: minimum, preferred, maximum",
        [
          "clamp(24px, 4vw, 40px) takes three values: do not be smaller than 24, be 4vw if possible, do not go above 40. Change the width of the preview and watch the heading.",
        ],
      ],
    ],
    ayrinti: [
      [
        "min and max",
        [
          "min picks the smallest of the given values and max picks the largest. The name may feel backwards: min(100%, 600px) means “at most 600”, because a value above 600 is never picked.",
        ],
        [
          ["Written as", "Meaning", "Equivalent"],
          [
            "min(100%, 600px)",
            "At most 600 pixels",
            "width: 100% and max-width: 600px",
          ],
          [
            "max(20vw, 180px)",
            "At least 180 pixels",
            "width: 20vw and min-width: 180px",
          ],
        ],
      ],
      [
        "Use rem for font size",
        [
          "The user may have made text larger in the browser. clamp(1.5rem, 1rem + 2vw, 2.5rem) respects that choice; a size written only with vw does not.",
        ],
      ],
    ],
    terimler: [
      "The part of the page visible in the browser; vw and vh are percentages of it.",
    ],
    hatalar: [
      [
        "Writing calc(100%-200px).",
        "Without spaces around the minus sign the value is invalid.",
        "Write calc(100% - 200px).",
      ],
      [
        "Giving the font size only with vw.",
        "It cannot be read on a phone, and it ignores the user's wish to enlarge text.",
        "Set a lower limit with clamp.",
      ],
    ],
    gercek: [
      "Headings on news sites are often written with clamp; no separate rule is needed for the widths in between.",
    ],
  },
  "web.w06-resim-orani": {
    baslik: "Picture proportions",
    ozet: "Build cards of equal height with aspect-ratio and object-fit.",
    neden:
      "Pictures uploaded by users have different sizes. For cards to line up, you decide the proportions of the box.",
    kullanim: "In product lists, profile pictures, video covers.",
    giris: [
      [
        "aspect-ratio: fix the proportions",
        [
          "aspect-ratio: 3 / 2 means “2 units of height for every 3 units of width”. When the width changes, the height is calculated automatically.",
        ],
      ],
      [
        "object-fit: cover",
        [
          "If the picture does not match the proportions of the box, it looks squashed. object-fit: cover fills the box, keeps the proportions and cuts off the edge that overflows. Delete this line and see the difference.",
        ],
      ],
      [
        "Cards of equal height",
        [
          "When the two are used together, the cards line up no matter how many pixels the pictures have.",
        ],
      ],
    ],
    ayrinti: [
      [
        "cover or contain?",
        [
          "Choose cover for a photo that may be cropped, and contain for a picture that must be seen in full.",
        ],
        [
          ["Value", "Does the box fill?", "Is the picture cropped?", "Where?"],
          [
            "fill (default)",
            "Yes",
            "No, but it looks squashed",
            "Not recommended",
          ],
          [
            "cover",
            "Yes",
            "The overflowing edge is cut off",
            "Profile picture, cover",
          ],
          ["contain", "There may be empty space", "No", "Logo, product photo"],
        ],
      ],
      [
        "Reserve the space in advance",
        [
          "If a picture loads late, the text below it jumps down and the reader loses their place. If you write width and height in the HTML or aspect-ratio in the CSS, the browser reserves the space from the start.",
        ],
      ],
    ],
    terimler: ["The ratio of width to height; written like 16 / 9."],
    hatalar: [
      [
        "Giving both width and height and expecting aspect-ratio to work.",
        "If both sizes are known, the ratio is not used.",
        "Leave one of the sizes as auto.",
      ],
      [
        "Using cover for a logo.",
        "The edge of the logo is cut off.",
        "Use contain.",
      ],
    ],
    gercek: [
      "On video sites the cover box has a 16 / 9 ratio; its place is ready before the cover loads.",
    ],
  },
};
