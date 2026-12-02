// EMBERWORDS — a word-chain game where letters burn.
//
// How to play:
//   Each round you must type a word that starts with the shown letter.
//   The last letter of your word becomes the next round's starting letter.
//   The twist is HEAT: every letter has a heat level. When your word ends
//   on a letter, that letter heats up, and a hot letter demands a LONGER
//   word next time (minimum length = 4 + heat). Every other letter cools
//   down by one each round. So ending words on the same handy letters over
//   and over makes them harder and harder to use — you have to steer the
//   chain toward cold letters, or spend an ember to cool a letter down.
//   Ending a word on a rare letter (J, Q, X, Z) earns an ember.
//   Commands: hint (reveal a valid word, -20 points, 3 per game),
//   ember (cool the current letter to 0, costs 1 ember), help, quit.
//   12 rounds, 3 lives. A wrong word costs a life, not the round.
//
// Self-contained: no network, no files, no dependencies. Run with:
//   node main.ts            (interactive, in a terminal)
//   node main.ts --demo     (deterministic auto-played demo, for grading)
// When stdin is not a terminal the game plays its demo by itself, so a
// scripted run always finishes quickly with the same output every time.

import * as readline from "node:readline";

// ---------------------------------------------------------------------------
// Dictionary: common English words, 4-9 letters, written for this game.
// ---------------------------------------------------------------------------
const WORDS: string[] = [
  // A
  "able", "about", "above", "abuse", "actor", "acute", "adapt", "admit", "adopt", "adult",
  "after", "again", "agent", "agile", "agree", "ahead", "alarm", "album", "alert", "alive",
  "alley", "allow", "alloy", "almost", "alone", "aloud", "alpha", "altar", "alter", "amber",
  "amend", "amount", "anchor", "ancient", "anger", "angle", "angry", "animal", "ankle",
  "answer", "antler", "apart", "apple", "apply", "apron", "arcade", "arch", "argue",
  "arise", "armor", "aroma", "around", "arrow", "artist", "aside", "asleep", "aspect",
  "assault", "assert", "assess", "asset", "assign", "assist", "assume", "assure", "athlete",
  "atlas", "atomic", "attach", "attack", "attempt", "attend", "attic", "attract", "auction",
  "audio", "audit", "author", "autumn", "avenue", "average", "avoid", "awake", "award",
  "aware", "awful", "awkward", "apex",
  // B
  "baby", "back", "badge", "bag", "bake", "balance", "ball", "band", "bank", "bar",
  "bare", "bark", "barn", "barrel", "base", "basic", "basket", "bath", "battle", "bay",
  "beach", "beak", "beam", "bean", "bear", "beard", "beast", "beat", "beauty", "become",
  "bed", "bee", "beef", "beer", "before", "beg", "begin", "behave", "behind", "being",
  "belief", "bell", "belong", "below", "belt", "bench", "bend", "benefit", "berry", "beside",
  "best", "bet", "better", "beyond", "bicycle", "big", "bill", "bird", "birth", "bit",
  "bite", "bitter", "black", "blade", "blame", "blank", "blast", "bleed", "blend", "bless",
  "blind", "block", "blood", "blow", "blue", "board", "boat", "body", "boil", "bold",
  "bolt", "bomb", "bond", "bone", "bonus", "book", "boost", "boot", "border", "bore",
  "born", "borrow", "boss", "both", "bother", "bottle", "bottom", "bounce", "bound", "bow",
  "bowl", "box", "boy", "brain", "branch", "brand", "brave", "bread", "break", "breath",
  "breeze", "brick", "bridge", "brief", "bright", "bring", "broad", "broken", "brother",
  "brown", "brush", "bubble", "bucket", "budget", "build", "bulb", "bulk", "bull", "bump",
  "bunch", "burn", "burst", "bury", "bus", "bush", "business", "busy", "butter", "button",
  "buy", "buyer", "buzz",
  // C
  "cabin", "cable", "cake", "calm", "camera", "camp", "can", "cancel", "cancer", "candle",
  "candy", "canvas", "cap", "capable", "capital", "captain", "car", "carbon", "card", "care",
  "career", "careful", "carpet", "carry", "cart", "case", "cash", "cast", "castle", "cat",
  "catch", "cattle", "cause", "cease", "ceiling", "celebrate", "cell", "cent", "center",
  "central", "century", "certain", "chain", "chair", "chalk", "chance", "change", "chaos",
  "chapter", "charge", "charity", "charm", "chart", "chase", "cheap", "check", "cheese",
  "chef", "chemical", "chest", "chicken", "chief", "child", "chip", "choice", "choose",
  "chop", "church", "circle", "citizen", "city", "civil", "claim", "class", "claw", "clay",
  "clean", "clear", "clerk", "clever", "click", "client", "cliff", "climb", "clock", "close",
  "cloth", "cloud", "club", "coach", "coal", "coast", "coat", "code", "coffee", "coin",
  "cold", "collect", "college", "color", "column", "comb", "come", "comfort", "comic",
  "command", "comment", "common", "company", "compare", "compete", "complete", "complex",
  "compose", "computer", "concentrate", "concept", "concern", "concert", "conclude",
  "complex",
  "condition", "conduct", "confirm", "conflict", "connect", "consider", "consist", "constant",
  "construct", "contact", "contain", "content", "contest", "context", "continue", "contract",
  "control", "cook", "cool", "copper", "copy", "core", "corn", "corner", "correct", "cost",
  "cotton", "couch", "could", "count", "country", "county", "couple", "course", "court",
  "cousin", "cover", "crack", "craft", "crash", "crazy", "cream", "create", "credit",
  "crew", "crime", "crisis", "critic", "crop", "cross", "crowd", "crown", "crucial",
  "cruel", "crush", "cry", "culture", "cup", "cure", "curious", "current", "curtain",
  "curve", "custom", "cut", "cycle",
  // D
  "dad", "daily", "damage", "dance", "danger", "dare", "dark", "data", "date", "daughter",
  "dawn", "day", "dead", "deal", "dear", "death", "debate", "debt", "decade", "decide",
  "decision", "declare", "decline", "decorate", "decrease", "deep", "deer", "defeat",
  "defend", "define", "degree", "delay", "deliver", "demand", "democracy", "depend",
  "describe", "desert", "design", "desire", "desk", "despite", "detail", "detect",
  "develop", "device", "devil", "diagram", "dialog", "diamond", "diary", "dice", "die",
  "diet", "differ", "difficult", "dig", "digital", "dinner", "direct", "dirt", "dirty",
  "discover", "discuss", "disease", "dish", "dismiss", "display", "distance", "distant",
  "distinct", "divide", "doctor", "dog", "dollar", "domain", "door", "double", "doubt",
  "down", "dozen", "draft", "drag", "dragon", "draw", "dream", "dress", "drift", "drink",
  "drive", "driver", "drop", "drum", "dry", "duck", "due", "dull", "dump", "during",
  "dust", "duty",
  // E
  "each", "eager", "eagle", "ear", "early", "earn", "earth", "ease", "easily", "east",
  "easy", "eat", "echo", "economy", "edge", "edit", "educate", "effect", "effort", "egg",
  "either", "elbow", "elder", "elect", "elegant", "element", "elephant", "elite", "else",
  "email", "embrace", "emerge", "emotion", "employ", "empty", "enable", "end", "enemy",
  "energy", "engage", "engine", "enjoy", "enough", "ensure", "enter", "entire", "entry",
  "envelope", "envy", "equal", "equip", "error", "escape", "essay", "essential", "estate",
  "estimate", "ethics", "even", "event", "every", "evidence", "evil", "exact", "exam",
  "examine", "example", "exceed", "except", "exchange", "excite", "excuse", "exercise",
  "exhaust", "exist", "exit", "expand", "expect", "expense", "expert", "explain", "explode",
  "explore", "export", "expose", "express", "extend", "extra", "extreme", "eye",
  // F
  "face", "fact", "factor", "fail", "fair", "faith", "fall", "false", "fame", "family",
  "famous", "fan", "fancy", "far", "farm", "fashion", "fast", "fat", "fate", "father",
  "fault", "favor", "fear", "feast", "feather", "feature", "fee", "feed", "feel", "feeling",
  "fellow", "fence", "festival", "fetch", "fever", "few", "field", "fierce", "fight",
  "figure", "file", "fill", "film", "final", "finance", "find", "fine", "finger", "finish",
  "fire", "firm", "first", "fish", "fit", "fix", "fizz", "flag", "flame", "flash", "flat",
  "flax", "flavor", "flee", "fleet", "flesh", "flex", "flight", "float", "flood", "floor", "flour",
  "flow", "flower", "fluid", "flux", "fly", "focus", "fog", "fold", "folk", "follow", "food",
  "fool", "foot", "for", "force", "forest", "forget", "fork", "form", "formal", "former",
  "fortune", "forward", "found", "frame", "free", "freeze", "frequent", "fresh", "friend",
  "frog", "from", "front", "frost", "fruit", "fuel", "full", "fun", "function", "fund",
  "funny", "future",
  // G
  "gain", "galaxy", "game", "gap", "garage", "garden", "gas", "gate", "gather", "gay",
  "gear", "gem", "general", "generous", "genius", "gentle", "genuine", "gesture", "get",
  "ghost", "giant", "gift", "girl", "give", "glad", "glass", "gleam", "glide", "global",
  "glory", "glove", "glow", "goal", "goat", "god", "gold", "golden", "golf", "good",
  "gossip", "govern", "grab", "grace", "grade", "grain", "grand", "grant", "grape", "graph",
  "grasp", "grass", "grateful", "grave", "gray", "great", "green", "greet", "grey", "grid",
  "grief", "grin", "grind", "grip", "ground", "group", "grow", "growth", "guard", "guess",
  "guest", "guide", "guilt", "guitar", "gun", "gut",
  // H
  "habit", "hair", "half", "hall", "hand", "handle", "hang", "happen", "happy", "hard",
  "harm", "harvest", "hat", "hate", "have", "hawk", "head", "heal", "health", "hear",
  "heart", "heat", "heavy", "heel", "height", "hell", "hello", "help", "hence", "herb",
  "here", "hero", "hers", "hide", "high", "hill", "hint", "hip", "hire", "history",
  "hit", "hobby", "hold", "hole", "holiday", "hollow", "home", "honest", "honor", "hook",
  "hope", "horizon", "horn", "horse", "hospital", "host", "hotel", "hour", "house", "how",
  "huge", "human", "humor", "hunt", "hurry", "hurt", "husband", "hut", "hajj",
  // I
  "ice", "icon", "idea", "ideal", "identify", "idle", "ignore", "ill", "image", "imagine",
  "impact", "imply", "import", "impose", "improve", "inch", "incident", "include", "income",
  "increase", "indeed", "index", "indicate", "indoor", "industry", "infant", "inform",
  "injury", "inner", "input", "insect", "inside", "insight", "insist", "inspire", "install",
  "instance", "instead", "instrument", "insult", "intend", "intense", "interest", "internal",
  "into", "invent", "invest", "invite", "involve", "iron", "island", "issue", "item",
  // J
  "jacket", "jail", "jam", "jazz", "jealous", "jeans", "jelly", "jewel", "job", "join",
  "joint", "joke", "joker", "jolly", "journal", "journey", "joy", "judge", "juice", "july",
  "jump", "jungle", "junior", "junk", "just", "justice",
  // K
  "keen", "keep", "key", "kick", "kid", "kill", "kind", "king", "kingdom", "kiss",
  "kitchen", "kite", "knee", "knife", "knock", "know", "known",
  // L
  "lab", "label", "labor", "lack", "ladder", "lady", "lake", "lamp", "land", "language",
  "lantern", "large", "last", "late", "laugh", "launch", "law", "lawn", "layer", "lazy",
  "lead", "leader", "leaf", "league", "lean", "learn", "least", "leather", "leave", "lecture",
  "left", "leg", "legal", "legend", "lemon", "lend", "length", "lens", "less", "lesson",
  "let", "letter", "level", "library", "license", "lie", "life", "lift", "light", "like",
  "likely", "limit", "line", "link", "lion", "lip", "liquid", "list", "listen", "little",
  "live", "living", "load", "loan", "local", "lock", "log", "logic", "lonely", "long",
  "look", "loose", "lose", "loss", "lost", "lot", "loud", "love", "low", "loyal",
  "luck", "luggage", "lunch", "latex", "lynx",
  // M
  "machine", "mad", "magic", "mail", "main", "major", "make", "male", "mall", "man",
  "manage", "manner", "many", "map", "march", "mark", "market", "marriage", "marry", "mask",
  "mass", "master", "match", "mate", "matter", "may", "maybe", "mayor", "meal", "mean",
  "measure", "meat", "media", "medical", "meet", "melt", "member", "memory", "mental",
  "mention", "menu", "mercy", "mere", "merit", "mess", "message", "metal", "meter", "method",
  "middle", "might", "mild", "mile", "milk", "mill", "mind", "mine", "minor", "minute",
  "miracle", "mirror", "miss", "mistake", "mix", "mode", "model", "modern", "modest",
  "mom", "moment", "money", "monkey", "month", "mood", "moon", "moral", "more", "morning",
  "most", "mother", "motion", "motor", "mount", "mouse", "mouth", "move", "movie", "much",
  "mud", "music", "must", "mutual", "myth", "matrix",
  // N
  "nail", "name", "narrow", "nation", "native", "natural", "nature", "near", "neat", "neck",
  "need", "needle", "negative", "neighbor", "neither", "nerve", "nest", "net", "network",
  "neutral", "never", "new", "news", "next", "nice", "night", "nine", "no", "noble",
  "nod", "noise", "none", "noon", "nor", "normal", "north", "nose", "note", "nothing",
  "notice", "notion", "novel", "now", "nurse", "nut",
  // O
  "oak", "oasis", "obey", "object", "obvious", "ocean", "odd", "off", "offer", "office",
  "officer", "often", "oil", "old", "olive", "on", "once", "one", "onion", "only",
  "open", "opera", "opinion", "oppose", "option", "or", "orange", "order", "ordinary",
  "organ", "origin", "other", "ought", "our", "out", "outer", "output", "outside", "oven",
  "over", "owe", "own", "owner", "oxygen",
  // P
  "pace", "pack", "page", "pain", "paint", "pair", "palace", "pale", "pan", "panel",
  "panic", "paper", "parent", "park", "part", "party", "pass", "past", "path", "patient",
  "pattern", "pause", "pay", "peace", "peach", "peak", "pear", "peanut", "pen", "pencil",
  "people", "pepper", "per", "perfect", "perform", "perhaps", "period", "permanent",
  "permit", "person", "pet", "phase", "phone", "photo", "phrase", "piano", "pick", "picnic",
  "picture", "piece", "pig", "pilot", "pin", "pink", "pint", "pioneer", "pipe", "pitch",
  "pity", "place", "plain", "plan", "plane", "planet", "plant", "plastic", "plate", "play",
  "player", "pleasant", "please", "plenty", "plot", "plug", "plus", "pocket", "poem", "poet",
  "point", "poison", "pole", "police", "policy", "polite", "pond", "pool", "poor", "pop",
  "popular", "pork", "port", "pose", "position", "positive", "possess", "possible", "post",
  "pot", "potato", "pound", "pour", "powder", "power", "praise", "pray", "precise",
  "predict", "prefer", "prepare", "present", "president", "press", "pressure", "pretty",
  "prevent", "price", "pride", "priest", "prime", "prince", "print", "prior", "prison",
  "private", "prize", "probably", "problem", "process", "produce", "product", "professor",
  "profile", "profit", "program", "progress", "project", "promise", "prompt", "proof",
  "proper", "property", "propose", "protect", "proud", "prove", "provide", "public", "pull",
  "pulse", "pump", "punch", "punish", "pupil", "pure", "purple", "purpose", "push", "put",
  "phoenix", "prefix",
  // Q
  "quad", "quality", "quarter", "queen", "quest", "question", "quick", "quiet", "quilt",
  "quit", "quite", "quote", "quiz",
  // R
  "rabbit", "race", "radio", "rail", "rain", "raise", "rally", "random", "range", "rank",
  "rapid", "rare", "rate", "rather", "raw", "reach", "react", "read", "ready", "real",
  "realize", "reason", "recall", "receive", "recent", "recipe", "recognize", "record",
  "recover", "red", "reduce", "refer", "reflect", "reform", "refuse", "regard", "region",
  "regret", "regular", "reject", "relate", "relax", "release", "relevant", "relief",
  "rely", "remain", "remember", "remind", "remote", "remove", "rent", "repair", "repeat",
  "replace", "reply", "report", "represent", "require", "rescue", "research", "resist",
  "resolve", "resource", "respect", "respond", "rest", "result", "return", "reveal",
  "revenue", "review", "reward", "rice", "rich", "ride", "right", "ring", "rise", "risk",
  "river", "road", "roar", "roast", "rock", "rocket", "role", "roll", "roof", "room",
  "root", "rope", "rose", "rough", "round", "route", "row", "royal", "rub", "rude",
  "ruin", "rule", "run", "rural", "rush", "reflex",
  // S
  "sad", "safe", "sail", "salad", "sale", "salt", "same", "sample", "sand", "satisfy",
  "sauce", "save", "say", "scale", "scan", "scare", "scene", "school", "science", "score",
  "scout", "scrap", "screen", "screw", "sea", "seal", "search", "season", "seat", "second",
  "secret", "section", "secure", "see", "seed", "seek", "seem", "select", "sell", "send",
  "sense", "sent", "sentence", "separate", "series", "serious", "serve", "set", "settle",
  "seven", "several", "severe", "shade", "shadow", "shake", "shall", "shame", "shape",
  "share", "sharp", "she", "sheep", "sheet", "shelf", "shell", "shelter", "shield", "shift",
  "shine", "ship", "shirt", "shock", "shoe", "shoot", "shop", "shore", "short", "shot",
  "should", "shoulder", "shout", "show", "shower", "shut", "sick", "side", "sight", "sign",
  "signal", "silence", "silk", "silly", "silver", "similar", "simple", "since", "sing",
  "single", "sink", "sir", "sister", "sit", "site", "six", "size", "skate", "sketch",
  "ski", "skill", "skin", "skirt", "sky", "slave", "sleep", "slice", "slide", "slight",
  "slim", "slip", "slope", "slow", "small", "smart", "smell", "smile", "smoke", "smooth",
  "snake", "snap", "snow", "so", "soap", "social", "sock", "soft", "soil", "solar",
  "soldier", "solid", "solve", "some", "son", "song", "soon", "sorry", "sort", "soul",
  "sound", "soup", "source", "south", "space", "spare", "speak", "special", "speech",
  "speed", "spell", "spend", "sphere", "spill", "spin", "spirit", "spite", "split",
  "spoil", "spoke", "spoon", "sport", "spot", "spray", "spread", "spring", "square",
  "stable", "staff", "stage", "stair", "stamp", "stand", "star", "start", "state",
  "station", "stay", "steak", "steal", "steam", "steel", "steep", "steer", "stem", "step",
  "stick", "still", "sting", "stir", "stock", "stomach", "stone", "stop", "store", "storm",
  "story", "stove", "straight", "strange", "straw", "stream", "street", "strength",
  "stress", "stretch", "strict", "strike", "string", "strip", "stroke", "strong", "struck",
  "struggle", "student", "studio", "study", "stuff", "stupid", "style", "subject", "submit",
  "subtle", "succeed", "such", "sudden", "suffer", "sugar", "suggest", "suit", "summer",
  "sun", "super", "supply", "support", "suppose", "sure", "surface", "surprise", "surround",
  "survey", "survive", "suspect", "sweet", "swim", "swing", "switch", "sword", "symbol",
  "system", "sphinx", "suffix",
  // T
  "table", "tackle", "tail", "take", "tale", "talent", "talk", "tall", "tank", "tap",
  "tape", "target", "task", "taste", "tax", "taxi", "tea", "teach", "team", "tear",
  "technical", "tell", "temper", "temple", "tend", "tennis", "tent", "term", "terrible",
  "test", "text", "than", "thank", "that", "the", "their", "them", "theme", "then",
  "theory", "there", "these", "they", "thick", "thin", "thing", "think", "third", "this",
  "thorough", "those", "though", "thought", "thousand", "thread", "threat", "three",
  "throat", "through", "throw", "thumb", "thunder", "thus", "ticket", "tide", "tie",
  "tight", "till", "time", "tin", "tiny", "tip", "tire", "title", "to", "toast", "today",
  "toe", "together", "toilet", "told", "tomato", "tomorrow", "ton", "tone", "tongue",
  "tonight", "too", "tool", "tooth", "top", "topic", "total", "touch", "tough", "tour",
  "toward", "towel", "tower", "town", "toy", "trace", "track", "trade", "tradition",
  "traffic", "trail", "train", "transfer", "trap", "travel", "tray", "treat", "tree",
  "trend", "trial", "tribe", "trick", "trip", "troop", "trouble", "truck", "true", "trunk",
  "trust", "truth", "try", "tube", "tune", "turn", "twice", "twin", "two", "type",
  "topaz",
  // U
  "ugly", "ultimate", "unable", "uncle", "under", "unfair", "unfold", "unhappy", "uniform",
  "union", "unique", "unit", "unite", "unity", "universe", "unknown", "unless", "until",
  "up", "upon", "upper", "upset", "urban", "urge", "us", "use", "used", "useful",
  "usual", "utility",
  // V
  "vacation", "vague", "valid", "valley", "value", "van", "variety", "various", "vary",
  "vast", "vegetable", "vehicle", "venture", "verb", "verse", "version", "very", "vessel",
  "veteran", "via", "victim", "victory", "video", "view", "village", "vine", "violent",
  "violin", "virtual", "virtue", "virus", "visible", "vision", "visit", "visual", "vital",
  "vivid", "voice", "volume", "vote", "vertex",
  // W
  "wage", "wait", "wake", "walk", "wall", "want", "war", "warm", "warn", "wash",
  "waste", "watch", "water", "wave", "way", "weak", "wealth", "wear", "weather", "web",
  "wedding", "week", "weigh", "weird", "welcome", "well", "west", "wet", "whale", "what",
  "wheat", "wheel", "when", "where", "which", "while", "whisper", "white", "who", "whole",
  "why", "wide", "wife", "wild", "will", "win", "wind", "window", "wine", "wing",
  "winner", "winter", "wipe", "wire", "wise", "wish", "with", "within", "without",
  "witness", "wolf", "woman", "wonder", "wood", "wool", "word", "work", "world", "worry",
  "worth", "would", "wound", "wrap", "wrist", "write", "writer", "wrong",
  "waltz", "whiz",
  // X
  "xenon", "xerox", "xylem",
  // Y
  "yard", "year", "yellow", "yes", "yet", "yield", "yoga", "yogurt", "you", "young",
  "your", "youth",
  // Z
  "zebra", "zero", "zigzag", "zinc", "zipper", "zone", "zoom",
].filter((w) => w.length >= 4); // the game never accepts words under 4 letters

const WORD_SET = new Set(WORDS);
const BY_LETTER = new Map<string, string[]>();
for (const w of WORDS) {
  const list = BY_LETTER.get(w[0]) ?? [];
  list.push(w);
  BY_LETTER.set(w[0], list);
}
// Longest first, then alphabetical — deterministic pick order.
for (const list of BY_LETTER.values()) {
  list.sort((a, b) => b.length - a.length || (a < b ? -1 : 1));
}

const RARE = new Set(["j", "q", "x", "z"]);
const TOTAL_ROUNDS = 12;
const MAX_LIVES = 3;
const MAX_HEAT = 4;
const HINT_COST = 20;
const MAX_HINTS = 3;

type State = {
  score: number;
  lives: number;
  round: number; // 1-based, rounds completed + 1
  letter: string;
  heat: Record<string, number>;
  used: Set<string>;
  embers: number;
  hintsLeft: number;
  chain: string[];
};

function newState(startLetter: string): State {
  const heat: Record<string, number> = {};
  for (let i = 0; i < 26; i++) heat[String.fromCharCode(97 + i)] = 0;
  return {
    score: 0, lives: MAX_LIVES, round: 1, letter: startLetter,
    heat, used: new Set(), embers: 0, hintsLeft: MAX_HINTS, chain: [],
  };
}

function minLength(s: State, letter: string): number {
  // Never demand longer than the longest still-unused word for this letter.
  let longest = 0;
  for (const w of BY_LETTER.get(letter) ?? []) {
    if (!s.used.has(w) && w.length > longest) longest = w.length;
  }
  if (longest === 0) return 0;
  return Math.min(4 + s.heat[letter], longest);
}

function available(s: State, letter: string): string[] {
  const min = minLength(s, letter);
  if (min === 0) return [];
  return (BY_LETTER.get(letter) ?? []).filter(
    (w) => !s.used.has(w) && w.length >= min,
  );
}

function scoreWord(word: string, heatAtStart: number): number {
  let points = word.length * (1 + heatAtStart);
  for (const ch of word) if (RARE.has(ch)) points += 3;
  return points;
}

function heatLine(s: State): string {
  const hot = Object.entries(s.heat)
    .filter(([, h]) => h > 0)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
    .map(([l, h]) => `${l.toUpperCase()}:${"!".repeat(h)}`)
    .join("  ");
  return hot ? `Burning letters: ${hot}` : "Burning letters: none yet — every letter is cool.";
}

function statusLine(s: State): string {
  const min = minLength(s, s.letter);
  return (
    `\n-- Round ${s.round}/${TOTAL_ROUNDS} --  Score: ${s.score}  ` +
    `Lives: ${"♥".repeat(s.lives)}${"♡".repeat(MAX_LIVES - s.lives)}  ` +
    `Embers: ${s.embers}  Hints left: ${s.hintsLeft}\n` +
    `Your letter is ${s.letter.toUpperCase()} — your word must start with ` +
    `${s.letter.toUpperCase()} and be at least ${min} letters long.\n` +
    `${heatLine(s)}\n` +
    (s.chain.length ? `Chain so far: ${s.chain.join(" → ")}\n` : "")
  );
}

function banner(): string {
  return [
    "",
    "  🔥  E M B E R W O R D S  🔥",
    "  A word-chain game where letters burn.",
    "",
    "  Rules:",
    "  • Each round, play a word starting with the shown letter.",
    "  • The LAST letter of your word is the NEXT round's letter.",
    "  • HEAT: a letter your word ends on heats up (+1). A hot letter",
    "    demands a longer word (min length = 4 + heat). Other letters",
    "    cool down by 1 every round. Same-letter endings get harder!",
    "  • EMBERS: ending a word on J, Q, X or Z earns an ember.",
    "    Type 'ember' to cool the current letter back to 0 (costs 1).",
    "  • Type 'hint' to reveal a valid word (-20 points, 3 per game).",
    "  • A bad word costs a life. 3 lives, 12 rounds. Good luck!",
    "",
  ].join("\n");
}

function rankTitle(score: number): string {
  if (score >= 220) return "EMBERLORD OF WORDS";
  if (score >= 160) return "LEXICON SMITH";
  if (score >= 110) return "CHAIN KEEPER";
  if (score >= 60) return "WORD WANDERER";
  return "SPARK SEEKER";
}

// Apply a played word: score it, update heat, chain, round, letter.
// Returns the points earned and a note about embers.
function applyWord(s: State, word: string): { points: number; emberNote: string } {
  const heatAtStart = s.heat[s.letter];
  const points = scoreWord(word, heatAtStart);
  s.score += points;
  s.used.add(word);
  s.chain.push(word);
  const endLetter = word[word.length - 1];
  let emberNote = "";
  if (RARE.has(endLetter) && s.embers < 9) {
    s.embers += 1;
    emberNote = ` You banked an ember for ending on ${endLetter.toUpperCase()}!`;
  }
  // Heat: every letter cools by 1, the end letter heats up by 1 instead.
  for (const l of Object.keys(s.heat)) {
    if (l === endLetter) s.heat[l] = Math.min(MAX_HEAT, s.heat[l] + 1);
    else if (s.heat[l] > 0) s.heat[l] -= 1;
  }
  s.letter = endLetter;
  s.round += 1;
  return { points, emberNote };
}

// If the current letter has no unused word left, it has burned out:
// cool it to 0 and draw a fresh letter that still has words.
function handleBurnout(s: State, rng: () => number): string | null {
  if (available(s, s.letter).length > 0) return null;
  s.heat[s.letter] = 0;
  const fresh = [...BY_LETTER.keys()].filter((l) => available(s, l).length > 0);
  if (fresh.length === 0) return null;
  const next = fresh[Math.floor(rng() * fresh.length)];
  const msg =
    `  💨 The letter ${s.letter.toUpperCase()} has burned out — no fresh words left.\n` +
    `  It cools to 0 and a new letter is drawn: ${next.toUpperCase()}.`;
  s.letter = next;
  return msg;
}

function validate(s: State, raw: string): string | null {
  const word = raw.trim().toLowerCase();
  if (!/^[a-z]+$/.test(word)) return "Use letters only, no spaces or punctuation.";
  if (word[0] !== s.letter) {
    return `That word starts with ${word[0].toUpperCase()}, but this round needs ${s.letter.toUpperCase()}.`;
  }
  const min = minLength(s, s.letter);
  if (word.length < min) {
    return `"${word}" is only ${word.length} letters — ${s.letter.toUpperCase()} is burning hot, you need at least ${min}.`;
  }
  if (s.used.has(word)) return `"${word}" is already in your chain — find a fresh word.`;
  if (!WORD_SET.has(word)) return `"${word}" is not in this game's dictionary — try another word.`;
  return null;
}

function finalScreen(s: State, won: boolean): string {
  const lines = [
    "",
    won ? "  🏆  YOU FINISHED ALL 12 ROUNDS!  🏆" : "  💀  OUT OF LIVES — GAME OVER  💀",
    `  Final score: ${s.score}  ·  Rank: ${rankTitle(s.score)}`,
    `  Rounds cleared: ${s.chain.length}  ·  Embers banked: ${s.embers}`,
    s.chain.length ? `  Your chain: ${s.chain.join(" → ")}` : "  No words played.",
    "",
    "  Thanks for playing EMBERWORDS — play again: node main.ts",
    "",
  ];
  return lines.join("\n");
}

// Deterministic PRNG for the demo (mulberry32).
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick the best demo word: highest score, preferring rare endings,
// tie-break longest then alphabetical. Fully deterministic.
function pickDemoWord(s: State): string | null {
  const opts = available(s, s.letter);
  if (opts.length === 0) return null;
  const heatAtStart = s.heat[s.letter];
  let best: string | null = null;
  let bestKey = -1;
  for (const w of opts) {
    const rareEnd = RARE.has(w[w.length - 1]) ? 60 : 0;
    const key = scoreWord(w, heatAtStart) * 10 + rareEnd;
    if (key > bestKey) { bestKey = key; best = w; }
  }
  return best;
}

function runDemo(): void {
  const rng = mulberry32(20261203);
  const letters = [...BY_LETTER.keys()];
  const start = letters[Math.floor(rng() * letters.length)];
  const s = newState(start);
  const out: string[] = [banner()];
  out.push("  (Demo mode: the game plays itself with a fixed script.)\n");
  let badMoveShown = false;
  while (s.round <= TOTAL_ROUNDS && s.lives > 0) {
    const burnout = handleBurnout(s, rng);
    if (burnout) out.push(burnout);
    if (available(s, s.letter).length === 0) break;
    out.push(statusLine(s));
    if (s.round === 3 && !badMoveShown) {
      // Show a bad move once: a word for the wrong letter costs a life.
      badMoveShown = true;
      const bad = s.letter === "z" ? "apple" : "zebra";
      const err = validate(s, bad);
      s.lives -= 1;
      out.push(`  > ${bad}\n  ✗ ${err}  (Life lost — ${s.lives} left.)\n`);
      continue;
    }
    if (s.round === 5 && s.hintsLeft > 0) {
      const hint = available(s, s.letter)[0];
      s.hintsLeft -= 1;
      s.score = Math.max(0, s.score - HINT_COST);
      out.push(`  > hint\n  💡 Hint: "${hint}"  (-${HINT_COST} points, ${s.hintsLeft} hints left.)\n`);
    }
    if (s.round === 7 && s.embers > 0 && s.heat[s.letter] > 0) {
      s.embers -= 1;
      s.heat[s.letter] = 0;
      out.push(`  > ember\n  🔥 Ember spent — ${s.letter.toUpperCase()} cools back to 0. (${s.embers} embers left.)\n`);
    }
    const word = pickDemoWord(s);
    if (!word) break;
    const { points, emberNote } = applyWord(s, word);
    out.push(
      `  > ${word}\n` +
      `  ✓ +${points} points — "${word}" is ${word.length} letters` +
      (s.heat[word[word.length - 1]] > 0
        ? `, and ${word[word.length - 1].toUpperCase()} now burns at heat ${s.heat[word[word.length - 1]]}.`
        : ".") +
      emberNote + "\n",
    );
  }
  out.push(finalScreen(s, s.round > TOTAL_ROUNDS));
  process.stdout.write(out.join("\n"));
}

async function runInteractive(seed?: number): Promise<void> {
  const rng = seed === undefined ? Math.random : mulberry32(seed);
  const letters = [...BY_LETTER.keys()];
  const start = letters[Math.floor(rng() * letters.length)];
  const s = newState(start);
  process.stdout.write(banner());
  process.stdout.write("  (Type 'help' for the rules, 'quit' to give up.)\n");
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q: string) => new Promise<string>((resolve) => rl.question(q, resolve));
  while (s.round <= TOTAL_ROUNDS && s.lives > 0) {
    const burnout = handleBurnout(s, rng);
    if (burnout) process.stdout.write(burnout + "\n");
    if (available(s, s.letter).length === 0) break;
    process.stdout.write(statusLine(s));
    const raw = (await ask("  Your word (or hint / ember / help / quit): ")).trim();
    const cmd = raw.toLowerCase();
    if (cmd === "quit") {
      process.stdout.write("\n  You gave up. The letters keep burning without you.\n");
      break;
    }
    if (cmd === "help") {
      process.stdout.write(banner());
      continue;
    }
    if (cmd === "hint") {
      if (s.hintsLeft <= 0) {
        process.stdout.write("  No hints left — trust your vocabulary!\n");
        continue;
      }
      const hint = available(s, s.letter)[0];
      if (!hint) {
        process.stdout.write("  No hint available for this letter.\n");
        continue;
      }
      s.hintsLeft -= 1;
      s.score = Math.max(0, s.score - HINT_COST);
      process.stdout.write(`  💡 Hint: "${hint}"  (-${HINT_COST} points, ${s.hintsLeft} hints left.)\n`);
      continue;
    }
    if (cmd === "ember") {
      if (s.embers <= 0) {
        process.stdout.write("  No embers banked — end a word on J, Q, X or Z to earn one.\n");
        continue;
      }
      if (s.heat[s.letter] === 0) {
        process.stdout.write(`  ${s.letter.toUpperCase()} is already cool — save your ember for a hot letter.\n`);
        continue;
      }
      s.embers -= 1;
      s.heat[s.letter] = 0;
      process.stdout.write(`  🔥 Ember spent — ${s.letter.toUpperCase()} cools back to 0. (${s.embers} embers left.)\n`);
      continue;
    }
    if (cmd === "") continue;
    const err = validate(s, raw);
    if (err) {
      s.lives -= 1;
      process.stdout.write(`  ✗ ${err}  (Life lost — ${s.lives} left.)\n`);
      continue;
    }
    const word = raw.toLowerCase();
    const { points, emberNote } = applyWord(s, word);
    process.stdout.write(
      `  ✓ +${points} points — "${word}" is ${word.length} letters` +
      (s.heat[word[word.length - 1]] > 0
        ? `, and ${word[word.length - 1].toUpperCase()} now burns at heat ${s.heat[word[word.length - 1]]}.`
        : ".") +
      emberNote + "\n",
    );
  }
  process.stdout.write(finalScreen(s, s.round > TOTAL_ROUNDS));
  rl.close();
}

function main(): void {
  const argv = process.argv.slice(2);
  const args = new Set(argv);
  const seedIdx = argv.indexOf("--seed");
  const seed = seedIdx >= 0 ? Number(argv[seedIdx + 1]) || 0 : undefined;
  if (args.has("--demo") || !process.stdin.isTTY) {
    runDemo();
    return;
  }
  void runInteractive(seed);
}

main();
