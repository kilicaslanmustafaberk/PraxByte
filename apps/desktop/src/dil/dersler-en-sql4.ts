/**
 * T-SQL eğitiminin fonksiyon derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır: yalnız
 * dil denemesinde yüklenir, bir insan henüz gözden geçirmedi. Tablodaki veri değerleri sorgudaki gibi kalır.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL4: Record<string, DersCevirisi> = {
  "tsql.t04-metin-fonksiyonlari": {
    baslik: "Text functions",
    ozet: "Find the length of a text, take a part of it, join texts.",
    neden:
      "Data is not always in the form you want: a name is needed in capitals, only the letters of a course code are needed, two columns are joined into one text. String functions shape the result without changing the table.",
    kullanim:
      "Preparing labels and documents, searching, splitting codes and cleaning data.",
    giris: [
      [
        "Produces a value for every row",
        [
          "LEN gives the length of the text. UPPER converts to capitals and LOWER to small letters. LEFT takes as many characters as you want from the start, RIGHT from the end.",
          "The function affects only the result; the value in the table stays the same.",
        ],
      ],
      [
        "Join texts",
        [
          "CONCAT joins the pieces end to end. You write the space between them as a piece too: N' '.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Find a piece and replace it",
        [
          "SUBSTRING(text, start, count) takes a piece from the middle; the position of the first character is 1. CHARINDEX gives the position where the text you look for starts, and returns 0 if it is not found. REPLACE changes every occurrence.",
        ],
      ],
      [
        "With NULL, + and CONCAT differ",
        [
          "When joining with +, if one of the pieces is NULL the whole result is NULL. CONCAT treats a NULL piece as empty text.",
        ],
      ],
      [
        "LEN does not count trailing spaces",
        [
          "The result of LEN(N'ab  ') is 2. Leading spaces are counted. TRIM removes the spaces at the start and the end.",
          "Turkish has two letters i, one with a dot and one without, and each has its own capital. The collation decides which one UPPER gives; the results in the lesson are for Turkish_CI_AS.",
        ],
      ],
      [
        "In other databases",
        [
          "The names may change for the same job. Only the SQL Server form is used here.",
        ],
        [
          ["Task", "SQL Server", "MySQL", "SQLite"],
          ["Length", "LEN", "CHAR_LENGTH", "length"],
          ["Finding a position", "CHARINDEX", "LOCATE", "instr"],
        ],
      ],
      [
        "Taking the user name out of an e-mail",
        [
          "CHARINDEX finds the position of the @ sign. In burak@ornek.test this position is 6. When LEFT takes 6 − 1 = 5 characters, burak is left; if you did not subtract 1, the @ sign would come too.",
          "Members whose e-mail is NULL are left out with WHERE. If the text has no @ at all, CHARINDEX returns 0 and LEFT receives −1; SQL Server treats this as an error. If you do not trust your data, add CHARINDEX(N'@', Eposta) > 0 to the condition.",
        ],
        [
          ["UyeId", "Kullanici"],
          ["1", "burak"],
          ["3", "ilker"],
        ],
      ],
    ],
    terimler: [
      "A ready-made operation that produces a new value from the value you give.",
      "The value given to the function in parentheses.",
      "Joining texts end to end.",
    ],
    hatalar: [
      [
        "Writing Ad + Soyad and expecting a space between them",
        "+ joins only the pieces you give.",
        "Write the space as a separate piece: Ad + N' ' + Soyad.",
      ],
      [
        "Counting the first character as 0 in SUBSTRING",
        "In languages such as C++ counting starts at 0.",
        "In T-SQL the position of the first character is 1.",
      ],
      [
        "Thinking that LEN also counts the spaces at the end of the text",
        "LEN means length; it is expected to count all characters.",
        "In SQL Server LEN does not count trailing spaces. If you are looking for extra spaces, add a character to the end of the text and subtract 1 from the length.",
      ],
    ],
    gercek: [
      "On a shipping label the name and surname are printed on one line, the surname in capitals.",
      "The department is found from the first three letters of a course code.",
    ],
  },
  "tsql.t04-sayi-fonksiyonlari": {
    baslik: "Number functions",
    ozet: "Round, divide, find the remainder; avoid the integer division trap.",
    neden:
      "The number of boxes cannot be 3.2, a price must be written with two decimals, and 7 students will be split over desks for 2. For these tasks you need to know the rules of rounding and division.",
    kullanim:
      "Price calculation, packing, showing averages and separating odd from even.",
    giris: [
      [
        "Round, go up or go down",
        [
          "ROUND(number, digits) rounds to the nearest. CEILING goes to the next whole number up, FLOOR to the next one down. ABS removes the minus sign.",
        ],
      ],
      [
        "Integer division drops the fraction",
        [
          "If you divide two int values the result is int too: the result of 7 / 2 is 3. % gives the remainder: the result of 7 % 2 is 1. If you want decimals, write one of the numbers with a decimal point, such as 2.0.",
        ],
      ],
    ],
    ayrinti: [
      [
        "ROUND does not remove digits",
        [
          "The result of ROUND(64.90, 0) is shown as 65.00; the value is rounded but the number of decimals of the column stays. CAST is used to change the number of decimals.",
          "If you write a negative number of digits, it rounds to the left of the decimal point: the result of ROUND(148, -1) is 150.",
        ],
      ],
      [
        "Direction with negative numbers",
        [
          "On the number line CEILING goes right and FLOOR goes left: CEILING(-2.5) is -2 and FLOOR(-2.5) is -3.",
        ],
      ],
      [
        "Division by zero",
        [
          "If the divisor is 0, the query gives an error and stops. NULLIF(divisor, 0) turns zero into NULL; the result of that row is NULL and the other rows are calculated.",
        ],
      ],
      [
        "How many boxes are needed?",
        [
          "Products are packed in boxes of six. Stok / 6 gives only the full boxes and Stok % 6 the products left over. 40 ayran fill 6 boxes, and 4 are left over.",
          "The products left over need a box too. CEILING rounds up, but the division must have decimals: write 40 / 6.0. If you wrote 40 / 6, the division would first fall to 6 and CEILING would have nothing to round.",
        ],
        [
          ["Ad", "DoluKoli", "Artan", "GerekenKoli"],
          ["Ayran", "6", "4", "7"],
          ["Maden suyu", "0", "0", "0"],
          ["Süt", "3", "0", "3"],
        ],
      ],
    ],
    terimler: [
      "Bringing a number to the wanted number of digits.",
      "The fraction being dropped when two integers are divided.",
      "The number left over from a division.",
    ],
    hatalar: [
      [
        "Calculating the average of the midterm and final as (Vize + Final) / 2 and expecting decimals",
        "The columns are int and 2 is int too; the fraction is dropped.",
        "Divide by 2.0: (Vize + Final) / 2.0.",
      ],
      [
        "Finding the number of boxes needed with Stok / 6",
        "The division cuts downwards; no box is left for the remaining products.",
        "Use CEILING(Stok / 6.0).",
      ],
      [
        "Thinking that FLOOR drops the fraction of a negative number",
        "Since FLOOR(2.7) = 2 for positive numbers, this is taken for the rule.",
        "FLOOR goes down: FLOOR(-2.3) = -3. If you only want to drop the fraction, use ROUND(x, 0, 1).",
      ],
    ],
    gercek: [
      "In a warehouse 13 bottles need 3 boxes of six: CEILING(13 / 6.0).",
      "At a till the amount is rounded for a payment without small coins.",
    ],
  },
  "tsql.t04-tarih-fonksiyonlari": {
    baslik: "Date functions",
    ozet: "Add days to a date, find the difference between two dates, compute a delay.",
    neden:
      'Requests such as "overdue books", "this month\'s orders" and "those who have completed three years" need date calculations. Since months have different lengths, doing this by hand invites mistakes.',
    kullanim:
      "Due dates, delays, length of service, monthly reports and reminders.",
    giris: [
      [
        "Take a part, add days",
        [
          "YEAR, MONTH and DAY give a part of the date as a number. DATEADD(unit, amount, date) goes forward or back.",
        ],
      ],
      [
        "The difference between two dates",
        [
          "DATEDIFF(unit, start, end) gives the difference. Write the earlier date first and the later one second; the other way round the result is negative.",
        ],
      ],
    ],
    ayrinti: [
      [
        "DATEDIFF counts boundaries",
        [
          "There is one day between 31 December 2025 and 1 January 2026, but the result of DATEDIFF(year, …) is 1, because the New Year boundary was crossed once. When calculating age or length of service, the result is one too many if the birthday has not come yet.",
        ],
      ],
      [
        "End of the month",
        [
          "If you add one month to 31 January you get 28 or 29 February; a day that does not exist is moved to the last day of the month. EOMONTH gives the last day of the month.",
        ],
      ],
      [
        "Today's date",
        [
          "GETDATE() gives the current date and time of the server. For the date only, write CAST(GETDATE() AS date). Since the result changes every day, the lessons use a fixed date instead of today.",
        ],
      ],
      [
        "Filtering the records of one month",
        [
          "WHERE YEAR(Tarih) = 2026 AND MONTH(Tarih) = 11 gives the right result. In large tables it is better to write a range: Tarih >= '20261101' AND Tarih < '20261201'. You will see why in the topic on indexes.",
        ],
      ],
      [
        "Did the book come back on time?",
        [
          "Books are lent for 15 days. DATEADD finds the last day of return, DATEDIFF how many days the book was out. In the second row the time is 19 days; the book came back 4 days after the last day.",
          "The IadeTarihi of books that were not returned is NULL. DATEDIFF would give NULL for them, so only returned books were taken.",
        ],
        [
          ["OduncId", "SonGun", "IadeTarihi", "Gun"],
          ["1", "2026-09-25", "2026-09-24", "14"],
          ["2", "2026-10-16", "2026-10-20", "19"],
          ["3", "2026-11-18", "2026-11-10", "7"],
        ],
      ],
    ],
    terimler: [
      "A unit such as year, month or day.",
      "Adds the given unit to a date; a negative number goes back.",
      "Counts the unit boundaries crossed between two dates.",
    ],
    hatalar: [
      [
        "Taking the result of DATEDIFF(year, DogumTarihi, today) for the age",
        "The function counts New Year boundaries, not completed years.",
        "Subtract 1 from the result if the birthday has not come yet.",
      ],
      [
        "Giving the dates to DATEDIFF in the wrong order",
        "In speech it is natural to go from today back to the birthday.",
        "The order is: unit, start, end.",
      ],
      [
        "Writing a date as '03.04.2026'",
        "Dates are written this way in daily life.",
        "Depending on the language setting of the server it can be read as 3 April or 4 March. For the date type the form 'YYYY-MM-DD', that is '2026-04-03', means the same with every setting.",
      ],
    ],
    gercek: [
      "A library sends a reminder for books that have been out for more than 15 days.",
      "Accounting calculates the last payment day of an invoice with DATEADD.",
    ],
  },
  "tsql.t04-cast-ve-convert": {
    baslik: "CAST and CONVERT",
    ozet: "Change the type of a value; foresee truncation, rounding and errors.",
    neden:
      "To add a number to a text, to show a decimal number shorter or to turn a value that came as text into a number, you need to change the data type. SQL Server sometimes does this by itself, and the result can surprise you.",
    kullanim:
      "Report formatting, cleaning data that comes from a file and joining texts.",
    giris: [
      [
        "CAST(value AS type)",
        [
          "CAST converts the value to the type you write. It rounds when converting to decimal and drops the fraction when converting to int.",
        ],
      ],
      [
        "Adding a number to a text",
        [
          "Convert the number to text before joining it with +. If you use CONCAT, it does the conversion.",
        ],
      ],
    ],
    ayrinti: [
      [
        "CONVERT and the style number",
        [
          "CONVERT(type, value, style) does the same job and takes a style number for dates. 104 is the form day.month.year. CAST is standard SQL; choose it if you need no style.",
        ],
      ],
      [
        "A value that cannot be converted",
        [
          "CAST(N'12 kg' AS int) gives an error and the query stops. TRY_CAST returns NULL for a value it cannot convert, and the query goes on.",
        ],
        [
          ["Written as", "Result"],
          ["CAST(N'12' AS int)", "12"],
          ["CAST(N'12 kg' AS int)", "Error"],
          ["TRY_CAST(N'12 kg' AS int)", "NULL"],
        ],
      ],
      [
        "Is it comparing text or numbers?",
        [
          "N'10' < N'9' is true; texts are compared letter by letter, and 1 comes before 9. If one side is a number, SQL Server converts the text to a number: N'10' < 9 is false.",
          "The result of N'5' + 3 is 8; int has precedence over nvarchar, so the text becomes a number. N'5' + N'3' is the text 53.",
        ],
      ],
      [
        "One number, three different results",
        [
          "The number 12.75 is converted to three types. int drops the fraction and 12 is left; if you expect rounding, you are wrong. decimal(5,1) rounds to one decimal and gives 12.8. When converted to text it looks the same, but the value is no longer a number you can add.",
          "If you want the nearest whole number, round first and then convert: the result of CAST(ROUND(12.75, 0) AS int) is 13.",
        ],
        [
          ["Kesilen", "Yuvarlanan", "EnYakin"],
          ["12", "12.8", "13"],
        ],
      ],
    ],
    terimler: [
      "Changing the type yourself with CAST or CONVERT.",
      "SQL Server changing the type by itself.",
      "The order that decides which type is used when two different types meet.",
    ],
    hatalar: [
      [
        "Expecting CAST(64.90 AS int) to be 65",
        "People think it rounds.",
        "Converting to int cuts. To round, use ROUND first.",
      ],
      [
        "Writing CAST(x AS nvarchar) without a length",
        "The length is thought to be set by itself.",
        "Write the length: nvarchar(20). If you leave it out, CAST uses 30 characters and a longer text is cut.",
      ],
      [
        "Using CAST on texts that may not convert",
        "It works when tried on a few rows.",
        'A single "none" value stops the whole query with an error. TRY_CAST gives NULL in that row, so you can also find the bad values.',
      ],
    ],
    gercek: [
      "A price column that comes from Excel is text; it is converted with TRY_CAST, and those left as NULL are checked by hand.",
      "A report shows the average with two decimals.",
    ],
  },
  "tsql.t04-coalesce-ve-case": {
    baslik: "COALESCE and CASE",
    ozet: "Put a value in place of NULL, produce a label from a condition.",
    neden:
      'In a report you want to write "Not given" instead of NULL, or show a mark as "Passed" or "Failed". ISNULL and COALESCE do the first, CASE the second.',
    kullanim:
      "Readable reports, stepped prices, status labels and handling missing values.",
    giris: [
      [
        "A value instead of NULL",
        [
          "ISNULL(Sehir, N'Bilinmiyor') gives the city if there is one, and the text you wrote if it is NULL. COALESCE can take more than two candidates and chooses the first that is not NULL.",
        ],
      ],
      [
        "A value depending on a condition",
        [
          "CASE tries the WHEN conditions from top to bottom and gives the THEN value of the first true one. If none is true, ELSE applies. END is written at the end.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The order of the conditions changes the result",
        [
          "If you write Ortalama >= 2.50 first and Ortalama >= 3.50 second, someone with an average of 3.75 is caught by the first condition and never reaches the second. Write the narrowest condition at the top.",
        ],
      ],
      [
        "Without ELSE the result is NULL",
        [
          'If no WHEN is true and there is no ELSE, the result is NULL. A NULL value is not true in any comparison, so it falls to the ELSE part; to say "no mark", write a separate IS NULL condition.',
        ],
      ],
      [
        "The difference between ISNULL and COALESCE",
        [
          "ISNULL exists only in SQL Server, takes two values and takes the type of the result from the first one. If the first value is nvarchar(3), a long replacement text is cut to 3 characters. COALESCE is standard SQL, takes many values and takes the type from the one with the highest precedence.",
        ],
      ],
      [
        "Using it in sorting",
        [
          "CASE can be used in ORDER BY too. To put NULL values last, sort first by CASE WHEN Ortalama IS NULL THEN 1 ELSE 0 END.",
        ],
      ],
      [
        "Writing the stock status in words",
        [
          'Someone reading a report would rather see "sold out" (Tükendi) or "running low" (Azalıyor) than 0 or 12. CASE looks at the conditions from top to bottom and stops at the first true one.',
          'The order matters. If the condition Stok < 20 were at the top, a product with a stock of 0 would also be "running low", because 0 is less than 20 too. If no condition holds, the value in ELSE (Yeterli, "enough") is written.',
        ],
        [
          ["Ad", "Durum"],
          ["Ayran", "Yeterli"],
          ["Maden suyu", "Tükendi"],
          ["Sıvı sabun", "Azalıyor"],
          ["Çamaşır suyu", "Tükendi"],
          ["Süt", "Azalıyor"],
        ],
      ],
      [
        "IIF when there are two options",
        [
          "IIF(condition, if true, if false) is the short form of a CASE with two branches. If the condition is unknown, for example when the compared value is NULL, the false branch is chosen.",
          "Do not nest IIFs for three or more cases; CASE is easier to read.",
        ],
        [
          ["Ad", "Stokta"],
          ["Ayran", "Var"],
          ["Maden suyu", "Yok"],
          ["Süt", "Var"],
        ],
      ],
    ],
    terimler: [
      "Gives the second value if the value is NULL.",
      "Gives the first value in the list that is not NULL.",
      "Produces one of several values depending on conditions.",
    ],
    hatalar: [
      [
        "Writing ISNULL(Ortalama, N'Yok')",
        "The result is expected to be text.",
        'Since the first value is a number, SQL Server tries to turn "Yok" into a number and gives an error. Convert Ortalama to text first.',
      ],
      [
        "Writing CASE WHEN Sehir = NULL",
        "= is thought to work with every value.",
        "NULL is not found with equality: WHEN Sehir IS NULL.",
      ],
      [
        "Ordering the CASE branches from the wide condition to the narrow one",
        "All conditions are thought to be checked.",
        'The first true branch is chosen and the rest are not looked at. If >= 50 comes first, someone with 90 also just "passes". Put the narrowest condition first.',
      ],
    ],
    gercek: [
      'A shop list shows the label "Sold out" instead of the stock number.',
      "A contact list shows the work phone, or the mobile if there is none, or the e-mail if that is missing too.",
    ],
  },
};
