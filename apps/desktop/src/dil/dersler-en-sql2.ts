/**
 * SQL eğitiminin tablo ve NULL derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL2: Record<string, DersCevirisi> = {
  "tsql.t00-tablo-satir-sutun": {
    baslik: "The relational model: table, row and column",
    ozet: "A row is a record, a column is a property. Learn to read a table cell by cell.",
    neden:
      "While you write a query you will always think “which table, which column, which rows?”. These three words are the basis of every lesson.",
    kullanim:
      "When you read a product list, decide which information a form should ask for, or get to know a database that someone else prepared.",
    giris: [
      [
        "A row is a record, a column is a property",
        [
          "In the student table every row is one student. Ad (first name), Soyad (last name) and Sinif (year) are properties that every student has; these are the columns. Where a row and a column meet there is a single value.",
          "The headings at the top are not a record; they are the names of the columns. There are 7 students in this table.",
        ],
      ],
      [
        "Every table is about one subject",
        [
          "Students are in the Ogrenci table and departments are in the Bolum table. The Ogrenci table does not hold the long name of the department, only its number (BolumId). If the name of a department changes, it is enough to correct one row.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Rows have no order",
        [
          "You see the rows one below the other on the screen, but there is no permanent place called “the third row”. SQL Server promises to return results in a certain order only if you ask for it. We look for a row not by its position but by a value that identifies it, such as OgrenciNo.",
        ],
      ],
      [
        "Naming",
        [
          "In these lessons table and column names such as Urun and OgrenciNo are written without spaces and without Turkish letters. SQL Server accepts names with Turkish letters too; but if you want a name with a space, you need square brackets every time you write it: [Son Kullanma]. Names that need no brackets are more comfortable.",
        ],
      ],
    ],
    terimler: [
      "An arrangement of rows and columns that keeps records of the same kind.",
      "A single record: one product, one student.",
      "A property that every record has: price, name, date.",
      "A database that keeps data in tables and connects the tables to each other with shared values.",
    ],
    hatalar: [
      [
        "Adding a new column for every student",
        "On paper lists it feels natural to write side by side.",
        "A new record is always a new row. Columns are the properties that all records share.",
      ],
      [
        "Writing several values in one cell (“Ankara, Mersin”)",
        "At first it looks like a short cut.",
        "Keep one value in one cell. If you need several cities, use separate rows or a separate table.",
      ],
      [
        "Trusting that rows stay in a certain order in the table",
        "They always appear on the screen in the same order.",
        "A table is a set without an order. Ask for a certain row by a value in it, not by its position; write ORDER BY to see the rows sorted.",
      ],
    ],
    gercek: [
      "Every box on an application form usually becomes a column, and every form that is sent becomes a row.",
      "In parcel tracking every parcel is a row; the status, city and date are columns.",
    ],
  },
  "tsql.t00-null": {
    baslik: "NULL: the unknown value",
    ozet: "See that an empty cell is not zero or an empty text.",
    neden:
      "An empty cell does not mean “zero” or “none”. Someone who does not know this may think that a student whose mark has not been entered got zero.",
    kullanim:
      "For a mark that has not been entered, an unknown address, or the delivery date of an order that has not been delivered yet.",
    giris: [
      [
        "NULL is not a value; it is a sign that something is missing",
        [
          "In the row of the student Mehmet Demir, Ortalama (average) is NULL. This does not mean that the average is 0.00; no mark has been entered yet. In another student's row Sehir (city) is unknown.",
          "0 is a number and N'' is an empty but known text. NULL says “there is no value here”. The three are different from each other.",
        ],
      ],
      [
        "What happens in a comparison?",
        [
          "The answer to “is an unknown number greater than 3?” is neither yes nor no: it is unknown. SQL calls this third result UNKNOWN. The condition that chooses rows in a query is written with the word WHERE (the subject of T02). WHERE takes only the rows whose answer is “true”, so a row with NULL is left out.",
          "Even two NULLs do not count as equal: if the averages of two students are both unknown, we cannot say “their averages are the same”.",
        ],
        [
          ["Comparison", "Result"],
          ["3.40 > 3", "true"],
          ["2.10 > 3", "false"],
          ["NULL > 3", "unknown"],
          ["NULL = NULL", "unknown"],
        ],
      ],
    ],
    ayrinti: [
      [
        "When NULL enters a calculation",
        [
          "Adding, subtracting or multiplying with NULL also gives NULL. If the price of a product is unknown, its price with tax is unknown too.",
        ],
        [
          ["Operation", "Result"],
          ["100 + 20", "120"],
          ["NULL + 20", "NULL"],
          ["NULL * 0", "NULL"],
        ],
      ],
      [
        "Should the column allow NULL?",
        [
          "When you design a table, ask for every column “is this information always known when the record is made?”. The name of a product is always known: NOT NULL. An expiry date makes no sense for a cloth bag: it can be NULL.",
          "Allowing NULL without need makes queries harder, and writing 0 or “none” for unknown information produces wrong information.",
        ],
      ],
    ],
    terimler: [
      "A sign that shows that a value is missing or unknown.",
      "The rule that a column cannot be left empty.",
      "The result of a comparison with NULL; it is neither true nor false.",
    ],
    hatalar: [
      [
        "Writing 0 instead of NULL",
        "Leaving a cell empty looks like a mistake.",
        "If the value is unknown, leave it NULL. If you write 0, it enters the average as zero.",
      ],
      [
        "Writing Sehir = NULL",
        "Equality feels natural.",
        "Equality with NULL never gives “true”. IS NULL is used; it has its own lesson.",
      ],
      [
        "Treating empty text and NULL as the same",
        "Both may look like an empty cell on the screen.",
        "Empty text is a known value: “no characters”. NULL is an unknown value. SQL Server stores them differently; decide from the start which one you will use.",
      ],
    ],
    gercek: [
      "The delivery date of a parcel stays NULL until it is delivered. The list of “not delivered” parcels is prepared by looking at this column.",
      "If “did not answer” and “gave 0” count as the same in a survey, the average comes out wrong.",
    ],
  },
  "tsql.t02-is-null": {
    baslik: "IS NULL and IS NOT NULL",
    ozet: "Find missing information and get back the rows lost in filtering.",
    neden:
      "Requests such as “students whose mark has not been entered” or “books that have not been lent” are searches for NULL. Equality cannot find them; they have their own form.",
    kullanim:
      "In reports of missing information, in lists of unfinished work and when finding rows without a linked record.",
    giris: [
      [
        "The right way to look for NULL",
        [
          "= NULL gives unknown for every row and finds nothing. IS NULL asks “is there no value here?”; its answer is always true or false.",
        ],
      ],
      [
        "Selecting the ones that have a value",
        [
          "For the opposite you write IS NOT NULL. Below there are only the books that have been lent.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Adding the NULL rows to the list",
        [
          "If you ask for “products that are not in category 1” and you also want to list a product whose category is unknown, you must say so separately. If you write only KategoriId <> 1, the cloth bag disappears.",
        ],
      ],
      [
        "An old setting: ANSI_NULLS",
        [
          "In some old code you may see that = NULL works. This depends on switching off the ANSI_NULLS setting. Microsoft does not recommend switching it off. Always use IS NULL in new code.",
        ],
      ],
      [
        "Finding missing records",
        [
          "You want to know which books of a library are still out. A loan record without a return date shows that the book has not come back. Here NULL is not a mistake; it is the information itself.",
          "If you wrote IadeTarihi = NULL, the result would be empty and you would think that all the books had been returned. SQL Server gives no error for this form, so it is hard to notice. The ORDER BY at the end sorts the records by the date they were taken.",
        ],
        [
          ["OduncId", "KitapId", "AlisTarihi"],
          ["4", "1", "2026-12-05"],
          ["5", "3", "2026-12-08"],
          ["6", "5", "2026-12-12"],
        ],
      ],
    ],
    terimler: [
      "Gives true if the value is NULL and false if it is not; it never gives unknown.",
      "Gives true if there is a value.",
    ],
    hatalar: [
      [
        "Writing WHERE Ortalama = NULL",
        "Equality works with other values.",
        "There is no error; the result is silently empty. Write IS NULL.",
      ],
      [
        "Writing WHERE Sehir = N'NULL'",
        "You see the word NULL on the screen.",
        "This looks for a text with four letters. NULL is not a text.",
      ],
      [
        "Thinking that a <> condition also returns the rows with NULL",
        "You may think that something empty is different anyway.",
        "If you need them, add OR … IS NULL.",
      ],
    ],
    gercek: [
      "A parcel company lists the parcels whose delivery date is NULL as “on the way”.",
      "Before a bulk e-mail is sent, members without an address are left out with the condition Eposta IS NOT NULL.",
    ],
  },
};
