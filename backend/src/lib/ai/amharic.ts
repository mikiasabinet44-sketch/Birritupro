// Lets Ask Birritu understand questions typed in Amharic (አማርኛ) without any language-model key.
// The question is rewritten into the plain English the built-in rules already understand ("ዛሬ ማን ከፈለኝ?" → "today who paid me").
// The answers themselves are translated on screen by the app (see /i18n-am.js). If a language model is configured, the original
// Amharic question goes to it unchanged, so it can answer in Amharic.

const ETHIOPIC = /[ሀ-፿]/;
export const isAmharic = (s: string) => ETHIOPIC.test(s);

// A word's stem may carry a short ending ("ሽያጩን", "ወጪዎች"), so each stem allows up to three more Ethiopic letters.
const E = "[\\u1200-\\u137F]{0,3}";
const w = (stem: string, english: string): [RegExp, string] => [new RegExp(`${stem}${E}`, "g"), ` ${english} `];

const RULES: Array<[RegExp, string]> = [
  // answers to my questions
  [/^\s*(?:አዎ|አዎን|እሺ|አረጋግጥ|አድርግ)[፣,።.!\s]*$/g, " yes "], [/^\s*(?:አይ|አይደለም)[፣,።.!\s]*$/g, " no "], [/^\s*(?:ሰርዝ|ተወው|ተው)[፣,።.!\s]*$/g, " cancel "],
  [/ሰላም|ታዲያስ|እንደምን/g, " hello "], [/አመሰግናለሁ|እናመሰግናለን|አመሰግናለው/g, " thanks "],
  // whole questions first
  [/ከማን\s*ገንዘብ\s*መሰብሰብ\s*አለብ[ኝን]?|ማን\s*(?:ነው\s*)?(?:ዕዳ|ያበደርኩት)\s*(?:ያለበት|አለበት)?|ማን\s*ይበደ[ረራ][ኛን]?|ያልተከፈለ\s*ደረሰኝ/g, " who owes me money "],
  [/ማን\s*ከፈ[ለሉ]?[ኝን]?|ማን\s*ከፍሏል|ማን\s*ላከ[ልኝ]*/g, " who paid me "],
  [/ትኩረት\w*\s*የሚሹ|ትኩረቴን\s*የሚሹ/g, " what needs my attention "],
  [/እንደገና\s*ማዘዝ|ምን\s*ማዘዝ|መታዘዝ/g, " reorder "],
  [/ጥሬ\s*ገንዘብ\s*ያልቅ[ብ][ኝን]?/g, " will we run out of cash "],
  [/የትኛው\s*መንገድ\s*ብዙ\s*ገንዘብ\s*ያመጣል/g, " which channel brings in the most money "],
  [/ንግዱ\s*እንዴት\s*ነው|ሁኔታው\s*እንዴት\s*ነው/g, " how is the business doing "],
  [/ስንት\s*ቀርቷል|ስንት\s*ቀረ|ምን\s*ያህል\s*ቀርቷል/g, " how many left "],
  [/ምን\s*ያህል|ስንት/g, " how much "],
  // time
  [/ባለፈው\s*ወር\w*|ያለፈው\s*ወር\w*/g, " last month "],
  [/በዚህ\s*ወር|የዚህ\s*ወር|ይህ\s*ወር/g, " this month "],
  [/ባለፈው\s*ሳምንት|ያለፈው\s*ሳምንት/g, " last week "],
  [/በዚህ\s*ሳምንት|የዚህ\s*ሳምንት|ይህ\s*ሳምንት/g, " this week "],
  [/በዚህ\s*(?:ዓመት|አመት)|የዚህ\s*(?:ዓመት|አመት)/g, " this year "],
  [/ባለፉት\s*30\s*ቀና\w*/g, " last 30 days "], [/ባለፉት\s*90\s*ቀና\w*/g, " last 90 days "],
  w("ዛሬ", "today"), [/ትናንት\w*|ትላንት\w*/g, " yesterday "],
  // providers
  w("ቴሌብር", "telebirr"), [/ንግድ\s*ባንክ\w*/g, " CBE "], w("አቢሲኒያ", "BOA"),
  // things
  [/ጥሬ\s*ገንዘብ\w*/g, " cash "], [/የገንዘብ\s*መሳቢያ\w*|መሳቢያ\w*/g, " drawer "],
  w("ሽያጭ", "sales"), w("ሽያጬ", "sales"), w("ወጪ", "expenses"), w("ወጭ", "expenses"), w("ገቢ", "income"), w("ትርፍ", "profit"), w("ክምችት", "stock"), w("ስቶክ", "stock"),
  w("ደመወዝ", "payroll"), [/ሠራተኛ\w*|ሰራተኛ\w*|ሠራተኞ\w*/g, " staff "], w("ግብር", "tax"), [/ተ\.?\s?እ\.?\s?ታ|ቫት/g, " vat "],
  [/ደረሰኝ\w*|ደረሰኞ\w*/g, " invoice "], [/ቢሎ\w*|ቢል\w*/g, " bill "], [/ቅርንጫፍ\w*|ቅርንጫፎ\w*/g, " branch "], [/ቀሪ\s*ሒሳብ|ቀሪ\s*ሂሳብ|ሂሳብ|ሒሳብ/g, " balance "],
  w("ትንበያ", "forecast"), w("ያልተለመደ", "unusual"), w("ኪራይ", "rent"), w("ባለዕዳ", "owe"), w("ዕዳ", "owe"), w("ያልተከፈለ", "unpaid"),
  [/ከፈ[ለሉ]\w*|ተከፍሏል|ተከፈለ|ተከፍለዋል/g, " paid "], [/መዝግብ\w*/g, " record "], [/ሰርዝ\w*/g, " void "], [/ክፈት|ክፈት\w*/g, " open "], [/ዝጋ\w*/g, " close "],
  // punctuation
  [/[፧?]/g, " ? "], [/[።፡፣፤]/g, " "],
];

/** Rewrites an Amharic question into the English words the built-in rules know. Other text is returned unchanged. */
export function fromAmharic(q: string): string {
  if (!isAmharic(q)) return q;
  let s = ` ${q} `;
  for (const [re, en] of RULES) s = s.replace(re, en);
  return s.replace(/\s+/g, " ").replace(/\s\?$/, "").trim();
}
