/**
 * SQL küme işlemleri ve CTE ile JavaScript düzenli ifade, tarih ve DOM derslerinin İngilizce anlatımı (0.9.5).
 * Koşullar dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_KARMA1: Record<string, DersCevirisi> = {
  "tsql.t07-kume-islemleri": {
    baslik: "UNION, INTERSECT and EXCEPT",
    ozet: "Put two results one below the other, or take what they share or how they differ.",
    neden:
      "The cities of the students and of the customers are in two separate tables. To make them one list, find what they share or take the difference, you compare the results one below the other.",
    kullanim:
      "Combining lists, the difference between two periods and records in common.",
    giris: [
      [
        "Put the results one below the other",
        [
          "UNION ALL gives all rows of both results. UNION writes equal rows only once.",
          "A join puts columns side by side; set operations put rows one below the other.",
        ],
      ],
      [
        "Common rows and differences",
        [
          "INTERSECT gives the common rows, EXCEPT only those of the first query. With EXCEPT the order of the queries matters.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The columns must match",
        [
          "Both queries must have the same number of columns, and the types of the columns in the same position must be convertible to each other. The column names of the result come from the first query.",
        ],
      ],
      [
        "Here NULL counts as equal",
        [
          "Inside WHERE, NULL = NULL is unknown. When UNION, INTERSECT and EXCEPT compare rows, however, they treat two NULLs as the same value.",
        ],
      ],
      [
        "ORDER BY comes last",
        [
          "Sorting is applied to the combined result and is written only after the last query.",
        ],
      ],
      [
        "Which one is faster?",
        [
          "UNION does extra work to find duplicates. If you know that there can be no duplicate rows, or if you want all of them, write UNION ALL.",
        ],
      ],
      [
        "Cities with a customer but without a supplier",
        [
          "EXCEPT removes from the first list what is found in the second. Both sides must have the same number of columns with compatible types. There are no repetitions in the result; Ankara occurs twice in the customer table but is written once.",
          "Set operations treat NULL values as equal to each other. Both tables have a record without a city, so NULL is removed from the result. If you had compared with =, this would not happen.",
        ],
        [["Sehir"], ["Ankara"], ["Bursa"]],
      ],
    ],
    terimler: [
      "Combines two results and reduces duplicate rows to one.",
      "Rows found in both results.",
      "Rows that are in the first result but not in the second.",
    ],
    hatalar: [
      [
        "Using UNION for a total",
        "It is thought to be the only way to combine two lists.",
        "Two sales with the same amount become one. If you want a total, use UNION ALL.",
      ],
      [
        "Writing the queries of EXCEPT the wrong way round",
        "The difference is thought to be the same in both directions.",
        "A EXCEPT B and B EXCEPT A are different. Put the list you are looking for first.",
      ],
      [
        "Thinking that columns are matched by name",
        "Both queries have the same names.",
        "UNION matches columns by position. If one has Ad, Sehir and the other Sehir, Ad, there is no error but the values get mixed up.",
      ],
    ],
    gercek: [
      "An old and a new customer list are reduced to a single list with UNION.",
      "Products found in the stock count but missing from the system are found with EXCEPT.",
    ],
  },
  "tsql.t07-with-ile-cte": {
    baslik: "CTE with WITH",
    ozet: "Name an intermediate result and build a long query step by step.",
    neden:
      "A query with three nested parentheses is hard to read a week later. WITH gives an intermediate result a name; you read the query from top to bottom, step by step.",
    kullanim:
      "Summing first and joining afterwards, reports with many steps and hierarchies.",
    giris: [
      [
        "Give the intermediate result a name",
        [
          "The CTE named Satis finds the total per product. The main query uses this result like a table. Because you sum first, the join does not multiply the rows.",
        ],
      ],
      [
        "How long does it live?",
        [
          "A CTE is valid only in the statement that follows it directly. It is not stored in the database. A second SELECT cannot find the same name.",
        ],
      ],
    ],
    ayrinti: [
      [
        "More than one CTE",
        [
          "WITH is written once and the definitions are separated by commas. A later CTE can use an earlier one.",
        ],
      ],
      [
        "Filtering a summary",
        [
          "An alias that you give in the CTE can be used in the WHERE part of the main query.",
        ],
      ],
      [
        "A CTE that calls itself",
        [
          "A recursive CTE follows structures with an unknown number of steps, such as a chain of managers. The first query gives the start, and the query after UNION ALL gives the next step. SQL Server stops after 100 steps by default.",
        ],
      ],
      [
        "Does a CTE make a query faster?",
        [
          "A CTE is mainly for readability. It does not store its result separately; if you use it twice, the query may run twice.",
        ],
      ],
      [
        "Splitting a long query into two steps",
        [
          'For "customers with more orders than the average", the number per customer is found first, and then the average of these numbers. The CTE gives the first step a name, and that name is used twice in the same statement.',
          "The count is an integer, so AVG gives an integer as well. Multiplying by 1.0 keeps the decimal average: five orders with a known customer are spread over four customers, and the average is 1.25.",
        ],
        [
          ["MusteriId", "Adet"],
          ["1", "2"],
        ],
      ],
    ],
    terimler: [
      "A named query that is valid for a single statement.",
      "The word that starts the definition of a CTE.",
      "A CTE that moves on by using its own result.",
    ],
    hatalar: [
      [
        "Using a CTE in two separate SELECTs",
        "The definition is thought to be valid for the whole script.",
        "It is valid in one statement. If you need it again, use a temporary table or a view.",
      ],
      [
        "Not ending the statement before WITH with ;",
        "The semicolon is optional in most places.",
        "If there is another statement before WITH, end it with ;, otherwise you get a syntax error.",
      ],
      [
        "Thinking that a CTE calculates its result once and stores it",
        "It has a name and so looks like a temporary table.",
        "A CTE is the name of a query. If it is used twice in the same query, it may be calculated twice. If the result has to be stored, a temporary table is used.",
      ],
    ],
    gercek: [
      "A monthly report is written with three CTEs for the monthly totals, the targets and the difference.",
      "A company chart is produced step by step with a recursive CTE.",
    ],
  },
  "javascript.j07-duzenli-ifadeler": {
    baslik: "Regular expressions",
    ozet: "Search and replace a text format with a one-line pattern.",
    neden:
      'Asking questions such as "does it have five digits?" or "does it contain a date?" with a loop over the characters takes a lot of code. A regular expression describes the form you are looking for in one line.',
    kullanim:
      "Checking forms, extracting data from text, find and replace in bulk.",
    giris: [
      [
        "A pattern is written between two slashes",
        [
          '/pattern/ is a regular expression. test says whether the pattern occurs in the text. \\d means a digit and + means "one or more".',
        ],
      ],
      [
        "Checking the whole text",
        [
          "test looks for the pattern anywhere in the text. ^ marks the start and $ the end; if you write both, the whole text has to match the pattern.",
        ],
      ],
      [
        "The parts used most",
        ["Read a pattern from left to right, part by part."],
        [
          ["Part", "Meaning"],
          ["\\d", "a digit"],
          ["\\s", "a whitespace character"],
          ["[abc]", "a, b or c"],
          ["[^abc]", "a character other than a, b and c"],
          ["{2,4}", "between 2 and 4 of the previous part"],
          ["+ , * , ?", "at least one, none or more, optional"],
          ["^ and $", "the start and the end of the text"],
          ["a|b", "a or b"],
        ],
      ],
    ],
    ayrinti: [
      [
        "Getting the part that matches",
        [
          "match gives the first match as an array, or null if there is none. The parts of the pattern that you put in parentheses are groups and follow in the array in order.",
        ],
      ],
      [
        "Finding all of them: g",
        [
          "The letters at the end of a pattern are called flags. g looks for all matches, i ignores the difference between capital and small letters.",
        ],
      ],
      [
        "Find and replace",
        [
          "replace accepts a pattern too. In the replacement text $1 stands for the first group.",
        ],
      ],
      [
        "Turkish letters",
        [
          "\\w knows only English letters, digits and the underscore. For the letters of all languages write \\p{L} with the u flag.",
        ],
      ],
      [
        "A dot is any character",
        [
          'In a pattern a dot means "any character". To look for a real dot, put a backslash in front of it.',
        ],
      ],
      [
        "When should you not use it?",
        [
          "If you are looking for a single word, includes is easier to read. Do not parse nested formats such as HTML and JSON with a regular expression; they have their own parsers. Keep the check of an e-mail address short too: the real check is a message sent to that address.",
        ],
      ],
      [
        "The difference from C++",
        [
          "C++ has std::regex, and the pattern is given as a string, so backslashes are written twice. In JavaScript the form /…/ is part of the language.",
        ],
      ],
    ],
    terimler: [
      "A pattern that describes a form to look for in text; regex for short.",
      "A part of the pattern in parentheses that is also stored separately.",
      "A letter at the end of the pattern that changes the rules of the search.",
    ],
    hatalar: [
      [
        "Checking a postal code with /\\d{5}/",
        "Every text that contains five digits is accepted.",
        "Put ^ at the start and $ at the end.",
      ],
      [
        "Writing metin.match(kalip)[0]",
        "If there is no match, match gives null and an error occurs.",
        "Write metin.match(kalip)?.[0] or check first.",
      ],
      [
        "Using \\w for Turkish names",
        "The letters that English does not have are not recognised.",
        "Use \\p{L} and the u flag.",
      ],
    ],
    gercek: [
      'The regular expression option in the "Find" box of a code editor uses the same syntax.',
      "Picking the error lines out of a log file is often a single pattern.",
    ],
  },
  "javascript.j07-tarih-ve-saat": {
    baslik: "Date and time",
    ozet: "Create dates, take differences and avoid the time zone trap.",
    neden:
      'The number of January is 0, and the text "2026-12-24" may show the day before, depending on the time zone. Date errors often appear only on a few days of the year and are hard to find.',
    kullanim: "Due dates, time left, sorting, server logs.",
    giris: [
      [
        "Date stores a moment",
        [
          "A Date object holds the number of milliseconds since 1 January 1970 (UTC). UTC is the common clock of the world. getTime gives this number.",
        ],
      ],
      [
        "Months start at 0",
        [
          "The number of the month is between 0 and 11; days start at 1. getUTCDay gives the day of the week, and 0 is Sunday.",
        ],
      ],
      [
        "The difference between two dates",
        [
          "Subtracting dates gives the difference in milliseconds. To turn it into days, divide it by the number of milliseconds in a day.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Adding days",
        [
          "Do not work out the last day of the month yourself. setUTCDate moves a day that is too large to the next month on its own. This method changes the object in place; work on a copy.",
        ],
      ],
      [
        "UTC or local time?",
        [
          "getHours and getDate use the time zone of the computer, getUTCHours and getUTCDate the common clock. Turkish time is three hours ahead of it: 22:30 UTC is 01:30 on the next day in Turkey.",
        ],
      ],
      [
        "Storing and showing",
        [
          "Write to files and servers with toISOString: it has a single format and sorts correctly as text. On the screen of a browser use toLocaleDateString('tr-TR'); it takes care of the names of the months and the order by itself.",
        ],
      ],
      [
        "Invalid dates",
        [
          "Text that cannot be read does not give an error but produces an invalid Date. getTime gives NaN; check this before you use it.",
        ],
      ],
      [
        "Only a date, only text",
        [
          "new Date('2026-12-24') counts as midnight in UTC, new Date('2026-12-24T00:00') as local midnight. For information without a time, such as a birthday, storing the text 'YYYY-MM-DD' is often safer.",
        ],
      ],
      [
        "The difference from C++",
        [
          "Since C++20, std::chrono offers types for calendars and time zones; if days and seconds are mixed up, the compiler notices. In JavaScript everything is milliseconds, and you keep track of the unit yourself.",
        ],
      ],
    ],
    terimler: [
      "The common starting point of the time zones.",
      "A number that describes a moment by the time since the start of 1970.",
      "The common rule that writes a date in the form 2026-12-24T09:30:00Z.",
    ],
    hatalar: [
      [
        "Writing new Date(2026, 12, 24)",
        "Months start at 0; 12 is January of the next year.",
        "Write 11 for December.",
      ],
      [
        "Reading the day of the month with getDay",
        "getDay gives the day of the week.",
        "Use getDate for the day of the month.",
      ],
      [
        "Comparing two dates with ===",
        "Two separate objects are never equal.",
        "Write a.getTime() === b.getTime().",
      ],
    ],
    gercek: [
      "Server logs are kept in UTC and turned into the user's time on the screen.",
      "Naming files like 2026-12-24-yedek puts them in order by itself.",
    ],
  },
  "javascript.j08-dom": {
    baslik: "DOM",
    ozet: "Select, change and add elements on the page.",
    neden:
      "When the browser reads HTML, it turns the page into a tree of objects. When JavaScript changes this tree, the page on the screen changes too.",
    kullanim:
      "The number on the basket icon, a new message, a section that opens and closes: everything that changes on a page.",
    giris: [
      [
        "Selecting an element",
        [
          "querySelector gives the first element that matches a CSS selector: '#kimlik', '.sinif', 'li'. querySelectorAll gives all of them. If nothing is found, querySelector returns null.",
        ],
      ],
      [
        "Changing it",
        [
          "textContent changes the text of the element, classList its classes and style its inline look. For the look, adding a class is usually tidier than writing style.",
        ],
      ],
      [
        "Adding a new element",
        [
          "createElement creates the element but does not put it on the page. It becomes visible when append adds it to the end of a container.",
        ],
      ],
    ],
    ayrinti: [
      [
        "textContent or innerHTML?",
        [
          "innerHTML interprets the given text as HTML. If you insert text typed by a user with innerHTML, the tags in it take effect and harmful code can get into the page. Always use textContent for text from users.",
        ],
      ],
      [
        "Moving in the tree and deleting",
        [
          "parentElement gives the element above, children those below. closest looks upwards for the first element that matches the selector. remove takes the element off the page.",
        ],
      ],
      [
        "Keeping your own data on an element",
        [
          "Attributes that start with data- are read through dataset. The value is always text.",
        ],
      ],
      [
        "The page of this lab",
        [
          "The page here is a small model of a real browser: selecting and creating elements, events and forms work. There are no CSS files, images, canvas or page measurements. The same code works in a real browser as well.",
        ],
      ],
    ],
    terimler: [
      "The page as a tree of objects.",
      "The object that stands for an HTML tag.",
      "The CSS notation that describes an element.",
    ],
    hatalar: [
      [
        "Writing querySelector('baslik')",
        "This looks for a tag named <baslik> and gives null; the next line fails.",
        "Write '#baslik' for an id and '.baslik' for a class.",
      ],
      [
        "Forgetting to add the element you created",
        "createElement builds the element only in memory.",
        "Write kapsayici.append(oge).",
      ],
      [
        "Inserting text from a user with innerHTML",
        "The tags in the text take effect, which opens a security hole.",
        "Use textContent.",
      ],
    ],
    gercek: [
      "A messaging page creates a new message with createElement and adds it to the end of the list.",
      "A dark mode button only adds a class to the body; the CSS changes the colours.",
    ],
  },
};
