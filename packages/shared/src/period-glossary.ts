/** Small, cited definitions for terms that recur across the Joseon chapters. */
export const periodGlossary = [
  {
    terms: [
      "annal",
      "annals",
      "sillok",
      "veritable records",
      "joseon annals",
      "annals of the joseon dynasty",
    ],
    explanation:
      "The Veritable Records of the Joseon Dynasty are chronological records covering each ruler's reign. The official archive explains that a ruler's Annals were compiled after that ruler died, using daily historians' notes and other records. That is the historical record behind this game's source notes; invented dialogue is not part of it.",
    source:
      "Veritable Records of the Joseon Dynasty, Compilation and Management",
    url: "https://sillok.history.go.kr/intro/english.do",
  },
  {
    terms: [
      "sagwan",
      "diarist historian",
      "court historian",
      "historiographer",
      "historian recorder",
      "historian",
    ],
    explanation:
      "A sagwan was a Goryeo- or Joseon-era official responsible for compiling histories and managing state records. Court historians recorded what they witnessed about government and the words and actions of rulers and officials. The player character in this story is still invented.",
    source:
      "Academy of Korean Studies, Encyclopedia of Korean Culture, “Sagwan”",
    url: "https://encykorea.aks.ac.kr/Article/E0025382",
  },
  {
    terms: ["eunuch", "palace eunuch", "naesi"],
    explanation:
      "In Joseon, a palace eunuch was an official of the palace service. Recorded duties included conveying royal orders, overseeing food, guarding palace gates, and cleaning. The eunuch in a particular scene may still be a dramatised character.",
    source:
      "Academy of Korean Studies, Encyclopedia of Korean Culture, “Naesi”",
    url: "https://encykorea.aks.ac.kr/Article/E0012505",
  },
  {
    terms: ["memorial", "petition", "appeal to the king", "sangso"],
    explanation:
      "In this court context, a memorial or petition is a written submission to the ruler requesting or proposing something. What a particular petition said, and how the ruler answered, must come from that chapter's cited entry.",
    source:
      "Academy of Korean Studies, Encyclopedia of Korean Culture, “Bidap”",
    url: "https://encykorea.aks.ac.kr/Article/E0025109",
  },
  {
    terms: ["hanseong", "hanyang", "capital of joseon"],
    explanation:
      "Hanseong was the name of Joseon's capital administration and capital city. The city was called Hanyang before its administration was renamed Hanseong-bu in 1395. Some chapters use Hanseong as the setting.",
    source:
      "Academy of Korean Studies, Encyclopedia of Korean Culture, “Hanseong-bu”",
    url: "https://encykorea.aks.ac.kr/Article/E0061730",
  },
  {
    terms: ["sahwa", "literati purge", "literati purges", "sahwa purge"],
    explanation:
      "Sahwa is the name used for political purges in which scholar-officials were punished, exiled, or killed. The causes and people affected differed by event. This chapter's sources, not the general label, determine what happened in its specific case.",
    source:
      "Academy of Korean Studies, Encyclopedia of Korean Culture, “Sahwa”",
    url: "https://encykorea.aks.ac.kr/Article/E0026117",
  },
] as const;

function normalise(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en-GB")
    .replace(/[’‘]/g, "'")
    .replace(/\bwhat's\b/g, "what is")
    .replace(/\bwho's\b/g, "who is")
    .replace(/\bwhere's\b/g, "where is")
    .replace(/\bwhen's\b/g, "when is")
    .replace(/\bwhy's\b/g, "why is")
    .replace(/\bhow's\b/g, "how is")
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bdon't\b/g, "do not")
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Finds a definition only when the complete glossary name occurs in the question. */
export function lookupPeriodTerm(query: string) {
  const singular = (word: string) =>
    word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word;
  const questionWords = new Set(
    "a an and are as at be but by can could did do does for from had has have he her here how i in is it its me might my of on or our please should that the their them there they this to was we were what when where which who will with would you your about called chapter context court define definition dynasty explain history historical joseon king korean mean meaning need palace period question royal say story tell term time understand what word words".split(
      " ",
    ),
  );
  const topicWords = new Set(
    normalise(query)
      .split(" ")
      .filter(Boolean)
      .map(singular)
      .filter((word) => !questionWords.has(word)),
  );
  return periodGlossary.find((entry) =>
    entry.terms.some((term) => {
      const termWords = normalise(term).split(" ").map(singular);
      return (
        termWords.every((word) => topicWords.has(word)) &&
        [...topicWords].every((word) => termWords.includes(word))
      );
    }),
  );
}
