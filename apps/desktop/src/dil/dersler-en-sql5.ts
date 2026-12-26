/**
 * T-SQL eğitiminin özet ve birleştirme derslerinin İngilizce anlatımı (0.9.5). Koşullar dersler-en.ts ile aynıdır:
 * yalnız dil denemesinde yüklenir, bir insan henüz gözden geçirmedi. Tablodaki veri değerleri sorgudaki gibi kalır.
 */
import type { DersCevirisi } from "./dersCeviri.ts";

export const DERSLER_EN_SQL5: Record<string, DersCevirisi> = {
  "tsql.t05-count-sum-ve-avg": {
    baslik: "COUNT, SUM, AVG, MIN and MAX",
    ozet: "Produce one number from many rows: count, add, average, find the smallest and the largest.",
    neden:
      'The questions "how many products do we have, how many items are in the warehouse, what does the most expensive one cost?" ask for a single number, not a list of rows. Aggregate functions produce this number.',
    kullanim: "Dashboards, the total line of reports and daily summaries.",
    giris: [
      [
        "One row from many",
        [
          "COUNT counts rows, SUM adds, AVG finds the average, MIN gives the smallest and MAX the largest. However many rows the table has, the result is a single row.",
        ],
      ],
      [
        "Filter first, then calculate",
        [
          "If there is a WHERE, only the remaining rows are used. Below, products that are out of stock are not counted.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The average of integers is an integer",
        [
          "AVG(Sinif) drops the fraction because the column is an integer. If you want decimals, change the type first: AVG(CAST(Sinif AS decimal(5,2))).",
        ],
      ],
      [
        "Counting different values",
        ["COUNT(DISTINCT column) counts each value once. NULL is not counted."],
      ],
      [
        "The sum of a calculation",
        [
          "You can write a calculation inside SUM. The product is found for every row, then the products are added.",
        ],
      ],
      [
        "If no row is left",
        [
          "If WHERE removes all rows, COUNT returns 0, while SUM, AVG, MIN and MAX return NULL. The result is still a single row.",
        ],
      ],
      [
        "A warehouse summary in one query",
        [
          "The warehouse manager asks three things: how many kinds of product there are, how many items are on the shelves, and whether any product is sold out. All three are summaries of the whole table and can be written side by side in one SELECT.",
          "If MIN(Stok) is 0, at least one product is sold out. It does not say which one; that needs a separate query with WHERE Stok = 0.",
        ],
        [
          ["Cesit", "Parca", "EnAz"],
          ["8", "190", "0"],
        ],
      ],
    ],
    terimler: [
      "A function that produces one value from many rows.",
      "The number of rows.",
      "The total divided by the number of values that are not NULL.",
    ],
    hatalar: [
      [
        "Writing SELECT Ad, MAX(Fiyat) FROM Urun",
        "People think it also brings the name of the most expensive product.",
        "You get an error because Ad is not grouped. For the most expensive product use TOP (1) with ORDER BY Fiyat DESC.",
      ],
      [
        "Writing WHERE Fiyat = MAX(Fiyat)",
        "Filtering by the largest seems natural.",
        "An aggregate function cannot be used in WHERE; WHERE works before the rows are grouped.",
      ],
      [
        "Expecting 0 from SUM when there are no rows",
        "If there is nothing to add, a total of zero seems natural.",
        "SUM, AVG, MIN and MAX give NULL for an empty set; only COUNT returns 0. If you need zero, write COALESCE(SUM(Adet), 0).",
      ],
    ],
    gercek: [
      "When the till closes, the number of sales and the total of the day come out in one row.",
      "A library finds the number of different authors it has with COUNT(DISTINCT …).",
    ],
  },
  "tsql.t05-group-by": {
    baslik: "GROUP BY",
    ozet: "Split rows into groups and get a summary for each group.",
    neden:
      'You found the total number of products. Now you ask "how many products are in each category?". For this the rows must be separated by category and each group counted on its own.',
    kullanim: "Reports by department, month, city or product.",
    giris: [
      [
        "Each group becomes one row",
        [
          "GROUP BY KategoriId brings together the products of the same category. The aggregate function is calculated separately for each group.",
        ],
      ],
      [
        "What can be written in SELECT?",
        [
          "You can write the grouping columns and aggregate functions. If you write a column such as Ad, which has different values within a group, you get an error; it is not clear which name should go in the single row of the group.",
        ],
      ],
    ],
    ayrinti: [
      [
        "NULL values are one group",
        [
          "Products whose category is NULL do not disappear; they are all collected in one group.",
        ],
      ],
      [
        "Grouping by two columns",
        [
          "If you write GROUP BY BolumId, Sinif, each pair of department and year becomes a separate group. The number of groups grows and the groups get smaller.",
        ],
      ],
      [
        "Grouping by a calculation",
        [
          "For a monthly report you group by the month part. Repeat the calculation you use in SELECT exactly in GROUP BY; you cannot use its alias there.",
        ],
      ],
      [
        "Grouping is not sorting",
        [
          "The order in which the groups come in the result is not guaranteed. If the order matters, add ORDER BY.",
        ],
      ],
      [
        "The grouped columns are a key together",
        [
          "When you write two columns in GROUP BY, each different pair is a separate group. Splitting the number of staff not only by department but also by the year they were hired is an example.",
          "The expression YEAR(IseGiris) in SELECT is repeated exactly in GROUP BY. You cannot use the alias (Yil) there, because grouping is done before SELECT. The employee without a department is also counted, in a group called NULL.",
        ],
        [
          ["DepartmanId", "Yil", "Kisi"],
          ["NULL", "2024", "1"],
          ["1", "2019", "1"],
          ["1", "2023", "1"],
          ["2", "2018", "1"],
          ["2", "2021", "1"],
          ["3", "2020", "1"],
        ],
      ],
      [
        "Collecting the names of a group in one cell: STRING_AGG",
        [
          "COUNT tells you how many products there are, not which ones. STRING_AGG joins the texts in the group with the separator you give. NULL values are skipped.",
          "The order of joining is not guaranteed on its own. In SQL Server you state the order with WITHIN GROUP (ORDER BY Ad). Here only one product is left in each group, so the order does not matter. STRING_AGG exists in SQL Server 2017 and later.",
        ],
        [
          ["KategoriId", "Adet", "Urunler"],
          ["2", "1", "Pirinç"],
          ["3", "1", "Çamaşır suyu"],
        ],
      ],
    ],
    terimler: [
      "Bringing together the rows that carry the same value.",
      "The rows that carry the same value in the grouping column.",
      "The single row that each group gives in the result.",
    ],
    hatalar: [
      [
        "Writing SELECT KategoriId, Ad, COUNT(*) … GROUP BY KategoriId",
        "The product names should be shown too.",
        "Remove Ad or use a summary such as MIN(Ad). If you want the names one by one, do not group.",
      ],
      [
        "Writing the GROUP BY line before WHERE",
        "People think grouping must come first.",
        "The order of writing is: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY.",
      ],
      [
        "Thinking that a group without rows is listed with 0",
        "If there are four categories, four rows are expected.",
        "GROUP BY builds groups only from rows that exist. A category without products is not in the list; to see it you must start from the category table.",
      ],
    ],
    gercek: [
      "A school publishes the number of students by department at the start of the term.",
      "A warehouse finds the remaining amount by adding up what came in and went out for each product.",
    ],
  },
  "tsql.t05-having": {
    baslik: "HAVING",
    ozet: "Filter groups by their summaries; see how it differs from WHERE.",
    neden:
      'In the request "categories with more than two products" the condition depends on the count of the group, not on a single product. WHERE filters rows; HAVING filters groups.',
    kullanim:
      "Finding customers who buy often, products with a high total and repeated records.",
    giris: [
      [
        "Remove after the group is built",
        [
          "HAVING is written after GROUP BY and can use an aggregate function. A group that does not meet the condition is left out of the result.",
        ],
      ],
      [
        "Together with WHERE",
        [
          "First WHERE removes rows, the remaining ones are grouped, and then HAVING removes groups. If you can decide by looking at a single row, write the condition in WHERE.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The order in which the parts are processed",
        [
          "You start the query with SELECT, but the result is determined in this order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. So you cannot use an alias from SELECT in HAVING; you can use it in ORDER BY.",
        ],
        [
          ["Order", "Part", "What does it work with?"],
          ["1", "FROM", "The rows of the table"],
          ["2", "WHERE", "Single rows"],
          ["3", "GROUP BY", "The remaining rows"],
          ["4", "HAVING", "Groups"],
          ["5", "SELECT", "The remaining groups"],
          ["6", "ORDER BY", "The result rows"],
        ],
      ],
      [
        "Finding repeated records",
        [
          "Records that carry the same value more than once are found with COUNT(*) > 1.",
        ],
      ],
      [
        "HAVING without GROUP BY",
        [
          "Without GROUP BY the whole table counts as one group; HAVING either keeps that single row or gives an empty result. It is rarely used in practice.",
        ],
      ],
      [
        "WHERE and HAVING in the same query",
        [
          'The question "which categories have at least two products that cost more than 20 lira?" has two conditions. The price is known from a single row, so it is in WHERE. "At least two products" is known only when the group is built, so it is in HAVING.',
          "The drinks category has three products, but only one costs more than 20 lira. Since WHERE removed the others beforehand, the group shrinks to one row and HAVING removes it.",
        ],
        [
          ["KategoriId", "Adet"],
          ["2", "2"],
          ["3", "2"],
        ],
      ],
    ],
    terimler: [
      "Filters groups by a calculated summary.",
      "Removes single rows before grouping.",
      "The order that the parts of a query follow when the result is determined.",
    ],
    hatalar: [
      [
        "Writing WHERE COUNT(*) > 2",
        "Since it is a condition, WHERE is expected.",
        "For the count of a group write HAVING COUNT(*) > 2.",
      ],
      [
        "Writing HAVING UrunSayisi >= 2",
        "The alias is visible in SELECT.",
        "Write the function again: HAVING COUNT(*) >= 2.",
      ],
      [
        "Writing a condition about single rows in HAVING",
        "The result is sometimes the same.",
        "Write a row condition such as Stok > 0 in WHERE: unneeded rows are removed before grouping. Use HAVING only for group results such as COUNT and SUM.",
      ],
    ],
    gercek: [
      "A bank examines accounts with more than five transactions in one day.",
      "Several memberships opened with the same e-mail are found with COUNT(*) > 1.",
    ],
  },
  "tsql.t05-ozet-fonksiyonlarinda-null": {
    baslik: "NULL in aggregate functions",
    ozet: "See how missing values affect counts and averages.",
    neden:
      "If the marks of two out of seven students are missing, is the average divided by five or by seven? A report that answers this wrongly leads to wrong decisions even if it adds the numbers correctly.",
    kullanim:
      "Average marks, survey results, occupancy rates and checks for missing data.",
    giris: [
      [
        "Summaries skip NULL",
        [
          "COUNT(*) counts rows, COUNT(column) counts filled values. SUM, AVG, MIN and MAX ignore NULL values.",
        ],
      ],
      [
        "Putting 0 instead of NULL changes the average",
        [
          "AVG(ISNULL(Ortalama, 0)) treats a student without a mark as having 0 and divides the total by seven. The two are different questions; ask the person who wants the report which one is meant.",
        ],
      ],
    ],
    ayrinti: [
      [
        "Finding the number of missing values",
        [
          "The number of missing values is the difference COUNT(*) - COUNT(column).",
        ],
      ],
      [
        "If all values of a group are NULL",
        [
          "For that group COUNT(column) is 0, and SUM and AVG are NULL. The group is still in the result.",
        ],
      ],
      [
        "The warning message",
        [
          'For summaries that skip NULL, SQL Server may show the warning "Null value is eliminated by an aggregate or other SET operation." This is not an error; the result is right.',
        ],
      ],
      [
        "Reading three numbers side by side",
        [
          "The student table has seven people, and the average of two has not been entered yet. The query below gives the total number of people, those with a mark and those without.",
          "If you write only the average in the report, the reader thinks that seven students were taken into account. Adding how many people it was calculated from prevents the misunderstanding.",
        ],
        [
          ["Ogrenci", "NotuOlan", "Eksik"],
          ["7", "5", "2"],
        ],
      ],
    ],
    terimler: [
      "The number of values that are not NULL.",
      "A NULL value not being used in the calculation at all.",
      "The number of filled values divided by the number of rows.",
    ],
    hatalar: [
      [
        "Finding the number of members with COUNT(Eposta)",
        "Every member is thought to have an e-mail.",
        "Use COUNT(*) to count rows.",
      ],
      [
        "Taking the average with SUM(Ortalama) / COUNT(*)",
        "The average is learned as the total divided by the number of rows.",
        "This calculation treats NULL values as 0. Use AVG or COUNT(Ortalama).",
      ],
      [
        "Turning NULL into 0 and averaging: AVG(COALESCE(Ortalama, 0))",
        "Empty values are thought to spoil the result.",
        "A student without a mark counts as having 0, and the average falls. If you want to leave out the unknown, AVG(Ortalama) is enough.",
      ],
    ],
    gercek: [
      "A survey report shows how many people answered next to the average score.",
      "A data quality check follows the number of filled rows of every column.",
    ],
  },
  "tsql.t06-inner-join": {
    baslik: "INNER JOIN",
    ozet: "Match two tables by a common key and show them in one list.",
    neden:
      "The Urun table holds the number of the category, not its name. The name is in the Kategori table. To see both in one list you must match the rows by a common value.",
    kullanim:
      "Showing the customer name on an invoice, the department name in a list and the product name in a report.",
    giris: [
      [
        "Match two tables by a common value",
        [
          "For every row in the left table, INNER JOIN looks for a row in the right table that meets the ON condition. If it finds one, it writes the two rows side by side.",
        ],
      ],
      [
        "Writing the query",
        [
          "The tables get short names such as u and k. Since both tables have a column called Ad, you say which one you want with u.Ad or k.Ad.",
        ],
      ],
    ],
    ayrinti: [
      [
        "A row without a match drops out",
        [
          "The cloth bag, whose category is NULL, is not in the result. Neither is the stationery category (Kırtasiye), which has no products. INNER JOIN gives only rows that have a match on both sides.",
        ],
      ],
      [
        "NULL does not match NULL",
        [
          "The ON condition works with three-valued logic too. Since NULL = NULL is unknown, rows that are NULL on both sides do not find each other.",
        ],
      ],
      [
        "Adding conditions",
        [
          "After joining, WHERE, ORDER BY and GROUP BY are used as you are used to. Write the columns with the alias.",
        ],
      ],
      [
        "JOIN and INNER JOIN are the same",
        [
          "If you write only JOIN, SQL Server uses INNER JOIN. In the old form FROM Urun, Kategori WHERE … it is easy to forget the condition; use ON in new queries.",
        ],
      ],
      [
        "Noticing a row that got lost",
        [
          "The Urun table has eight products, and the query gives seven rows. Since the KategoriId of the cloth bag is NULL, it has no match and INNER JOIN leaves it out of the result.",
          "Comparing the number of rows with the source table after joining is a good habit. The query below gives the number of products per category; the total is 7. A missing product shows up this way too.",
        ],
        [
          ["Kategori", "Urun"],
          ["İçecek", "3"],
          ["Temel gıda", "2"],
          ["Temizlik", "2"],
        ],
      ],
    ],
    terimler: [
      "Putting the rows of two tables side by side by a condition.",
      "The condition that says which rows belong together.",
      "The short name given to a table within a query.",
    ],
    hatalar: [
      [
        "Writing SELECT Ad",
        "People think there is only one column called Ad.",
        "If both tables have Ad, the column is ambiguous and you get an error. Write u.Ad or k.Ad.",
      ],
      [
        "Writing ON u.UrunId = k.KategoriId",
        "Since both are numbers, the query gives no error.",
        "Match the FK column with the PK it points to: u.KategoriId = k.KategoriId.",
      ],
      [
        "Expecting all products in the result of an INNER JOIN",
        "The query starts from the Urun table.",
        "A product whose category is NULL has no match and is not in the result. After joining, compare the number of rows with that of the table.",
      ],
    ],
    gercek: [
      "An order screen joins the customer number with the Musteri table and shows the name.",
      "A school list shows the name of the department next to the student.",
    ],
  },
  "tsql.t06-left-join": {
    baslik: "LEFT JOIN",
    ozet: "Keep records that have no match too, or find only those.",
    neden:
      'In the request "all categories and their products, if any" a category without products must be shown too. INNER JOIN drops it; LEFT JOIN keeps it.',
    kullanim:
      "Customers who have never ordered, empty departments and checks for missing records.",
    giris: [
      [
        "The table on the left loses nothing",
        [
          "The table after FROM is on the left. A row without a match on the right is not removed; the columns that would come from the right are NULL.",
        ],
      ],
      [
        "Find those without a match",
        [
          "If the primary key of the right table is NULL, there was no match. WHERE u.UrunId IS NULL gives the categories without any product.",
        ],
      ],
    ],
    ayrinti: [
      [
        "The place of the condition changes the result",
        [
          "If you write a condition about the right table in WHERE, the NULL rows are removed and LEFT JOIN behaves like INNER JOIN. If the condition should narrow the matching, write it in ON: ON k.KategoriId = u.KategoriId AND u.Fiyat > 50.",
        ],
      ],
      [
        "Take care when counting",
        [
          "A category without a match takes up one row in the result. COUNT(*) counts it as 1, COUNT(u.UrunId) as 0. The second is the right number of products.",
        ],
      ],
      [
        "Listing those without any order too",
        [
          "The sales team wants to know how many orders each customer placed. With INNER JOIN, Sevgi Taş, who has not ordered, is not in the list at all; yet that is the person to call.",
          "COUNT(s.SiparisId) gives 0 in a row without a match, because that column is NULL. The customers are grouped not only by AdSoyad but also by MusteriId: the list has two different people called Ayla Demir.",
        ],
        [
          ["MusteriId", "AdSoyad", "Siparis"],
          ["1", "Ayla Demir", "2"],
          ["2", "Kaan Yurt", "1"],
          ["3", "Ayla Demir", "1"],
          ["4", "Sevgi Taş", "0"],
          ["5", "Onur Kılıç", "1"],
        ],
      ],
    ],
    terimler: [
      "Keeps every row of the left table; if there is no match, the right side is NULL.",
      "A join that also keeps rows without a match in the result.",
      "A row that has no match in the other table.",
    ],
    hatalar: [
      [
        "Writing WHERE u.Fiyat > 50 after LEFT JOIN and expecting the empty categories",
        "LEFT JOIN is thought to have kept the row already.",
        "WHERE works afterwards and removes the NULL rows. Move the condition to ON.",
      ],
      [
        "Looking for rows without a match with a column that can be NULL",
        "Any column is thought to be enough.",
        "Check the primary key of the right table; it is NULL only if there is no match.",
      ],
      [
        "Counting empty groups with COUNT(*) and expecting 0",
        "There seems to be nothing to count in a row without a match.",
        "LEFT JOIN produces one row for that group and COUNT(*) gives 1. Count the key of the right table: COUNT(u.UrunId).",
      ],
    ],
    gercek: [
      "Marketing sends an offer to customers who have never ordered.",
      "A school prepares a quota report that includes departments without students.",
    ],
  },
};
