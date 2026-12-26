/**
 * HTML ve CSS eğitiminin ilk derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_WEB: Record<string, DersCevirisi> = {
  "web.w00-html-nedir": {
    baslik: "What is HTML?",
    ozet: "Tags, elements and attributes; what HTML, CSS and JavaScript each do.",
    neden:
      "There is HTML under every page you see in a browser. HTML says what the content is: this is a heading, this is a paragraph, this is a button.",
    kullanim:
      "News sites, online shops, e-mail messages and the screen of this application itself.",
    giris: [
      [
        "Tags and elements",
        [
          "In HTML the content is wrapped in tags. <p> is the start tag and </p> is the end tag. The two tags and the content between them together make an element.",
          "The browser does not show the tags; it looks at them to decide how to show the content.",
        ],
      ],
      [
        "The jobs of the three languages",
        [
          "HTML writes the content and its structure. CSS decides the appearance: colour, spacing, layout. JavaScript adds the behaviour: it says what happens when a button is pressed.",
          "Look at the three tabs of the same page. If you change the colour in the CSS tab the content stays the same; only the appearance changes.",
        ],
      ],
      [
        "Attributes",
        [
          'An attribute gives extra information about an element and is written inside the start tag: name="value". Below, the type attribute sets the kind of the field, and placeholder sets the example shown while it is empty.',
        ],
      ],
    ],
    ayrinti: [
      [
        "Is HTML a programming language?",
        [
          "HTML is a markup language: it has no conditions or loops, it marks the meaning of the content. Calculating and deciding are the job of JavaScript.",
        ],
      ],
      [
        "Elements without an end tag",
        [
          "Nothing is put inside some elements, so they have no end tag either. These are called void elements.",
        ],
        [
          ["Element", "Its job"],
          ["<br>", "Line break"],
          ["<hr>", "Break between topics"],
          ["<img>", "Image"],
          ["<input>", "Input field"],
        ],
      ],
    ],
    terimler: [
      "The markup language that writes the content and structure of a web page.",
      "The mark written between < and >; it shows the start or the end of an element.",
      "The start tag, the content and the end tag together.",
      "A name and value pair that gives extra information about an element.",
      "The program that reads HTML, CSS and JavaScript and shows the page.",
    ],
    hatalar: [
      [
        "Forgetting the end tag.",
        "The browser guesses where the element ends; the content after it may count as part of it too.",
        "Write the end tag as soon as you open the element, then fill in the inside.",
      ],
      [
        "Forgetting the slash in the end tag: <p>Merhaba<p>.",
        "The second <p> starts a new paragraph; the page gets an extra empty paragraph.",
        "The end tag is written </p>.",
      ],
    ],
    gercek: [
      "On a news site the writer only marks the content; when the look of the site is renewed, the HTML of thousands of articles stays the same.",
    ],
  },
  "web.w00-ilk-sayfa": {
    baslik: "Your first page",
    ozet: "The page skeleton, head and body, and nested elements.",
    neden:
      "The browser learns the language of the page, the name of the tab and which letters it uses from the skeleton. If the skeleton is missing the page still opens, but letters outside English may look broken.",
    kullanim: "In the first lines of every HTML file you write.",
    giris: [
      [
        "The skeleton",
        [
          '<!doctype html> tells the browser that current HTML is used. The html element wraps the whole page; lang="tr" says that the language of the page is Turkish.',
          "The head section carries information about the page and is not shown on it. Everything you see is inside body.",
        ],
      ],
      [
        "What goes into head?",
        [
          "The lines here are not content; they are information for the browser and for search engines.",
        ],
        [
          ["Line", "Its job"],
          [
            '<meta charset="utf-8">',
            "Gives the encoding of the letters; accented letters look right.",
          ],
          [
            "<title>…</title>",
            "The name shown in the browser tab and in search results.",
          ],
          [
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            "Makes the page open at the width of the phone.",
          ],
          ['<link rel="stylesheet" href="stil.css">', "Links the CSS file."],
        ],
      ],
      [
        "Nested elements",
        [
          "Elements sit inside each other like boxes in boxes. The inner element closes before the outer one. Indentation does not matter to the browser; it matters to the person who reads the code.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Spaces are merged",
        [
          "Repeated spaces and line breaks in the source become a single space on the page. If you want a new line, open a new paragraph; use br in cases such as a poem or an address.",
        ],
      ],
      [
        "Opening the file on your computer",
        [
          "If you save the text as sayfa.html and double-click the file, your browser opens it. No internet connection is needed. The Web lab in PraxByte does the same job without creating a file.",
        ],
      ],
    ],
    terimler: [
      "The first line, which asks for the page to be read with the current HTML rules.",
      "The section for information about the page that is not shown on the screen.",
      "The section for all the content shown on the page.",
      "The rule that decides which numbers the letters are stored as in the computer; the web uses UTF-8.",
    ],
    hatalar: [
      [
        "Writing the heading only in title.",
        "title is shown in the tab, not inside the page.",
        "Write the heading that should appear on the page with h1 inside body.",
      ],
      [
        "Leaving out the charset line.",
        "The browser guesses the encoding; accented letters may look broken.",
        'Write <meta charset="utf-8"> as the first line of head.',
      ],
      [
        "Closing elements crosswise: <strong><em>…</strong></em>.",
        "The inner element cannot close after the outer one; the browser repairs the structure in its own way.",
        "Close the tag you opened last first.",
      ],
    ],
    gercek: [
      'A screen reader reads a page with lang="tr" in a Turkish voice. If the language is not written, it may read Turkish text with English pronunciation.',
    ],
  },
  "web.w00-basliklar-ve-metin": {
    baslik: "Headings and text",
    ozet: "Heading levels, emphasis and special characters.",
    neden:
      "People do not read a page from beginning to end; they look at the headings to find what they want. People who use a screen reader also jump from heading to heading.",
    kullanim: "Blog posts, help pages, lecture notes.",
    giris: [
      [
        "Six heading levels",
        [
          "h1 is the top level and h6 is the lowest. The level describes the place of the section, not the size of the text: h2 is a section under h1; h3 is a subsection of that h2.",
        ],
      ],
      [
        "Emphasis and importance",
        [
          "strong says that the text is important or urgent. em marks a word that is stressed when you read it. They look bold and italic, but their purpose is meaning; if you only want a bold look, use CSS.",
        ],
      ],
      [
        "Code, quotations and abbreviations",
        [
          "There are other elements that say what kind of text it is: code is for computer code, blockquote for a long quotation, abbr for an abbreviation and time for a date or a time.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Do not use a heading to get large text",
        [
          "If you write h2 to make a sentence larger, a meaningless section is added to the outline of the page. The size of the text is set with font-size in CSS.",
        ],
      ],
      [
        "Special characters",
        [
          "The characters < and & have a special meaning in HTML. To show them as text you write their replacements: &lt; is less than, &gt; is greater than and &amp; is the ampersand.",
        ],
      ],
    ],
    terimler: [
      "The elements h1–h6, which give the name and the level of a section.",
      "A block of text that carries one idea; it is written with p.",
      "A word that is stressed when you read it; it is written with em.",
      "The way a special character is written, starting with &, for example &lt;.",
    ],
    hatalar: [
      [
        "Jumping from h1 to h4.",
        "The reader thinks that some sections in between were missed.",
        "Use the levels in order; set the appearance with CSS.",
      ],
      [
        "Splitting the whole text with br.",
        "The browser sees a single paragraph; you cannot set the space between paragraphs and a screen reader cannot separate the parts.",
        "Put each idea in its own p element.",
      ],
    ],
    gercek: [
      "The “On this page” lists of long help pages are produced automatically from the h2 and h3 headings.",
    ],
  },
  "web.w00-baglantilar-ve-resimler": {
    baslik: "Links and images",
    ozet: "Link pages together and write alternative text for images.",
    neden:
      "Links are what connect pages to each other. Images make an explanation shorter; but not everyone can see an image, so every image needs a replacement in words.",
    kullanim: "Menus, product pages, news photos, tables of contents.",
    giris: [
      [
        "Links",
        [
          "The a element makes a link; href gives the address to go to. The link text should say on its own where it goes: not “click here” but “opening hours”.",
          "The preview does not connect to the internet; when you press a link, it writes where the link would go.",
        ],
      ],
      [
        "Going to a section of the same page",
        [
          "An address that starts with # goes to the element with the same id value. Tables of contents on long pages are made this way.",
        ],
      ],
      [
        "Images and alternative text",
        [
          "img takes the address of the image from src. alt is the text that appears when the image does not load and that a screen reader reads. Describe the job of the image on the page: not “Image 1” but “A sailing boat leaving the harbour”.",
          'If the image is only decoration, alt is left empty (alt=""); then the screen reader skips it.',
        ],
      ],
    ],
    ayrinti: [
      [
        "An image and its caption",
        [
          "figure keeps an image together with its caption (figcaption). The caption is extra information that everyone sees; it does not replace the alternative text.",
        ],
      ],
      [
        "Kinds of addresses",
        [
          "A short address is enough for a file on the same site. The full address is written to go to another site.",
        ],
        [
          ["Written as", "Where does it go?"],
          ["iletisim.html", "A page in the same folder"],
          ["resimler/deniz.svg", "A file in the resimler folder"],
          ["../index.html", "A page one folder up"],
          ["#ulasim", 'The element with id="ulasim" on the same page'],
          ["https://ornek.com/", "Another site"],
        ],
      ],
      [
        "Why do we write width and height?",
        [
          "The browser learns from width and height how much space to keep before it downloads the image. If they are missing, the text below moves down when the image arrives.",
        ],
      ],
      [
        "Adding video and sound",
        [
          "The video and audio elements play a file inside the page. Without controls no play button is shown. Sound that starts on its own surprises the reader; it is best not to use autoplay.",
          "For people who cannot hear or who watch without sound, subtitles are added with the track element. The PraxByte web lab has no sound or video files; try this example in a browser with a file from your own folder.",
        ],
        [
          ["Written as", "What does it do?"],
          ['<video src="tanitim.mp4" controls>', "Video with a play button"],
          ['<audio src="roportaj.mp3" controls>', "Sound with a play button"],
          [
            '<track src="altyazi.vtt" srclang="tr">',
            "Turkish subtitles for the video",
          ],
          ['poster="kapak.jpg"', "Picture shown before the video starts"],
        ],
      ],
    ],
    terimler: [
      "An element that goes to another page or section; it is written with a.",
      "The replacement of an image in words; it is written in the alt attribute.",
      "A short address written relative to the current page.",
      "A link that starts with # and goes to an element on the same page.",
    ],
    hatalar: [
      [
        "Writing “image” or the file name in the alternative text.",
        "The person listening cannot learn what is in the image.",
        "Write a short sentence as if you were describing it on the phone to someone who cannot see it.",
      ],
      [
        "Writing “click here” as the link text.",
        "A screen reader reads the links as a list; ten “click here” links cannot be told apart.",
        "Make the words that name the destination the link.",
      ],
      [
        'Forgetting the # in the href value: href="ulasim".',
        "The browser looks for a page called ulasim instead of the section.",
        "Write #ulasim for a section on the same page.",
      ],
    ],
    gercek: [
      "Search engines also learn what an image shows from its alternative text; well-written alternative text on product images makes the product easier to find.",
    ],
  },
};
