/* Unit 3 content for the Life Cycle Lab: the JSON from "Unit3 Science Content.json", unchanged.
   A .js wrapper (not .json) because fetch() cannot read files on file:// pages.
   Schema and rules: validate() in ../js/logic.js. Next unit: copy this file, see ../README.md. */
(typeof module !== "undefined" ? module.exports : (window.LIFELAB_UNITS = window.LIFELAB_UNITS || {})).unit3 = {
  "unit": "Unit 3 Unit Review: Life Cycles, Traits and Survival",
  "cards": [
    ["🔄","Life Cycles","All organisms go through similar stages: birth, growth, reproduction and death. Reproduction makes the life cycle a PATTERN because it repeats.","Reproduction is the repeat button!"],
    ["🌱","Plant Life Cycle","Seed, then young plant, then adult plant, then reproduction (new seeds), then death. Germination is when a seed starts to grow.","A dandelion's fluffy seeds fly like tiny parachutes."],
    ["🐱","Plants and Cats","A plant and a cat both go through birth, growth, reproduction and death. Different organisms, similar pattern.","Even a cat and a cactus share a pattern."],
    ["🐺","Living in a Group","In the table, a hyena in a group lived 12 years but alone only 1. An ant in a group lived 15 years but alone only 2 weeks. Groups hunt and work together to survive.","Teamwork makes the dream work!"],
    ["🔍","Classify","To classify means to sort things into groups by their features. A moose has a long face, big ears and a large body. It does not have stripes.","Moose are big. Zebras wear stripes."],
    ["🧬","Traits","A trait is a feature an organism has, like hair color or eye color. Offspring inherit traits from their parents.","You didn't pick your freckles. They picked you."],
    ["👪","Why Siblings Look Different","Siblings get a different mix of traits from each parent. That is why child A and child B can look so different.","Same parents, different mix."],
    ["🦓","Zebra Stripes","Stripes help a zebra confuse its predators and stay safe. A zebra with no stripes would have a lower chance of survival.","A zebra without stripes is just a confused horse."],
    ["🧱","Claim, Evidence, Reasoning","A CLAIM is what you say is true. EVIDENCE is facts from a table or pictures. REASONING explains WHY the evidence supports the claim. Use the word because.","Claim it, prove it, explain it."],
    ["🌼","Dandelion","An adult dandelion makes seeds (reproduction) and later dies. The seeds start new plants, so the life cycle repeats.","Make a wish, start a new life cycle!"]
  ],
  "vocab": [
    ["Organism","A living thing"],
    ["Life cycle","The stages an organism goes through"],
    ["Reproduction","Making new organisms"],
    ["Trait","A feature an organism has"],
    ["Inherit","Get a trait from a parent"],
    ["Offspring","The young of parents"],
    ["Classify","Sort into groups by features"],
    ["Predator","An animal that hunts others"]
  ],
  "main": [
    {"q":"All organisms go through similar stages in their life cycles. Which stage makes a life cycle a pattern?","good":["Reproduction"],"bad":["Birth","Growth","Death"],"hint":"Which stage makes new organisms so the cycle can repeat?","alts":["What stage lets a life cycle repeat again and again?","Which stage starts a brand new cycle?"]},
    {"q":"Why is reproduction important to a life cycle?","good":["It makes new organisms, so the cycle repeats"],"bad":["It makes organisms stop growing","It ends the pattern"],"hint":"A pattern is something that repeats.","alts":["Without which stage would a life cycle not repeat? Pick the reason.","What does reproduction do for a life cycle?"]},
    {"q":"What is a pattern?","good":["Something that repeats"],"bad":["Something that happens only once","A kind of food"],"hint":"Think of stripes, or a song chorus.","alts":["Which sentence tells what a pattern is?"]},
    {"q":"What is an organism?","good":["A living thing"],"bad":["A rock","A cloud"],"hint":"Plants and animals are both...","alts":["Which one is an organism?","Plants, cats and zebras are all called what?"]},
    {"q":"What does classify mean?","good":["Sort things into groups by their features"],"bad":["Make a brand new animal","Tell a funny joke"],"hint":"Sorting socks by color is a kind of this.","alts":["When scientists classify animals, what are they doing?"]},
    {"q":"Which TWO features help you classify an animal as a moose?","good":["A long face","A large body"],"bad":["Black and white stripes","A very tiny body"],"hint":"Moose are BIG and have long faces.","alts":["Choose TWO features of a moose.","Pick TWO clues that say moose."]},
    {"q":"What is a trait?","good":["A feature an organism has, like hair color"],"bad":["A kind of food","A stage of a life cycle"],"hint":"Eye color and hair color are examples.","alts":["Which one is an example of the word trait? Pick the meaning.","Freckles and curly hair are what?"]},
    {"q":"Why can siblings with the same parents look so different?","good":["They get a different mix of traits from each parent"],"bad":["They eat different foods","They have different parents"],"hint":"Each child gets a different mix of mom and dad traits.","alts":["Child A and child B are siblings. Why do they look different?","Brothers and sisters can look different because..."]},
    {"q":"Why do stripes help a zebra survive?","good":["Stripes confuse predators"],"bad":["Stripes make zebras run faster","Stripes make zebras taller"],"hint":"Predators have a hard time picking out one zebra.","alts":["How do a zebra's stripes keep it safe?"]},
    {"q":"What is likely true about a zebra WITHOUT stripes?","good":["It has a lower chance of survival"],"bad":["It can never be seen by predators","It will live forever"],"hint":"Remember what stripes do for zebras.","alts":["Compare a zebra with no stripes to one with stripes. What is the best argument?"]},
    {"q":"A dandelion is an adult plant. Which TWO stages may come next?","good":["Reproduction","Death"],"bad":["Germination","Being a seed again right away"],"hint":"The fluffy seeds are blowing away!","alts":["The adult dandelion has fluffy seeds. Choose TWO stages that come next."]},
    {"q":"Which stage comes FIRST in a plant's life cycle?","good":["Seed"],"bad":["Death","Reproduction","Adult plant"],"hint":"Everything starts small.","alts":["A plant begins its life cycle as a...?"]},
    {"q":"What happens in germination?","good":["A seed starts to grow into a young plant"],"bad":["A plant dies","A plant makes new seeds"],"hint":"Germination means a seed wakes up and sprouts.","alts":["Which sentence describes germination?"]},
    {"q":"How are a plant's life cycle and a cat's life cycle similar?","good":["Both have birth, growth, reproduction and death"],"bad":["Both start as seeds","Both never die"],"hint":"Both follow the same pattern of stages.","alts":["Which sentence shows what plants and cats have in common?","A cat and a dandelion share which pattern?"]}
  ],
  "data": [
    {"q":"Look at the table. How long does one hyena living in a group live?","good":["12 years"],"bad":["1 year","15 years"],"hint":"Find the hyena in a group row.","alts":["Table time! What is the life span of one hyena in a group?"],"vis":"lifespan","say":"Table. One hyena living in a group: 12 years. One hyena living alone: 1 year. One black garden ant living in a group: 15 years. One black garden ant living alone: 2 weeks."},
    {"q":"Look at the table. How long does one hyena living ALONE live?","good":["1 year"],"bad":["12 years","2 weeks"],"hint":"Find the hyena living alone row.","vis":"lifespan","say":"Table. One hyena living in a group: 12 years. One hyena living alone: 1 year. One black garden ant living in a group: 15 years. One black garden ant living alone: 2 weeks."},
    {"q":"Which organism in the table lives the LONGEST?","good":["A black garden ant living in a group"],"bad":["A hyena living in a group","A hyena living alone","A black garden ant living alone"],"hint":"Look for the biggest number of years.","alts":["Look at the table. Who has the longest life?"],"vis":"lifespan","say":"Table. One hyena living in a group: 12 years. One hyena living alone: 1 year. One black garden ant living in a group: 15 years. One black garden ant living alone: 2 weeks."},
    {"q":"What causes hyenas living in a group to live longer than hyenas living alone?","good":["They hunt more effectively by working together"],"bad":["Hyenas alone get more food","Hyenas in groups sleep all day"],"hint":"Teamwork helps them survive.","alts":["Why does the hyena in a group live 12 years but the one alone only 1 year?"],"vis":"lifespan","say":"Table. One hyena living in a group: 12 years. One hyena living alone: 1 year. One black garden ant living in a group: 15 years. One black garden ant living alone: 2 weeks."},
    {"q":"A black garden ant alone lives about 2 weeks. In a group it lives 15 years. What does this show?","good":["Living in a group helps ants survive"],"bad":["Ants live longer alone","Group size does not matter"],"hint":"Compare the two numbers.","alts":["What can you tell from the ant data in the table?"],"vis":"lifespan","say":"Table. One hyena living in a group: 12 years. One hyena living alone: 1 year. One black garden ant living in a group: 15 years. One black garden ant living alone: 2 weeks."}
  ],
  "bonus": [
    {"q":"A bird hatches, grows, lays eggs and later dies. What does this show?","good":["A life cycle pattern"],"bad":["A one-time event","A trait"],"hint":"The stages can start over with the new eggs."},
    {"q":"A puppy has floppy ears just like its mother. What are floppy ears?","good":["An inherited trait"],"bad":["A stage of life","A predator"],"hint":"Inherited means it came from a parent."},
    {"q":"A kitten gets bigger and bigger. Which stage is this?","good":["Growth"],"bad":["Death","Reproduction"],"hint":"Getting bigger!"},
    {"q":"Which TWO are stages in a life cycle?","good":["Reproduction","Growth"],"bad":["Stripes","Antlers"],"hint":"Birth, growth, reproduction, death."},
    {"q":"Which TWO are organisms?","good":["A cat","A dandelion"],"bad":["A rock","A cloud"],"hint":"Organisms are living things."},
    {"q":"Two brothers have the same parents, but one has curly hair and one has straight hair. Why?","good":["They inherited different traits"],"bad":["They use different shampoo","They live in different houses"],"hint":"Think about traits from mom and dad."},
    {"q":"Dad has curly hair and mom has straight hair. What could a child have?","good":["Hair like dad, hair like mom, or a mix"],"bad":["Only feathers","Hair that cannot look like either parent"],"hint":"Children get a mix of traits."},
    {"q":"Why might a pack of animals survive better than one animal alone?","good":["They can hunt and work together"],"bad":["They never need food","They never get tired"],"hint":"Remember the hyenas."},
    {"q":"A seed lands in soil and starts to sprout. Which stage is this?","good":["Germination"],"bad":["Death","Reproduction"],"hint":"A seed wakes up."},
    {"q":"A third sibling has dark wavy hair. What would be the best EVIDENCE for this claim?","good":["Mom and dad have traits, like dark hair and wavy hair, that could be mixed"],"bad":["Because I said so","Because the child is nice"],"hint":"Evidence comes from the pictures and facts."}
  ],
  "tf": [
    {"q":"True or false? Reproduction makes a life cycle a pattern.","good":["True"],"bad":["False"],"hint":"It makes the cycle repeat."},
    {"q":"True or false? All organisms go through similar stages in their life cycles.","good":["True"],"bad":["False"],"hint":"Birth, growth, reproduction, death."},
    {"q":"True or false? A zebra without stripes has a better chance to survive.","good":["False"],"bad":["True"],"hint":"Stripes confuse predators."},
    {"q":"True or false? Siblings always look exactly the same.","good":["False"],"bad":["True"],"hint":"Different mix of traits."},
    {"q":"True or false? A pattern is something that happens only once.","good":["False"],"bad":["True"],"hint":"Patterns repeat."},
    {"q":"True or false? A hyena living in a group lived longer in the table.","good":["True"],"bad":["False"],"hint":"12 years vs 1 year."},
    {"q":"True or false? Moose have black and white stripes.","good":["False"],"bad":["True"],"hint":"That is a zebra!"},
    {"q":"True or false? Plants and cats both have a life cycle.","good":["True"],"bad":["False"],"hint":"All organisms do."},
    {"q":"True or false? Germination is when a seed starts to grow.","good":["True"],"bad":["False"],"hint":"The seed sprouts."},
    {"q":"True or false? Children inherit traits from their parents.","good":["True"],"bad":["False"],"hint":"Mom and dad pass on traits."}
  ],
  "blank": [
    {"q":"Reproduction makes a life cycle a ____.","good":["pattern"],"bad":["problem","stripe"],"hint":"It repeats."},
    {"q":"A hyena living in a ____ lives longer than one living alone.","good":["group"],"bad":["hurry","river"],"hint":"Teamwork."},
    {"q":"To ____ means to sort things into groups by their features.","good":["classify"],"bad":["germinate","reproduce"],"hint":"Starts with C."},
    {"q":"Siblings can look different because they inherit different ____ from each parent.","good":["traits"],"bad":["stripes","seeds"],"hint":"Hair color, eye color..."},
    {"q":"Stripes help a zebra confuse its ____.","good":["predators"],"bad":["parents","plants"],"hint":"They hunt zebras."},
    {"q":"A seed starts to grow into a young plant in ____.","good":["germination"],"bad":["classification","reproduction"],"hint":"A long word starting with G."},
    {"q":"All living things are called ____.","good":["organisms"],"bad":["patterns","predators"],"hint":"Starts with O."},
    {"q":"A plant and a cat both go through birth, growth, reproduction and ____.","good":["death"],"bad":["germination","stripes"],"hint":"The last stage."}
  ],
  "keyword": [
    {"q":"What does inherit mean?","good":["To get a trait from your parents"],"bad":["To buy a trait at a store","To learn a trait in class"],"hint":"Passed down."},
    {"q":"What are offspring?","good":["The young of parents"],"bad":["The oldest animals","Plant roots"],"hint":"Babies and young ones."},
    {"q":"What is a predator?","good":["An animal that hunts other animals"],"bad":["A plant that makes seeds","An animal that sleeps all day"],"hint":"It hunts."},
    {"q":"What is a claim?","good":["A statement you say is true and then support"],"bad":["A kind of food","A stage of life"],"hint":"What you say."},
    {"q":"What is evidence?","good":["Facts or observations that support your claim"],"bad":["A funny joke","A guess with no proof"],"hint":"It comes from images, tables and facts."},
    {"q":"What is reasoning?","good":["Explaining WHY the evidence supports your claim"],"bad":["Copying a friend","Skipping the question"],"hint":"The because part."},
    {"q":"What is an adult plant able to do?","good":["Reproduce by making seeds"],"bad":["Go back to being a seed","Walk away"],"hint":"Dandelion fluff!"},
    {"q":"Which word means the number of years something lives?","good":["Life span"],"bad":["Pattern","Trait"],"hint":"Look at the table title: Length of ___."},
    {"q":"A model of a life cycle shows what?","good":["The stages in order"],"bad":["Only the last stage","Only one stage"],"hint":"Seed to young plant to adult plant to ..."},
    {"q":"What does survive mean?","good":["To stay alive"],"bad":["To go to sleep","To get bigger"],"hint":"Staying alive!"}
  ],
  "arguments": [
    {"title":"Zebra stripes","steps":[{"label":"CLAIM","q":"What is the best CLAIM? (A claim is what you say is true.)","good":["A zebra without stripes has a lower chance of survival."],"bad":["A zebra without stripes survives better.","Stripes do not matter at all."],"hint":"A claim answers the question."},{"label":"EVIDENCE","q":"What is the best EVIDENCE? (Facts from the unit, a table or the pictures.)","good":["Stripes help confuse predators and keep a zebra safe."],"bad":["Zebras like to eat grass.","Zebras live in Africa."],"hint":"Evidence is a fact you can point to."},{"label":"REASONING","q":"What is the best REASONING? (Say WHY the evidence supports the claim.)","good":["Predators would be less confused, so it would be easier to catch a zebra with no stripes."],"bad":["Zebras without stripes would be faster."],"hint":"Use the word because."}]},
    {"title":"Group living","steps":[{"label":"CLAIM","q":"What is the best CLAIM? (A claim is what you say is true.)","good":["Hyenas that live in a group live longer than hyenas that live alone."],"bad":["Hyenas that live alone live longer.","Hyenas do not need food."],"hint":"A claim answers the question."},{"label":"EVIDENCE","q":"What is the best EVIDENCE? (Facts from the unit, a table or the pictures.)","good":["The table shows 12 years in a group and 1 year alone."],"bad":["The table shows hyenas are fun.","Hyenas have a long face."],"hint":"Evidence is a fact you can point to."},{"label":"REASONING","q":"What is the best REASONING? (Say WHY the evidence supports the claim.)","good":["Working together helps them hunt more effectively, so they survive longer."],"bad":["Hyenas alone are always bigger."],"hint":"Use the word because."}]},
    {"title":"Siblings","steps":[{"label":"CLAIM","q":"What is the best CLAIM? (A claim is what you say is true.)","good":["Siblings can look different from each other."],"bad":["Siblings always look exactly alike.","Siblings have different parents."],"hint":"A claim answers the question."},{"label":"EVIDENCE","q":"What is the best EVIDENCE? (Facts from the unit, a table or the pictures.)","good":["Child A has dark straight hair like mom, and child B has curly hair like dad."],"bad":["Siblings are two people.","Mom and dad have a house."],"hint":"Evidence is a fact you can point to."},{"label":"REASONING","q":"What is the best REASONING? (Say WHY the evidence supports the claim.)","good":["Each child gets a different mix of traits from mom and dad, so they can look different."],"bad":["Children are never like their parents."],"hint":"Use the word because."}]}
  ],
  "lifecycles": [
    {"name":"Plant","emoji":"🌻","stages":[["🌰","Seed"],["🌱","Young plant"],["🌻","Adult plant"],["🌼","Reproduction (makes new seeds)"],["🍂","Death"]]},
    {"name":"Cat","emoji":"🐱","stages":[["🍼","Birth"],["🐈","Growth"],["🐾","Reproduction (has kittens)"],["🌙","Death"]]},
    {"name":"Zebra","emoji":"🦓","stages":[["🍼","Birth"],["🦓","Growth"],["🐾","Reproduction (has foals)"],["🌙","Death"]]}
  ],
  "sorters": {
    "moose": {"title":"Moose or NOT a moose?","bins":["✅ Moose","❌ Not a moose"],"items":[["A long face",0],["A large body",0],["Big antlers on an adult male",0],["Black and white stripes",1],["A tiny body like a mouse",1],["Feathers and a beak",1]]},
    "stage": {"title":"Which stage is it?","bins":["📈 Growth","🌼 Reproduction","🍂 Death"],"items":[["A kitten gets bigger",0],["A dandelion makes seeds",1],["An old plant dies",2],["A zebra has a baby foal",1],["A young plant grows taller",0],["A cat's life comes to an end",2]]}
  },
  "talk": [
    {"q":"Why does reproduction make a life cycle a pattern?","sample":"A pattern is something that repeats. Without reproduction the life cycle would not repeat.","ideas":["A pattern repeats","Reproduction makes new organisms","Without it, the cycle would not repeat"]},
    {"q":"What causes the changes in the life span of the hyenas and ants in the table?","sample":"Living in a group helps them hunt more effectively and work together to survive.","ideas":["Living in a group","Hunting or working together","Helps them survive and live longer"]},
    {"q":"What features did you use to decide if an animal is a moose?","sample":"A long face, big ears and a large body. Moose do not have stripes.","ideas":["Long face","Large body","Big ears","No stripes"]},
    {"q":"Why can siblings look so different?","sample":"They receive different traits from each parent.","ideas":["Traits","From each parent","A different mix each child"]},
    {"q":"Make a claim about how a third sibling might look. Use evidence from the pictures.","sample":"A third sibling may have dark wavy hair and green eyes, because mom has dark hair, dad has wavy hair, and child B has green eyes.","ideas":["A clear claim about hair or eyes","Evidence from mom, dad, or the children","The word because"]},
    {"q":"Argue: what are the chances for survival of a zebra without stripes?","sample":"A zebra without stripes has a lower chance because stripes confuse predators and keep it safe.","ideas":["Lower chance of survival","Stripes confuse predators","The word because"]},
    {"q":"Tell the stages of a plant's life cycle, in order.","sample":"A seed, then a young plant, then an adult plant, then reproduction that makes new seeds, then death. The cycle repeats with the new seeds.","ideas":["Seed","Young plant","Adult plant","Reproduction","Death"]},
    {"q":"How is a plant's life cycle like a cat's life cycle?","sample":"Both go through birth, growth, reproduction and death.","ideas":["Birth","Growth","Reproduction","Death"]}
  ],
  "jokes": [
    ["What is a life cycle's favorite button?","Repeat! 🔄"],
    ["What do you call a zebra with no stripes?","A very confused horse! 🦓"],
    ["Why did the hyena join a group?","Laughing alone is weird! 😂"],
    ["What did the dandelion say to the wind?","Take me with you! 🌼💨"],
    ["Why can't a leopard hide?","Because it's always spotted! 🐆"],
    ["What is a moose's favorite kind of music?","Mel-moose-dy! 🎶"],
    ["Why don't ants ever get sick?","They have tiny ant-ibodies! 🐜"],
    ["Why did the seed go to school?","To become a smarty plant! 🌱"]
  ]
};
