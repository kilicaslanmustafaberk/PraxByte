/**
 * SQL eğitiminin pencere fonksiyonu, sayfalama ve veri değiştirme derslerinin İngilizce anlatımı (0.9.5). Koşullar
 * dersler-en.ts ile aynıdır: yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL7: Record<string, DersCevirisi> = {
  "tsql.t08-row-number-ve-rank": {
    baslik: "ROW_NUMBER, RANK and DENSE_RANK",
    ozet: "Number rows without collapsing them and find the first ones of each group.",
    neden:
      'For "the most expensive product of each category" TOP (1) is not enough; it looks at the whole table. A window function gives separate ranks in every group and does not merge rows.',
    kullanim:
      "Rankings, the first three records of each group and removing duplicate records.",
    giris: [
      [
        "A rank for every row",
        [
          "RANK gives numbers according to the order inside OVER. The number of rows does not change; it does not reduce a group to one row as GROUP BY does.",
        ],
      ],
      [
        "What happens with ties?",
        [
          "Pirinç and Çamaşır suyu have the same price. ROW_NUMBER still gives them different numbers. RANK gives both 1 and skips 2. DENSE_RANK gives both 1, and the next one is 2.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Start again in every group",
        [
          "PARTITION BY KategoriId starts the numbers at 1 in every category. NULL categories count as a single partition too.",
        ],
      ],
      [
        "Filtering by rank",
        [
          "WHERE is processed before window functions; you cannot write WHERE RANK() OVER (…) = 1. Calculate the rank in a CTE and filter outside it.",
        ],
      ],
      [
        "ROW_NUMBER and uncertainty",
        [
          "With equal values it is not defined which row comes first, and it may change from run to run. If you add the primary key to the ORDER BY inside OVER, the order is fixed.",
        ],
      ],
      [
        "The order in OVER does not sort the result",
        [
          "The ORDER BY inside OVER decides only the numbers. For the order of the result write a separate ORDER BY at the end of the query.",
        ],
      ],
      [
        "The last order of every customer",
        [
          "PARTITION BY makes the numbers start at 1 for every customer, and ORDER BY Tarih DESC gives the newest order the number 1. The outer query then takes only the rows with number 1.",
          "ROW_NUMBER cannot be used directly in WHERE, because window functions are calculated after WHERE. That is why the number is produced in a CTE. If there can be two orders on the same day, adding SiparisId to the order makes the result certain.",
        ],
        [
          ["MusteriId", "SiparisId", "Tarih"],
          ["1", "103", "2026-11-20"],
          ["2", "102", "2026-11-05"],
          ["3", "104", "2026-12-01"],
          ["5", "106", "2026-12-10"],
        ],
      ],
    ],
    terimler: [
      "A function that looks at related rows for every row without merging them.",
      "Makes the calculation start again in every group.",
      "Says which rows the function looks at and in which order.",
    ],
    hatalar: [
      [
        "Writing WHERE Sira = 1",
        "Sira is visible in SELECT.",
        "It cannot be used in the WHERE of the same SELECT. Put it in a CTE.",
      ],
      [
        "Using ROW_NUMBER when you want all ties",
        "The three functions are thought to be the same.",
        "Use RANK or DENSE_RANK to keep ties.",
      ],
      [
        "Leaving out PARTITION BY when looking for the first of every group",
        "ORDER BY is thought to be enough.",
        "The numbers then form a single series over the whole table and only one row gets 1. PARTITION BY KategoriId starts the count again in every category.",
      ],
    ],
    gercek: [
      "The last order of every customer is found with ROW_NUMBER in descending order of date.",
      "In the ranking of a competition, those with equal points share the same place with RANK.",
    ],
  },
  "tsql.t08-over-ile-ara-toplam": {
    baslik: "Running total with OVER",
    ozet: "Compute a total and a balance while keeping the detail rows.",
    neden:
      "On a bank statement the balance up to that moment is written next to every movement. To get a running total without losing rows, you add OVER to an aggregate function.",
    kullanim:
      "Balances, stock levels, the difference from the previous record and comparison with the average of a group.",
    giris: [
      [
        "Write the group total next to the row",
        [
          "OVER (PARTITION BY UrunId) adds the total of its own product to every row. The difference from GROUP BY is that the rows do not disappear.",
        ],
      ],
      [
        "Add an order and the total accumulates",
        [
          "When you add ORDER BY, the calculation runs from the start up to that row. Below you see the stock after every movement.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The default frame with equal values",
        [
          "If you write ORDER BY without a frame, RANGE UNBOUNDED PRECEDING is used: rows with the same sort value are added together. To move row by row, write ROWS UNBOUNDED PRECEDING or make the order unique.",
        ],
      ],
      [
        "Compare with the previous row",
        [
          "LAG gives the value of the previous row; for the first row it returns NULL. LEAD looks at the next row.",
        ],
      ],
      [
        "Together with GROUP BY",
        [
          "Window functions are calculated after WHERE, GROUP BY and HAVING. So they see only the rows that are left.",
        ],
      ],
      [
        "Writing information about the team next to the person",
        [
          "Next to every employee you want to see how many people are in the team and when someone last joined it. GROUP BY reduces the people to one row and the names are lost. With OVER the result is added to the person's own row.",
          "Other aggregates such as SUM and AVG are written in the same way. Without PARTITION BY both values would be calculated for the whole company and look the same in every row.",
        ],
        [
          ["AdSoyad", "DepartmanId", "EkipBoyu", "SonGiris"],
          ["Derya Polat", "1", "2", "2023-02-06"],
          ["Kerem Uçar", "1", "2", "2023-02-06"],
          ["Nur Aksoy", "2", "2", "2021-09-01"],
          ["Emre Güneş", "2", "2", "2021-09-01"],
          ["Lale Şen", "3", "1", "2020-11-23"],
        ],
      ],
    ],
    terimler: [
      "The sum of the values from the start up to that row.",
      "The range of rows inside the partition that takes part in the calculation.",
      "Gets the value of the previous row in the order.",
    ],
    hatalar: [
      [
        "Leaving out ORDER BY when you expect a running total",
        "The rows look sorted already.",
        "Without ORDER BY the total of the whole partition is written in every row.",
      ],
      [
        "Filtering the last month with WHERE and expecting a total since the start of the year",
        "OVER is thought to look at the whole table.",
        "WHERE runs first. Calculate the running total in a CTE and filter afterwards.",
      ],
      [
        "Expecting the running total to grow row by row for two rows of the same day",
        "Every row is thought to be added to the previous one.",
        "With only ORDER BY, equal values are summed together. Add ROWS UNBOUNDED PRECEDING and a second sort column that breaks the tie.",
      ],
    ],
    gercek: [
      "A warehouse shows the amount left after every movement with a running total.",
      "A sales report compares this month with the previous one using LAG.",
    ],
  },
  "tsql.t08-sayfalama-offset-ve-fetch": {
    baslik: "Paging with OFFSET and FETCH",
    ozet: "Ask for a long result page by page.",
    neden:
      "You cannot show a thousand products on one screen. OFFSET says how many rows to skip from the start and FETCH how many to take, so every page is requested separately.",
    kullanim:
      'Page numbers on web sites, long lists and the "show more" button.',
    giris: [
      [
        "Skip and take",
        [
          "It is written after ORDER BY. Below the second group of three is taken from the list sorted by price.",
        ],
      ],
      [
        "From the page number to OFFSET",
        [
          "Rows to skip = (page number - 1) × page size. With a page size of 3, the third page skips 6 rows.",
        ],
        [
          ["Page", "OFFSET", "FETCH NEXT"],
          ["1", "0", "3"],
          ["2", "3", "3"],
          ["3", "6", "3"],
        ],
      ],
    ],
    ayrinti: [
      [
        "ORDER BY is required",
        [
          "OFFSET and FETCH are part of ORDER BY. You can use OFFSET without FETCH; then all remaining rows come back. FETCH, however, cannot be written without OFFSET.",
        ],
      ],
      [
        "The order must be certain",
        [
          "If two products have the same price and you sort only by Fiyat, a product may appear on two pages or on none. Add the primary key at the end.",
        ],
      ],
      [
        "A large OFFSET is slow",
        [
          "SQL Server passes through the skipped rows one after the other too. For pages far away it is faster to go on from the last record seen: WHERE UrunId > @SonId ORDER BY UrunId.",
        ],
      ],
      [
        "In other databases",
        [
          "The same job is written differently. In this course we use the SQL Server form.",
        ],
        [
          ["Database", "Skip 3 rows, take 3 rows"],
          ["SQL Server", "OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY"],
          ["MySQL, SQLite", "LIMIT 3 OFFSET 3"],
        ],
      ],
      [
        "The last page may be shorter",
        [
          "Eight products are split into pages of three. For the third page (3 − 1) × 3 = 6 rows are skipped and two products remain. FETCH NEXT 3 asks for at most three rows; if there are fewer, there is no error.",
          'An app can use this as a sign: if fewer rows came back than requested, the "Next page" button is not needed. If exactly three rows came back, however, it is not clear whether there are more.',
        ],
        [
          ["Ad", "Fiyat"],
          ["Ayran", "12.50"],
          ["Maden suyu", "9.75"],
        ],
      ],
    ],
    terimler: [
      "Showing a result split into equal parts.",
      "The number of rows to skip from the start.",
      "The number of rows to take after skipping.",
    ],
    hatalar: [
      [
        "Writing the page number in OFFSET",
        "OFFSET 2 is taken for the second page.",
        "OFFSET counts rows. Calculate (page - 1) × size.",
      ],
      [
        "Using TOP and OFFSET together",
        "Both limit rows.",
        "They cannot be used in the same query; FETCH is enough.",
      ],
      [
        "Paging only by a column whose values can repeat",
        "Every page looks sorted in itself.",
        "The order of products with the same price can change in every query; one appears on two pages and another never. Add UrunId at the end of the sort order.",
      ],
    ],
    gercek: [
      "A shopping site requests 24 products for every page.",
      "A report screen stays fast by going on from the last record seen.",
    ],
  },
  "tsql.t09-insert": {
    baslik: "Adding with INSERT",
    ozet: "Add one or several rows; see what the rules reject.",
    neden:
      "When a new customer registers or goods arrive at the warehouse, a row is added to a table. INSERT says which value is written to which column.",
    kullanim: "Registration forms, creating orders and moving data in bulk.",
    giris: [
      [
        "Match columns and values",
        [
          "The order in the column list and the order in VALUES must be the same. UyeId is not written; in the sample database this column is IDENTITY, so the server gives the number.",
        ],
      ],
      [
        "More than one row",
        [
          "You separate the lists of values with commas. If one of the lists breaks a rule, the whole statement is rejected and no row is added.",
        ],
      ],
    ],
    ayrinti: [
      [
        "What happens to a column you leave out?",
        [
          "If the column has a default value (DEFAULT), that is written. If not, and the column allows NULL, NULL is written. If it does not allow NULL, the statement gives an error.",
        ],
      ],
      [
        "Always write the column list",
        [
          "INSERT INTO Uye VALUES (…) breaks or writes values into the wrong column when a new column is added to the table.",
        ],
      ],
      [
        "Inserting from a query",
        [
          "If you write SELECT instead of VALUES, you can add the rows of another table.",
        ],
      ],
      [
        "Finding out the number that was given",
        [
          "The last identity value given in the same session and the same scope is read with SCOPE_IDENTITY(). For more than one row OUTPUT is a better fit.",
        ],
      ],
      [
        "Adding a whole team to a project",
        [
          "Everyone in the sales department is assigned to project 3. Instead of writing the people one by one, you put a SELECT under the INSERT. As many rows are added to the table as SELECT returns.",
          "The 3 and the 0 in SELECT are constants; they are written to every row as they are. Only CalisanId comes from the table. It is a good habit to run the SELECT part on its own first and check that the right people come back.",
        ],
        [
          ["ProjeId", "CalisanId", "Saat"],
          ["3", "3", "0"],
          ["3", "4", "0"],
        ],
      ],
    ],
    terimler: [
      "The statement that writes a new record to a table.",
      "A column whose number is given by SQL Server.",
      "A rule that limits the values a table accepts.",
    ],
    hatalar: [
      [
        "Writing Turkish text without the N prefix",
        "Single quotes are thought to be enough.",
        "Letters that are not in the code page of the database may be damaged. For an nvarchar column put N in front of the text, as in N'…'.",
      ],
      [
        "Giving a value for an IDENTITY column by hand",
        "It is thought that every column must be written.",
        "Leave the column out of the list. Giving it by hand is possible only with SET IDENTITY_INSERT and is not used in normal work.",
      ],
      [
        "Writing INSERT INTO Urun VALUES (…) without the columns",
        "All columns were filled in order.",
        "When a column is added to the table, the statement breaks; if you mix up the order, a value may go to the wrong column. Always write the column names.",
      ],
    ],
    gercek: [
      "When a registration form is sent, a row is added to the table Uye.",
      "At the end of the month the list from a supplier is moved in with INSERT … SELECT.",
    ],
  },
  "tsql.t09-update": {
    baslik: "Changing with UPDATE",
    ozet: "Change the value of the rows you choose and compare before and after.",
    neden:
      "The price changed, the customer moved, the stock went down. Instead of deleting the existing row and adding it again, you update only the column that changed.",
    kullanim: "Updating prices, reducing stock, changing a state.",
    giris: [
      [
        "Which row, which value?",
        [
          "UPDATE chooses the table, SET the new value and WHERE the rows. Rows that do not match WHERE are not touched.",
        ],
      ],
      [
        "Calculate from the old value",
        [
          "On the right side of SET you can use the value the column had before the statement.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Try it with SELECT first",
        [
          "First run a SELECT with the same WHERE. If the rows that come back are the ones you want to change, write the UPDATE.",
        ],
      ],
      [
        "More than one column",
        [
          "Assignments are separated by commas. All columns on the right side are read with their values from before the statement; one assignment does not affect another.",
        ],
      ],
      [
        "Updating with the help of another table",
        [
          "In T-SQL you can add FROM and JOIN to UPDATE. If a row is joined with more than one partner, it is not defined which one is used; first make sure that the partners are unique.",
        ],
      ],
      [
        "Taking an order out of the stock",
        [
          "Order 104 contains 6 ayran. With Stok = Stok - 6 the new value is calculated from the old one; you do not have to read it first and write the result by hand.",
          "Adding the condition Stok >= 6 to WHERE makes sure that no row changes if there is not enough stock. The app looks at the number of rows affected: if it is 0, the order could not be met. This way the stock never becomes negative.",
        ],
        [
          ["UrunId", "Ad", "Stok"],
          ["1", "Ayran", "34"],
        ],
      ],
    ],
    terimler: [
      "The statement that changes columns of existing rows.",
      "The part that says what is written to which column.",
      "The number of rows that the statement changed.",
    ],
    hatalar: [
      [
        "Writing SET Fiyat = 50 AND Stok = 10",
        "It is confused with the AND in WHERE.",
        "Assignments are separated by commas: SET Fiyat = 50, Stok = 10.",
      ],
      [
        "Trying to increase a column that is NULL",
        "NULL is taken for zero.",
        "NULL + 5 is still NULL. If you need to, write ISNULL(Sutun, 0) + 5.",
      ],
      [
        "Thinking that the second assignment sees the new value when swapping two columns",
        "The assignments look like lines that run from left to right.",
        "All expressions in SET read the old state of the row. SET A = B, B = A really swaps the two values.",
      ],
    ],
    gercek: [
      "When a sale is completed, the stock of the product is reduced.",
      "At the end of the year all salaries of a department are raised by the same rate.",
    ],
  },
  "tsql.t09-delete": {
    baslik: "Deleting with DELETE",
    ozet: "Remove rows with a condition; see why linked records prevent it.",
    neden:
      "A movement entered by mistake or records that have expired are removed from the table. DELETE removes the whole row; it does not empty a single cell.",
    kullanim:
      "Correcting wrong records, cleaning up old records and cancelling memberships.",
    giris: [
      [
        "Remove the row",
        [
          "The rows that meet the WHERE condition are deleted. If you want to empty a cell, you use UPDATE … SET column = NULL and not DELETE.",
        ],
      ],
      [
        "It is not deleted if there are connected records",
        [
          "There are products that point to category 1. Deleting the category would leave the products without an owner, so SQL Server gives an error. First move or delete the connected rows.",
        ],
      ],
    ],
    ayrinti: [
      [
        "SELECT first",
        [
          "Write SELECT * instead of DELETE and run the same condition. Look at the rows that would be deleted, then delete them.",
        ],
      ],
      [
        "Deleting in a chain",
        [
          "If the foreign key was created with ON DELETE CASCADE, deleting the main row also deletes the connected rows. It is convenient but can take away records you did not expect; use it deliberately.",
        ],
      ],
      [
        "Marking instead of deleting",
        [
          "If you have to keep the history, you can write Aktif = 0 instead of deleting the row. Do not forget the condition WHERE Aktif = 1 in your queries.",
        ],
      ],
      [
        "Connected rows first",
        [
          "Order 103 was cancelled and its record will be deleted. The table SiparisDetay has rows connected to it, so deleting directly from Siparis gives a foreign key error. First the details are deleted, then the order itself.",
          "If an error occurs between the two statements, a half-finished record may remain. In a real system the two are put into a single transaction; you will see this in the section on transactions.",
        ],
        [["Kalan"], ["5"]],
      ],
    ],
    terimler: [
      "The statement that removes the rows meeting a condition from the table.",
      "The rule that a foreign key points to an existing row.",
      "Marking a row as inactive instead of deleting it.",
    ],
    hatalar: [
      [
        "Writing DELETE Fiyat FROM Urun WHERE …",
        "It is thought that a single column can be deleted.",
        "Use UPDATE to empty a cell.",
      ],
      [
        "Getting past a foreign key error by removing the constraint",
        "The error looks like an obstacle.",
        "The constraint protects you from records without an owner. Deal with the connected rows first.",
      ],
      [
        "Thinking that the number is used again after deleting the last row",
        "That number is no longer in the table.",
        "DELETE does not set the IDENTITY counter back; a new row gets the next number. Gaps in the numbers are normal.",
      ],
    ],
    gercek: [
      "When a membership is cancelled, the connected records are examined first, and usually the account is made inactive.",
      "Log records are deleted by date when their storage time is over.",
    ],
  },
};
