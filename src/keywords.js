// Baked-in keyword lists. Every Chrome profile gets these with no setup.
// Matching is case-insensitive, accent-insensitive and on whole words.
// Multi-word terms also match with no spaces (so "#AvengersDoomsday" hits).
(function (root) {
  const SS_CONFIG = {
    // Shield turns itself off at local midnight starting Dec 22, 2026.
    expiresAt: [2026, 11, 22, 0, 0, 0], // (year, monthIndex, day, h, m, s)

    // Any one of these removes the item.
    strong: [
      // The film
      "avengers doomsday", "avengers: doomsday", "doomsday", "avengers 5",
      "avengers v", "secret wars", "doctor doom", "dr doom", "victor von doom",
      "von doom", "rdj", "russo brothers", "the russos", "russos",
      // Franchise
      "avengers", "avenger", "marvel", "mcu", "marvel studios", "kevin feige",
      "feige", "thunderbolts", "new avengers", "fantastic four",
      "x-men", "xmen", "x men", "mutants", "wakanda", "talokan",
      "captain america", "iron man", "spider-man", "spiderman", "black panther",
      "ant-man", "antman", "scarlet witch", "doctor strange", "dr strange",
      "shang-chi", "shang chi", "black widow", "hawkeye", "captain marvel",
      "winter soldier", "multiverse", "incursion", "incursions", "kang",
      "red guardian", "us agent", "u.s. agent", "human torch", "invisible woman",
      "mister fantastic", "mr fantastic", "reed richards", "sue storm",
      "johnny storm", "ben grimm", "professor x", "charles xavier", "magneto",
      "nightcrawler", "mystique", "cyclops", "gambit", "namor", "m'baku",
      "mbaku", "shuri", "yelena", "yelena belova", "bucky", "bucky barnes",
      "sam wilson", "joaquin torres", "steve rogers", "tony stark",
      "peter parker", "galactus", "silver surfer", "franklin richards",
      // Announced cast
      "robert downey", "robert downey jr", "downey jr", "chris hemsworth",
      "anthony mackie", "sebastian stan", "letitia wright", "paul rudd",
      "wyatt russell", "tenoch huerta", "ebon moss-bachrach", "simu liu",
      "florence pugh", "kelsey grammer", "lewis pullman", "danny ramirez",
      "joseph quinn", "david harbour", "winston duke", "hannah john-kamen",
      "tom hiddleston", "patrick stewart", "ian mckellen", "alan cumming",
      "rebecca romijn", "james marsden", "channing tatum", "pedro pascal",
      "vanessa kirby", "joe russo", "anthony russo",
      // Likely surprise appearances (their names ARE the spoiler)
      "chris evans", "scarlett johansson", "tom holland", "benedict cumberbatch",
      "hugh jackman", "ryan reynolds", "elizabeth olsen", "mark ruffalo",
      "jeremy renner", "brie larson", "tobey maguire", "andrew garfield",
      "zendaya", "jonathan majors", "chris pratt", "zoe saldana",
      "karen gillan", "dave bautista", "tom hardy", "sophie turner",
      "halle berry", "famke janssen", "anson mount", "hayley atwell",
      "iman vellani", "hailee steinfeld", "oscar isaac",
      "charlie cox", "jon bernthal", "mahershala ali", "harrison ford",
      "giancarlo esposito", "dafne keen",
      // Superhero and character names (distinctive enough to block on sight)
      "she-hulk", "red hulk", "ms marvel", "ms. marvel", "kamala khan",
      "ironheart", "riri williams", "war machine", "rhodey", "james rhodes",
      "the wasp", "hope van dyne", "scott lang", "cassie lang", "star-lord",
      "starlord", "peter quill", "rocket raccoon", "groot", "gamora", "drax",
      "okoye", "nakia", "valkyrie", "jane foster", "mighty thor",
      "america chavez", "kate bishop", "clint barton", "natasha romanoff",
      "bruce banner", "stephen strange", "wanda maximoff", "pietro maximoff", "carol danvers", "monica rambeau", "taskmaster", "thaddeus ross", "thunderbolt ross", "bob reynolds",
      "valentina allegra", "valentina de fontaine", "alexei shostakov",
      "ava starr", "john walker", "eli bradley", "valeria richards", "h.e.r.b.i.e", "jean grey", "scott summers",
      "ororo munroe", "kurt wagner", "hank mccoy", "raven darkholme",
      "erik lehnsherr", "remy lebeau", "kitty pryde", "colossus", "quicksilver", "deadpool", "wade wilson",
      "x-23", "laura kinney", "daredevil", "matt murdock", "punisher",
      "frank castle", "kingpin", "wilson fisk", "silver sable", "eddie brock", "doctor octopus", "doc ock", "green goblin",
      "norman osborn", "miles morales", "gwen stacy", "spider-gwen",
      "moon knight", "marc spector", "eric brooks", "richard rider", "adam warlock", "he who remains", "the one above all",
      "uatu", "molecule man", "beyonder", "living tribunal",
      "celestials", "ego the living planet", "high evolutionary",
      "sorcerer supreme", "infinity stones", "infinity gauntlet",
      "tesseract", "vibranium", "adamantium",
    ],

    // First names of the main characters. Too common to block alone, so they
    // only count next to a spoiler word ("Reed dies", "Sue's sacrifice")
    // or a weak hero word ("Reed and Doom").
    names: [
      "reed", "sue", "susan", "johnny", "ben", "victor", "franklin", "valeria",
      "sam", "steve", "tony", "peter", "bucky", "natasha", "clint", "bruce",
      "stephen", "wanda", "pietro", "carol", "monica", "kamala", "riri",
      "scott", "hope", "cassie", "hank", "jean", "kurt", "remy", "ororo",
      "raven", "kitty", "logan", "laura", "charles", "erik", "wade", "matt",
      "frank", "kate", "yelena", "alexei", "bob", "valentina", "ava", "john",
      "joaquin", "rhodey", "happy", "pepper", "morgan", "miles", "gwen",
      "eddie", "norman", "otto", "namor", "shuri", "okoye", "mbaku", "t'challa",
      "tchalla", "thor", "loki", "jane", "sif", "valkyrie", "korg", "wong",
      "kang", "victor timely", "mobius", "sylvie",
    ],

    // Generic words that only count together with a spoiler word
    // or with a second word from this list ("Thor dies", "Doom ending").
    weak: [
      "doom", "thor", "loki", "hulk", "wolverine", "deadpool", "beast",
      "the thing", "sentry", "falcon", "ghost", "storm", "vision",
      "phoenix", "rogue", "jubilee", "colossus", "quicksilver", "wanda",
      "strange", "nova", "blade", "moon knight", "stark", "parker",
      "endgame", "infinity war", "thanos", "russo", "downey", "hemsworth",
      "pascal", "pugh", "jackman", "reynolds", "superhero", "superheroes",
      "villain", "venom", "patriot", "photon", "herbie", "eternity",
      "watcher", "the void", "wong", "kingpin", "punisher",
    ],

    // Spoiler-ish words: only count when a weak word is also present.
    spoiler: [
      "spoiler", "spoilers", "spoiled", "spoil", "spoiling", "ending",
      "endings", "ends", "post-credit", "post-credits", "post credit",
      "post credits", "mid-credit", "mid-credits", "mid credit",
      "mid credits", "end credits", "credits scene", "credit scene",
      "stinger", "cameo", "cameos", "dies", "died", "die", "death",
      "deaths", "dead", "killed", "kills", "kill", "sacrifice", "funeral",
      "leak", "leaks", "leaked", "reaction", "reactions", "review",
      "reviews", "reviewed", "box office", "twist", "twists", "reveal",
      "reveals", "revealed", "returns", "return", "returning", "comeback",
      "surprise", "surprises", "opening weekend", "rotten tomatoes",
      "cinemascore", "recap", "explained", "easter egg", "easter eggs",
      "theory", "theories", "ranking", "ranked", "trailer", "scene",
      "scenes", "movie", "film", "premiere", "screening", "imax",
    ],

    // Sites the shield never touches, so tickets, email and calendars work.
    allowHosts: [
      "mail.google.com", "calendar.google.com", "docs.google.com",
      "drive.google.com", "accounts.google.com", "myaccount.google.com",
      "fandango.com", "amctheatres.com", "regmovies.com", "cinemark.com",
      "atomtickets.com", "showtimes.com", "marcustheatres.com",
      "harkins.com", "alamodrafthouse.com", "cinemaworld.com",
      "chromewebstore.google.com",
    ],
  };

  root.SS_CONFIG = SS_CONFIG;
  if (typeof module !== "undefined" && module.exports) module.exports = SS_CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : this);
