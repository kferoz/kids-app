/* ============================================================
   Scout's Test Trek: Science + Social Studies items (Phase 4)
   ------------------------------------------------------------
   Original questions; mc4 and pic, right answer first (a: 0).
   Pictures: map (grid + compass + key), cycle, timeline, thermo,
   bar (js/svg.js). Each alt says everything the picture shows.
   ============================================================ */
(function (root) {
  "use strict";
  var IP = root.IP || require("./data.js");
  function Q(id, sub, skill, d, q, o, hint, why) { return { id: id, sub: sub, skill: skill, d: d, fmt: "mc4", q: q, o: o, a: 0, hint: hint, why: why }; }
  function P(id, sub, skill, d, q, svg, alt, o, hint, why) { return { id: id, sub: sub, skill: skill, d: d, fmt: "pic", q: q, svg: svg, alt: alt, o: o, a: 0, hint: hint, why: why }; }
  function S(id, skill, d, q, o, hint, why) { return Q(id, "science", skill, d, q, o, hint, why); }
  function SP(id, skill, d, q, svg, alt, o, hint, why) { return P(id, "science", skill, d, q, svg, alt, o, hint, why); }
  function H(id, skill, d, q, o, hint, why) { return Q(id, "social", skill, d, q, o, hint, why); }
  function HP(id, skill, d, q, svg, alt, o, hint, why) { return P(id, "social", skill, d, q, svg, alt, o, hint, why); }

  var PLANT = { k: "cycle", stages: [["🌰", "seed"], ["🌱", "sprout"], ["🌿", "young plant"], ["🌼", "flowering plant"]] };
  var PLANT_ALT = "A life cycle with arrows going around: seed, then sprout, then young plant, then flowering plant, then back to seed.";
  var WATER = { k: "cycle", stages: [["☀️", "evaporation"], ["☁️", "condensation"], ["🌧️", "precipitation"], ["🌊", "collection"]] };
  var WATER_ALT = "The water cycle with arrows going around: evaporation, then condensation (clouds), then precipitation (rain), then collection (oceans and lakes), then evaporation again.";
  var PLANTS = { k: "bar", title: "Plant Height After 2 Weeks (cm)", bars: [["Sunny", 8], ["Shady", 5], ["Dark", 2]], max: 8, step: 2 };
  var PLANTS_ALT = "Bar graph, Plant Height After 2 Weeks in centimeters: sunny window 8, shady porch 5, dark closet 2.";
  var TOWN = { k: "map", cols: 4, rows: 4, places: [[0, 0, "🏫"], [3, 0, "🏥"], [2, 1, "🏪"], [1, 2, "🌳"], [0, 3, "🚒"], [3, 3, "🏠"]],
    key: [["🏫", "school"], ["🏥", "hospital"], ["🏪", "store"], ["🌳", "park"], ["🚒", "fire station"], ["🏠", "home"]] };
  var TOWN_ALT = "A town map with columns A to D across and rows 1 to 4 down. North is up. School in A1, hospital in D1, store in C2, park in B3, fire station in A4, home in D4.";
  var MIA = { k: "timeline", events: [[2015, "Mia is born"], [2018, "preschool"], [2021, "rides a bike"], [2024, "3rd grade"]] };
  var MIA_ALT = "A timeline of Mia's life: 2015 Mia is born, 2018 starts preschool, 2021 learns to ride a bike, 2024 starts 3rd grade.";

  IP.addItems([
    /* ================= SCIENCE ================= */
    /* life science */
    S("sl1", "sc-life", "e", "What do plants need to make their own food?", ["sunlight", "sand", "rocks", "snow"], "Plants use energy from the sky.", "Plants use sunlight, water and air to make their own food."),
    SP("sl2", "sc-life", "e", "In this life cycle, what comes right after the sprout?", PLANT, PLANT_ALT, ["young plant", "seed", "flowering plant", "sprout"], "Follow the arrow from the sprout.", "Seed → sprout → young plant → flowering plant."),
    S("sl3", "sc-life", "e", "Which body part helps a fish breathe underwater?", ["gills", "fins", "scales", "tail"], "It is on the side of the fish's head.", "Gills take oxygen out of the water so the fish can breathe."),
    S("sl4", "sc-life", "m", "A polar bear has thick fur and a layer of fat. How do these help it?", ["They keep it warm", "They help it see at night", "They make it fly", "They help it hide in trees"], "Think about where polar bears live.", "Thick fur and fat keep a polar bear warm in the icy Arctic."),
    S("sl5", "sc-life", "m", "Which animal is a mammal?", ["whale", "shark", "frog", "eagle"], "Mammals breathe air and feed their babies milk.", "A whale breathes air and feeds its babies milk, so it is a mammal. A shark is a fish."),
    S("sl6", "sc-life", "m", "What do the roots of a plant do?", ["take in water from the soil", "make seeds", "catch sunlight", "make flowers"], "Roots are under the ground.", "Roots hold the plant in the soil and take in water."),
    S("sl7", "sc-life", "h", "A frog starts life as an egg. What does it become next?", ["a tadpole", "an adult frog", "a caterpillar", "a chick"], "It swims and has a tail at first.", "A frog's egg hatches into a tadpole, which later grows legs."),
    S("sl8", "sc-life", "h", "In the food chain grass → rabbit → fox, what would happen to the foxes if all the grass died?", ["They would have less food", "They would have more food", "Nothing would change", "They would start eating grass"], "What would happen to the rabbits first?", "No grass means fewer rabbits, so the foxes would have less food."),

    /* earth & space */
    S("se1", "sc-earth", "e", "What causes day and night?", ["Earth spinning", "The Moon moving", "Clouds covering the Sun", "The Sun turning off"], "Earth turns all the way around once a day.", "As Earth spins, our side faces the Sun (day) and then faces away (night)."),
    SP("se2", "sc-earth", "e", "What temperature does the thermometer show?", { k: "thermo", v: 80, min: 0, max: 100, step: 10, unit: "°F" }, "A thermometer marked from 0 to 100 degrees Fahrenheit. The red line stops at 80.", ["80°F", "70°F", "90°F", "8°F"], "Find where the red line stops.", "The red line stops at the 80 mark: 80°F."),
    S("se3", "sc-earth", "m", "A puddle dries up on a sunny day. Where does the water go?", ["into the air as water vapor", "up to the Sun", "into a cloud right away as ice", "nowhere, it is gone forever"], "Heat turns liquid water into a gas.", "The Sun's heat makes the water evaporate into the air as water vapor."),
    S("se4", "sc-earth", "m", "Which tool measures how much rain falls?", ["a rain gauge", "a thermometer", "a magnet", "a scale"], "Its name has rain in it.", "A rain gauge collects rain so you can measure it."),
    SP("se5", "sc-earth", "m", "What will most likely happen to a puddle at this temperature?", { k: "thermo", v: 20, min: 0, max: 100, step: 10, unit: "°F" }, "A thermometer marked from 0 to 100 degrees Fahrenheit. The red line stops at 20.", ["It will freeze", "It will boil", "It will get warm", "It will turn green"], "Water freezes at 32°F.", "20°F is colder than 32°F, so the puddle will freeze."),
    S("se6", "sc-earth", "m", "What is the closest star to Earth?", ["the Sun", "the Moon", "Mars", "the North Star"], "It gives us daylight.", "The Sun is a star, and it is the closest one to Earth. The Moon is not a star."),
    SP("se7", "sc-earth", "h", "In the water cycle, what happens right after clouds form?", WATER, WATER_ALT, ["Rain or snow falls", "Water evaporates", "The Sun shines", "Rivers freeze"], "Follow the arrow from the cloud.", "After condensation (clouds) comes precipitation: rain or snow falls."),
    S("se8", "sc-earth", "h", "A dinosaur footprint is found in rock. What is it called?", ["a fossil", "a mineral", "a crystal", "a volcano"], "It shows a living thing from long ago.", "A fossil is a trace of a living thing from long ago, kept in rock."),
    S("se9", "sc-earth", "h", "Why does the Moon seem to change shape during a month?", ["We see different parts of its sunlit side", "Clouds cover parts of it", "It shrinks and grows", "Someone paints it"], "The Moon has no light of its own.", "The Sun lights half the Moon. As it moves around Earth, we see more or less of that lit half."),

    /* physical science */
    S("sp1", "sc-phys", "e", "Which of these is a solid?", ["a rock", "milk", "steam", "juice"], "A solid keeps its own shape.", "A rock keeps its shape. Milk and juice are liquids, and steam is a gas."),
    S("sp2", "sc-phys", "e", "When you kick a ball, you give it a…", ["push", "pull", "magnet", "sound"], "Your foot moves the ball AWAY.", "A kick pushes the ball away from you."),
    S("sp3", "sc-phys", "m", "What happens to an ice cube left in a warm room?", ["It melts into water", "It turns into rock", "It gets bigger", "It stays the same"], "Heat changes solids.", "Heat melts the solid ice into liquid water."),
    S("sp4", "sc-phys", "m", "Which object would a magnet pick up?", ["a steel paper clip", "a wooden spoon", "a plastic cup", "a rubber band"], "Magnets pull on some metals.", "Magnets attract iron and steel, like a steel paper clip."),
    S("sp5", "sc-phys", "m", "On which surface would a toy car slow down the MOST?", ["a thick carpet", "smooth ice", "a glass table", "a shiny floor"], "Rough surfaces rub more.", "A thick carpet is rough, so it slows the car most (friction)."),
    S("sp6", "sc-phys", "h", "Water boils and turns into steam. Steam is a…", ["gas", "solid", "liquid", "metal"], "It floats up into the air.", "Steam is water as a gas."),
    S("sp7", "sc-phys", "h", "How is sound made?", ["by something vibrating", "by light shining", "by a magnet pulling", "by cold air"], "Touch your throat while you hum.", "Sound comes from vibrations: things shaking back and forth very fast."),
    S("sp8", "sc-phys", "h", "Two kids push a box from opposite sides with the SAME force. What happens?", ["The box does not move", "The box moves left", "The box flies up", "The box moves very fast"], "Equal pushes from both sides…", "Equal pushes cancel out, so the box stays still."),

    /* science thinking */
    S("si1", "sc-inquiry", "e", "Which tool would you use to see a tiny bug up close?", ["a magnifying glass", "a thermometer", "a ruler", "a scale"], "It makes things look bigger.", "A magnifying glass makes small things look bigger."),
    S("si2", "sc-inquiry", "e", "Which tool measures how heavy something is?", ["a scale", "a ruler", "a clock", "a thermometer"], "You stand on one at the doctor's office.", "A scale measures weight."),
    S("si3", "sc-inquiry", "m", "Mia wants to know if plants grow better in sunlight. Which is a fair test?", ["Same plants, same water; one in sun, one in shade", "Different plants with different water", "One plant in the sun only", "Different soil, water and light"], "Change only ONE thing.", "A fair test changes only the light and keeps everything else the same."),
    SP("si4", "sc-inquiry", "m", "What does this data show?", PLANTS, PLANTS_ALT, ["The plant in the sun grew tallest", "The plant in the dark grew tallest", "All the plants grew the same", "Plants do not need light"], "Find the tallest bar.", "The sunny plant grew 8 cm, the most. More light helped it grow."),
    S("si5", "sc-inquiry", "m", "Before an experiment, you guess what will happen. This is called a…", ["prediction", "result", "measurement", "label"], "Pre- means before.", "A prediction is a guess you make before you test."),
    S("si6", "sc-inquiry", "h", "Sam tests which ball bounces highest. What should he keep the SAME for every ball?", ["the height he drops it from", "the kind of ball", "the answer he wants", "the number of balls he owns"], "He is testing the balls, so what else must not change?", "Dropping each ball from the same height makes it a fair test."),
    SP("si7", "sc-inquiry", "h", "At 8:00 the pond water was 50°F. At noon it showed this. How much warmer was it at noon?", { k: "thermo", v: 70, min: 0, max: 100, step: 10, unit: "°F" }, "A thermometer marked from 0 to 100 degrees Fahrenheit. The red line stops at 70.", ["20 degrees", "70 degrees", "10 degrees", "120 degrees"], "Read the thermometer, then subtract 50.", "Noon was 70°F. 70 − 50 = 20 degrees warmer."),
    S("si8", "sc-inquiry", "h", "Why do scientists do an experiment more than once?", ["To make sure the results are right", "To use more supplies", "To make it take longer", "To change the question"], "One try could be a fluke.", "Repeating a test checks that the results come out the same each time."),

    /* ================= SOCIAL STUDIES ================= */
    /* maps & globes */
    HP("hm1", "ss-maps", "e", "What does the 🏥 stand for on this map?", TOWN, TOWN_ALT, ["hospital", "school", "park", "store"], "Look in the key.", "The key shows 🏥 means hospital."),
    HP("hm2", "ss-maps", "e", "In which square is the school?", TOWN, TOWN_ALT, ["A1", "D1", "A4", "B3"], "Find the letter on top and the number on the side.", "The school is in column A, row 1: A1."),
    HP("hm3", "ss-maps", "m", "Which place is in square C2?", TOWN, TOWN_ALT, ["store", "park", "home", "hospital"], "Go across to C, then down to 2.", "Column C, row 2 has the 🏪 store."),
    HP("hm4", "ss-maps", "m", "Which place is straight SOUTH of the school?", TOWN, TOWN_ALT, ["fire station", "hospital", "park", "home"], "South is down on this map.", "Go down from the school in column A: the fire station is in A4."),
    HP("hm5", "ss-maps", "h", "You walk from the hospital straight to your home. Which way do you go?", TOWN, TOWN_ALT, ["south", "north", "east", "west"], "The hospital is D1 and home is D4.", "D1 to D4 goes down the map, which is south."),
    HP("hm6", "ss-maps", "h", "Which place is straight EAST of the fire station?", TOWN, TOWN_ALT, ["home", "school", "hospital", "store"], "East is to the right. Stay in row 4.", "Go right along row 4 from the fire station (A4): home is in D4."),
    H("hm7", "ss-maps", "e", "On a map, what does the key (legend) tell you?", ["what the symbols mean", "how old the map is", "who made the map", "what time it is"], "Look at the little pictures in the box.", "The key tells what each symbol on the map stands for."),
    H("hm8", "ss-maps", "m", "A globe is a model of…", ["Earth", "the Moon", "the Sun", "a city"], "It is round and shows oceans and land.", "A globe is a round model of Earth."),
    H("hm9", "ss-maps", "h", "Which is the LARGEST?", ["a continent", "a country", "a state", "a city"], "Which one holds all the others?", "A continent holds countries, a country holds states, and a state holds cities."),

    /* communities */
    H("hc1", "ss-community", "e", "Which community helper puts out fires?", ["firefighter", "mail carrier", "dentist", "chef"], "They ride a big red truck.", "Firefighters put out fires and keep people safe."),
    H("hc2", "ss-community", "e", "Who delivers letters and packages?", ["a mail carrier", "a pilot", "a librarian", "a nurse"], "They bring things to your mailbox.", "A mail carrier delivers letters and packages."),
    H("hc3", "ss-community", "e", "A place with many farms and lots of open land is called…", ["a rural area", "a city", "a suburb", "downtown"], "Lots of space, few buildings.", "Rural areas have farms and open land."),
    H("hc4", "ss-community", "m", "Why did many cities grow up next to rivers?", ["People needed water to drink and travel", "Rivers are noisy", "Rivers stop all the rain", "Fish build houses there"], "What do people need every day?", "Rivers give water for drinking and farming, and boats can travel on them."),
    H("hc5", "ss-community", "m", "Which is a way people change their environment?", ["building a bridge over a river", "watching a sunset", "feeling the wind", "seeing a rainbow"], "Which one makes something new?", "Building a bridge changes the land so people can cross the river."),
    H("hc6", "ss-community", "m", "A suburb is…", ["a neighborhood near a big city", "a farm far away", "the middle of a big city", "a kind of boat"], "Sub- can mean near or under.", "A suburb is a place where people live near a big city."),
    H("hc7", "ss-community", "h", "People in a cold, snowy town would most likely need…", ["warm coats and snowplows", "swimsuits all year", "fans in every room", "sunscreen every day in January"], "Think about the weather there.", "Cold, snowy places need warm coats and snowplows to clear roads."),
    H("hc8", "ss-community", "h", "How do people in a community depend on each other?", ["Farmers grow food and stores sell it to families", "Everyone grows all their own food", "Nobody ever needs help", "Each family lives all alone"], "Who helps get food to your table?", "Farmers, truck drivers and stores all work together so families get food."),

    /* rules & citizens */
    H("hv1", "ss-civics", "e", "Why do schools have rules?", ["To keep everyone safe and be fair", "To make kids sad", "To make the day longer", "So teachers can play games"], "What would happen with no rules?", "Rules keep everyone safe and make things fair."),
    H("hv2", "ss-civics", "e", "Who is the leader of the United States?", ["the president", "the mayor", "the governor", "the principal"], "This leader works in the White House.", "The president leads the whole country."),
    H("hv3", "ss-civics", "m", "Who is the leader of a city or town?", ["the mayor", "the president", "the governor", "the judge"], "This leader runs the town hall.", "A mayor leads a city or town."),
    H("hv4", "ss-civics", "m", "Who leads a state?", ["the governor", "the mayor", "the president", "the sheriff"], "Mayor → town, ??? → state, president → country.", "A governor leads a state."),
    H("hv5", "ss-civics", "m", "Which is something a good citizen does?", ["picks up litter in the park", "breaks the rules", "ignores neighbors who need help", "draws on walls"], "Which one helps the community?", "Picking up litter helps keep the community clean for everyone."),
    H("hv6", "ss-civics", "h", "When citizens vote, they…", ["choose leaders or decide on laws", "pay for groceries", "go to school", "build roads"], "Voting is how people make choices together.", "Voting lets citizens choose their leaders and decide on laws."),
    H("hv7", "ss-civics", "h", "What is a law?", ["a rule everyone in a place must follow", "a game", "a kind of map", "a holiday"], "It is like a rule, but for a whole town or country.", "A law is a rule that everyone in a community, state or country must follow."),
    H("hv8", "ss-civics", "h", "A town wants a new park. What is a fair way to choose where it goes?", ["Let the citizens vote", "Let one person choose", "Flip a coin without asking anyone", "Never build it"], "Fair means everyone gets a say.", "Voting gives every citizen a voice."),

    /* money & jobs */
    H("he1", "ss-econ", "e", "Which is a NEED?", ["water", "a video game", "a toy car", "candy"], "You cannot live without it.", "Everyone needs water to live. The others are wants."),
    H("he2", "ss-econ", "e", "Which is a WANT?", ["a new bike", "food", "a home", "a winter coat"], "Nice to have, but you can live without it.", "A new bike is nice, but you do not need it to live."),
    H("he3", "ss-econ", "m", "A dentist cleans your teeth. Is that a good or a service?", ["a service", "a good", "a need", "a tax"], "Is it a thing you hold, or work done for you?", "Cleaning teeth is work done for you, so it is a service."),
    H("he4", "ss-econ", "m", "Which is a good?", ["a loaf of bread", "a haircut", "a doctor's checkup", "a car wash"], "A good is a thing you can hold.", "Bread is a thing you buy and hold. The others are services."),
    H("he5", "ss-econ", "m", "Lily puts $2 in her piggy bank every week. What is she doing?", ["saving", "spending", "borrowing", "trading"], "She keeps the money for later.", "Keeping money to use later is saving."),
    H("he6", "ss-econ", "h", "Tom has $5. He wants a $3 ball and a $4 kite. What must he do?", ["choose one of them", "buy both", "get both for free", "never buy anything"], "Add the prices. Is it more than $5?", "$3 + $4 = $7, which is more than $5, so Tom must choose one."),
    H("he7", "ss-econ", "h", "People who make goods or give services are called…", ["producers", "consumers", "voters", "citizens"], "They PRODUCE things.", "Producers make goods or give services."),
    H("he8", "ss-econ", "h", "When you buy a snack at the store, you are a…", ["consumer", "producer", "mayor", "banker"], "You use up what you buy.", "A consumer buys and uses goods and services."),

    /* long ago & today */
    H("hh1", "ss-history", "e", "Long ago, before electric lights, how did people light their homes?", ["with candles and oil lamps", "with light bulbs", "with flashlights", "with TV screens"], "No electricity…", "Before electric lights, people used candles and oil lamps."),
    H("hh2", "ss-history", "e", "Which is from long ago?", ["a horse and wagon", "a tablet", "a smartphone", "an electric car"], "Which one did people use before cars?", "People traveled by horse and wagon long ago."),
    HP("hh3", "ss-history", "m", "What happened FIRST on Mia's timeline?", MIA, MIA_ALT, ["Mia was born", "Mia started preschool", "Mia learned to ride a bike", "Mia started 3rd grade"], "The oldest event is on the left.", "2015, when Mia was born, comes first."),
    HP("hh4", "ss-history", "m", "What happened in 2021?", MIA, MIA_ALT, ["Mia learned to ride a bike", "Mia was born", "Mia started preschool", "Mia started 3rd grade"], "Find 2021 on the timeline.", "In 2021 Mia learned to ride a bike."),
    H("hh5", "ss-history", "m", "Long ago, people sent messages by writing letters. Today, many people also…", ["send emails and text messages", "only use carrier pigeons", "never send messages", "write on cave walls"], "Think about phones and computers.", "Today people also send emails and texts."),
    HP("hh6", "ss-history", "h", "How many years passed from preschool to 3rd grade?", MIA, MIA_ALT, ["6 years", "3 years", "9 years", "4 years"], "Subtract the years: 2024 − 2018.", "2024 − 2018 = 6 years."),
    H("hh7", "ss-history", "h", "Which tells us most about a child's life in 1900?", ["a diary written by a child in 1900", "a new cartoon about pirates", "a made-up story about castles", "a video game about space"], "Who was really there?", "A diary written at the time tells what life was really like."),
    H("hh8", "ss-history", "h", "What is the SAME for kids long ago and today?", ["They play games with friends", "They use tablets", "They ride in cars", "They watch TV"], "Which one did kids do even before electricity?", "Kids have always played games with friends.")
  ]);
})(typeof window !== "undefined" ? window : this);
