/* ============================================================
   Scout's Test Trek: Math Concepts & Problems items (Phase 3)
   ------------------------------------------------------------
   Original questions. mc4 and pic (shuffled, right answer
   first: a = 0). Pictures use the IP_SVG kit (js/svg.js); each
   needs alt text that says everything the picture shows.
   Math Computation is generated: see gen-math.js.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  function Q(id, skill, d, q, o, hint, why) { return { id: id, sub: "mathcp", skill: skill, d: d, fmt: "mc4", q: q, o: o, a: 0, hint: hint, why: why }; }
  function P(id, skill, d, q, svg, alt, o, hint, why) { return { id: id, sub: "mathcp", skill: skill, d: d, fmt: "pic", q: q, svg: svg, alt: alt, o: o, a: 0, hint: hint, why: why }; }

  var FRUIT = { k: "bar", title: "Favorite Fruit", bars: [["Apples", 5], ["Bananas", 3], ["Grapes", 7], ["Pears", 2]], max: 8, step: 1 };
  var FRUIT_ALT = "Bar graph, Favorite Fruit: apples 5, bananas 3, grapes 7, pears 2.";
  var PETS = { k: "bar", title: "Pets in Room 8", bars: [["Dogs", 8], ["Cats", 6], ["Fish", 4], ["Birds", 2]], max: 8, step: 2 };
  var PETS_ALT = "Bar graph, Pets in Room 8: dogs 8, cats 6, fish 4, birds 2.";
  var BOOKS = { k: "picto", title: "Books We Read", icon: "📚", each: 2, unit: "books", rows: [["Ana", 3], ["Ben", 5], ["Cal", 2]] };
  var BOOKS_ALT = "Pictograph, Books We Read. Each book picture means 2 books. Ana has 3 pictures, Ben has 5, Cal has 2.";

  IP.addItems([
    /* ---------- place value ---------- */
    Q("mp1", "m-place", "e", "What is the value of the 7 in 472?", ["70", "7", "700", "47"], "Which place is the 7 in: ones, tens or hundreds?", "The 7 is in the tens place, so it means 7 tens = 70."),
    Q("mp2", "m-place", "e", "Which number has 3 hundreds, 5 tens and 2 ones?", ["352", "325", "532", "3,052"], "Write the hundreds first, then tens, then ones.", "3 hundreds, 5 tens, 2 ones = 352."),
    Q("mp3", "m-place", "e", "Which number is the same as 600 + 40 + 8?", ["648", "684", "6,408", "468"], "600 is the hundreds, 40 the tens, 8 the ones.", "600 + 40 + 8 = 648."),
    Q("mp4", "m-place", "m", "Which digit is in the tens place in 5,836?", ["3", "8", "6", "5"], "Count from the right: ones, tens…", "In 5,836 the 6 is ones and the 3 is tens."),
    Q("mp5", "m-place", "m", "Which number is the greatest?", ["721", "712", "217", "271"], "Compare the hundreds first.", "721 and 712 both have 7 hundreds; 721 has more tens, so it is greatest."),
    P("mp6", "m-place", "m", "What number goes in the box on the number line?", { k: "numline", from: 300, to: 400, step: 10, labels: [300, 350, 400], mark: 370, box: true }, "A number line from 300 to 400 with a mark every 10. 300, 350 and 400 are labeled. A box with a question mark points to the second mark after 350.", ["370", "360", "380", "307"], "Each mark is 10 more. Count on from 350.", "350, 360, 370: the box is on 370."),
    Q("mp7", "m-place", "h", "What is 586 rounded to the nearest hundred?", ["600", "500", "590", "580"], "Look at the tens digit. Is it 5 or more?", "586 has 8 tens, so it rounds up to 600."),
    Q("mp8", "m-place", "h", "What is 345 rounded to the nearest ten?", ["350", "340", "300", "400"], "Look at the ones digit. 5 or more rounds up.", "The ones digit is 5, so 345 rounds up to 350."),
    Q("mp9", "m-place", "h", "Which number has a 4 in the hundreds place and a 9 in the ones place?", ["419", "914", "491", "4,019"], "Hundreds is the third digit from the right.", "In 419, the 4 is hundreds and the 9 is ones."),

    /* ---------- fractions ---------- */
    P("mf1", "m-frac", "e", "What fraction of the strip is shaded?", { k: "frac", n: 4, shade: 1 }, "A strip cut into 4 equal parts. 1 part is shaded.", ["1/4", "1/3", "3/4", "4/1"], "How many equal parts? How many are shaded?", "1 of 4 equal parts is shaded: 1/4."),
    P("mf2", "m-frac", "e", "What fraction of the circle is shaded?", { k: "frac", n: 3, shade: 2, shape: "circle" }, "A circle cut into 3 equal parts. 2 parts are shaded.", ["2/3", "1/3", "3/2", "2/5"], "The bottom number is all the parts.", "2 of 3 equal parts are shaded: 2/3."),
    P("mf3", "m-frac", "m", "What fraction of the strip is NOT shaded?", { k: "frac", n: 6, shade: 4 }, "A strip cut into 6 equal parts. 4 parts are shaded and 2 are white.", ["2/6", "4/6", "6/2", "2/4"], "Count the white parts.", "2 of the 6 parts are white: 2/6."),
    Q("mf4", "m-frac", "m", "Which fraction is equal to 1/2?", ["2/4", "1/3", "2/3", "1/4"], "Half of the parts…", "2 out of 4 is half, so 2/4 = 1/2."),
    P("mf5", "m-frac", "m", "What fraction does the dot show?", { k: "numline", from: 0, to: 1, step: 0.25, labels: [0, 1], mark: 0.75 }, "A number line from 0 to 1 cut into 4 equal parts. A dot is on the third mark after 0.", ["3/4", "1/4", "2/4", "4/3"], "Count the jumps from 0 to the dot.", "There are 4 equal jumps from 0 to 1, and the dot is 3 jumps in: 3/4."),
    Q("mf6", "m-frac", "h", "Which fraction is greater than 1/2?", ["3/4", "1/4", "1/3", "2/6"], "Picture each one as a strip.", "3/4 is more than half a strip. The others are less than half."),
    Q("mf7", "m-frac", "h", "Maya ate 1/3 of a pizza. Leo ate 1/6 of the same pizza. Who ate more?", ["Maya", "Leo", "They ate the same", "You cannot tell"], "Fewer pieces means bigger pieces.", "Thirds are bigger than sixths, so 1/3 is more than 1/6."),
    Q("mf8", "m-frac", "h", "Which fraction is the same as 1 whole?", ["4/4", "1/4", "4/8", "0/4"], "All of the parts…", "4/4 means all 4 of 4 parts: one whole."),

    /* ---------- geometry ---------- */
    P("mg1", "m-geo", "e", "What is the name of this shape?", { k: "shape", s: "hexagon" }, "A shape with 6 straight sides and 6 corners.", ["hexagon", "pentagon", "octagon", "square"], "Count the sides.", "It has 6 sides, so it is a hexagon."),
    Q("mg2", "m-geo", "e", "How many sides does a triangle have?", ["3", "4", "5", "6"], "Tri- means three.", "A triangle has 3 sides and 3 corners."),
    Q("mg3", "m-geo", "m", "A shape has 4 sides that are all the same length and 4 square corners. What is it?", ["square", "triangle", "trapezoid", "pentagon"], "4 equal sides + square corners.", "Four equal sides and four square corners make a square."),
    P("mg4", "m-geo", "m", "Each small square is 1 square unit. What is the area of the rectangle?", { k: "grid", w: 4, h: 3 }, "A rectangle made of small squares: 4 across and 3 down.", ["12 square units", "7 square units", "14 square units", "10 square units"], "Count the squares, or do rows × columns.", "3 rows of 4 squares: 3 × 4 = 12 square units."),
    P("mg5", "m-geo", "m", "What is the perimeter of this rectangle?", { k: "rect", w: 5, h: 3, unit: "ft" }, "A rectangle with sides 5 feet, 3 feet, 5 feet and 3 feet.", ["16 feet", "15 feet", "8 feet", "30 feet"], "Add ALL four sides.", "5 + 3 + 5 + 3 = 16 feet."),
    P("mg6", "m-geo", "h", "Each small square is 1 square unit. What is the area of this shape?", { k: "grid", cells: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2]] }, "A shape made of squares: two rows of 4 squares, and a row of 2 squares under the left side.", ["10 square units", "8 square units", "12 square units", "14 square units"], "Count every square. Try rows: 4 + 4 + 2.", "4 + 4 + 2 = 10 square units."),
    Q("mg7", "m-geo", "h", "A square has sides that are 6 inches long. What is its perimeter?", ["24 inches", "12 inches", "36 inches", "10 inches"], "A square has 4 equal sides.", "6 + 6 + 6 + 6 = 24 inches."),
    Q("mg8", "m-geo", "h", "How many corners does a pentagon have?", ["5", "4", "6", "8"], "A pentagon has as many corners as sides.", "A pentagon has 5 sides and 5 corners."),

    /* ---------- measurement ---------- */
    P("mm1", "m-meas", "e", "How long is the crayon?", { k: "ruler", len: 6, obj: 4 }, "A crayon above a ruler. It starts at 0 and ends at the 4 inch mark.", ["4 inches", "5 inches", "3 inches", "6 inches"], "Where does the tip end?", "The crayon starts at 0 and ends at 4, so it is 4 inches long."),
    P("mm2", "m-meas", "m", "How long is the crayon, to the nearest half inch?", { k: "ruler", len: 6, obj: 2.5, color: "#74c0fc" }, "A crayon above a ruler. It starts at 0 and ends halfway between 2 and 3 inches.", ["2 1/2 inches", "2 inches", "3 inches", "3 1/2 inches"], "The tip is between two numbers.", "The tip is halfway between 2 and 3: 2 1/2 inches."),
    Q("mm3", "m-meas", "e", "Which is the BEST unit to measure the water in a bathtub?", ["gallons", "inches", "pounds", "cups"], "Lots of water…", "A bathtub holds lots of water, so gallons is best. Cups are too small."),
    Q("mm4", "m-meas", "m", "How many inches are in 1 foot?", ["12", "10", "3", "100"], "A school ruler is 1 foot long.", "1 foot = 12 inches."),
    Q("mm5", "m-meas", "m", "About how heavy is a loaf of bread?", ["1 pound", "100 pounds", "1 ton", "50 pounds"], "You can carry it with one hand easily.", "A loaf of bread weighs about 1 pound."),
    Q("mm6", "m-meas", "m", "How many centimeters are in 1 meter?", ["100", "10", "12", "1,000"], "Centi- means hundredth.", "1 meter = 100 centimeters."),
    Q("mm7", "m-meas", "h", "A ribbon is 3 feet long. How many inches long is it?", ["36 inches", "15 inches", "30 inches", "12 inches"], "Each foot is 12 inches.", "3 × 12 = 36 inches."),
    Q("mm8", "m-meas", "h", "About how long is a school bus?", ["12 meters", "12 centimeters", "12 inches", "12 miles"], "A meter is about one big step.", "A school bus is about 12 big steps long: about 12 meters."),

    /* ---------- time & money ---------- */
    P("mt1", "m-time", "e", "What time does the clock show?", { k: "clock", h: 7, m: 0 }, "A clock. The short hand points to 7. The long hand points to 12.", ["7:00", "12:07", "6:00", "8:00"], "Long hand on 12 means o'clock.", "Short hand on 7, long hand on 12: 7:00."),
    P("mt2", "m-time", "e", "What time does the clock show?", { k: "clock", h: 9, m: 15 }, "A clock. The short hand is just past 9. The long hand points to 3.", ["9:15", "3:45", "9:03", "10:15"], "Long hand on 3: count by 5s.", "Short hand past 9, long hand on 3 (15 minutes): 9:15."),
    P("mt3", "m-time", "m", "What time does the clock show?", { k: "clock", h: 4, m: 45 }, "A clock. The short hand is close to 5 but not there yet. The long hand points to 9.", ["4:45", "5:45", "9:20", "4:09"], "The short hand has not reached 5 yet.", "The hour is still 4, and the long hand on 9 is 45 minutes: 4:45."),
    P("mt4", "m-time", "m", "How much money is shown?", { k: "coins", c: "qqdn" }, "Two quarters, one dime and one nickel.", ["65¢", "55¢", "60¢", "70¢"], "Count from the biggest coin: 25, 50…", "25 + 25 + 10 + 5 = 65¢."),
    Q("mt5", "m-time", "m", "School starts at 8:30. It is 8:10 now. How many minutes until school starts?", ["20 minutes", "30 minutes", "10 minutes", "40 minutes"], "Count on from 8:10 to 8:30.", "From 8:10 to 8:30 is 20 minutes."),
    Q("mt6", "m-time", "h", "A movie started at 2:15 and ended at 3:45. How long was the movie?", ["1 hour 30 minutes", "1 hour 15 minutes", "2 hours", "1 hour 45 minutes"], "2:15 to 3:15 is one hour. Then…", "2:15 → 3:15 is 1 hour, 3:15 → 3:45 is 30 minutes."),
    P("mt7", "m-time", "h", "How much money is shown?", { k: "coins", c: "qddnpp" }, "One quarter, two dimes, one nickel and two pennies.", ["52¢", "47¢", "57¢", "62¢"], "25, then add the dimes, nickel and pennies.", "25 + 10 + 10 + 5 + 1 + 1 = 52¢."),
    Q("mt8", "m-time", "h", "Ana has $1.00. She buys a pencil for 35¢. How much money does she have left?", ["65¢", "75¢", "35¢", "$1.35"], "$1.00 is 100¢.", "100¢ − 35¢ = 65¢."),
    Q("mt9", "m-time", "e", "How many minutes are in one hour?", ["60", "100", "30", "12"], "The long hand goes all the way around once.", "One hour = 60 minutes."),

    /* ---------- graphs & data ---------- */
    P("md1", "m-data", "e", "Which fruit got the FEWEST votes?", FRUIT, FRUIT_ALT, ["Pears", "Bananas", "Apples", "Grapes"], "Find the shortest bar.", "Pears has the shortest bar: 2 votes."),
    P("md2", "m-data", "m", "How many more votes did Grapes get than Apples?", FRUIT, FRUIT_ALT, ["2", "12", "7", "5"], "\"How many more\" means subtract.", "Grapes 7 − Apples 5 = 2 more votes."),
    P("md3", "m-data", "e", "Who read the MOST books?", BOOKS, BOOKS_ALT, ["Ben", "Ana", "Cal", "They read the same"], "Who has the longest row of pictures?", "Ben has the most pictures, so he read the most books."),
    P("md4", "m-data", "m", "How many books did Ben read?", BOOKS, BOOKS_ALT, ["10", "5", "7", "12"], "Check the key: each picture means 2 books.", "Ben has 5 pictures × 2 books = 10 books."),
    P("md5", "m-data", "h", "How many books did the three kids read in all?", BOOKS, BOOKS_ALT, ["20", "10", "18", "24"], "Count all the pictures, then use the key.", "3 + 5 + 2 = 10 pictures, × 2 = 20 books."),
    Q("md6", "m-data", "m", "Kim counted birds: 4 on Monday, 6 on Tuesday and 5 on Wednesday. How many birds did she count in all?", ["15", "14", "16", "10"], "In all means add them up.", "4 + 6 + 5 = 15 birds."),
    P("md7", "m-data", "h", "How many pets are in Room 8 in all?", PETS, PETS_ALT, ["20", "18", "8", "22"], "Read each bar, then add.", "8 + 6 + 4 + 2 = 20 pets."),
    P("md8", "m-data", "h", "Which two pets together equal the number of dogs?", PETS, PETS_ALT, ["Cats and birds", "Cats and fish", "Fish and birds", "Dogs and cats"], "There are 8 dogs. Which two bars add to 8?", "Cats 6 + birds 2 = 8, the same as the dogs."),

    /* ---------- estimation ---------- */
    Q("me1", "m-est", "e", "Which is the best estimate of 49 + 32?", ["80", "70", "90", "100"], "Round 49 and 32 to the nearest ten.", "50 + 30 = 80."),
    Q("me2", "m-est", "e", "About how much is 198 + 101?", ["300", "200", "400", "100"], "198 is close to 200. 101 is close to 100.", "200 + 100 = about 300."),
    Q("me3", "m-est", "m", "Round each number to the nearest ten to estimate 68 − 21.", ["50", "40", "60", "90"], "68 rounds to 70. 21 rounds to 20.", "70 − 20 = 50."),
    Q("me4", "m-est", "m", "A box holds 52 crayons. About how many crayons are in 3 boxes?", ["150", "50", "100", "200"], "52 is about 50.", "About 50 × 3 = 150 crayons."),
    Q("me5", "m-est", "m", "Lee has $4.85. To the nearest dollar, about how much is that?", ["$5", "$4", "$3", "$6"], "Is 85 cents closer to 0 or to a whole dollar?", "85¢ is close to a dollar, so $4.85 is about $5."),
    Q("me6", "m-est", "h", "Which sum is closest to 500?", ["251 + 248", "151 + 148", "350 + 352", "401 + 399"], "Round each to the nearest hundred.", "251 + 248 is about 250 + 250 = 500."),
    Q("me7", "m-est", "h", "Sam estimated 312 + 189 by rounding to the nearest hundred. What was his estimate?", ["500", "400", "600", "300"], "312 → 300. 189 → ?", "300 + 200 = 500."),
    P("me8", "m-est", "h", "The dot is closest to which ten?", { k: "numline", from: 0, to: 100, step: 10, labels: [0, 50, 100], mark: 47 }, "A number line from 0 to 100 with a mark every 10. A dot sits just before the middle mark, 50.", ["50", "40", "60", "0"], "Is the dot nearer the 40 mark or the 50 mark?", "The dot is at 47, which is closer to 50 than to 40."),

    /* ---------- word problems ---------- */
    Q("mw1", "m-word", "e", "Jen has 12 stickers. She gets 7 more. How many stickers does she have now?", ["19", "5", "17", "21"], "Gets more means add.", "12 + 7 = 19 stickers."),
    Q("mw2", "m-word", "e", "There are 25 kids on the bus. 9 get off. How many kids are still on the bus?", ["16", "34", "14", "15"], "Get off means take away.", "25 − 9 = 16 kids."),
    P("mw3", "m-word", "m", "Chairs are set up in rows like this. How many chairs are there?", { k: "array", r: 4, c: 6 }, "An array of dots: 4 rows with 6 dots in each row.", ["24", "10", "20", "28"], "Rows × how many in each row.", "4 rows of 6: 4 × 6 = 24 chairs."),
    Q("mw4", "m-word", "m", "Each pack has 6 juice boxes. Mom buys 5 packs. How many juice boxes is that?", ["30", "11", "25", "36"], "5 equal groups of 6.", "5 × 6 = 30 juice boxes."),
    Q("mw5", "m-word", "m", "4 friends share 28 cookies equally. How many cookies does each friend get?", ["7", "6", "8", "24"], "Share equally means divide.", "28 ÷ 4 = 7, because 7 × 4 = 28."),
    Q("mw6", "m-word", "h", "Tom read 45 pages on Monday and 38 on Tuesday. His book has 100 pages. How many pages are left?", ["17", "83", "27", "7"], "Two steps: add the pages he read, then subtract from 100.", "45 + 38 = 83 pages read. 100 − 83 = 17 pages left."),
    Q("mw7", "m-word", "h", "A ticket costs $8. How much do 4 tickets cost?", ["$32", "$12", "$24", "$36"], "4 groups of $8.", "4 × $8 = $32."),
    Q("mw8", "m-word", "h", "Rita had 50 beads. She used 18 for a necklace and 12 for a bracelet. How many beads are left?", ["20", "32", "30", "38"], "Two steps: how many did she use in all?", "18 + 12 = 30 used. 50 − 30 = 20 left."),
    Q("mw9", "m-word", "h", "Ali has 3 bags with 9 apples in each bag. Which number sentence finds how many apples in all?", ["3 × 9 = ?", "3 + 9 = ?", "9 − 3 = ?", "9 ÷ 3 = ?"], "Equal groups…", "3 equal groups of 9 is 3 × 9.")
  ]);
})(typeof window !== "undefined" ? window : this);
