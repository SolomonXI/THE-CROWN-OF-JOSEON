/**
 * A deterministic bank of common ways a first-time player may ask for help.
 * These are information requests, never narrative actions. The engine uses
 * them before it considers a turn, so none of these phrases can move a scene.
 */
export const questionBank = {
  orientation: [
    "i know nothing about joseon history",
    "i know nothing about joseon",
    "i know nothing about korean history",
    "i know nothing about this period",
    "i know nothing about this time period",
    "i know nothing about this history",
    "i know no history",
    "i have no history knowledge",
    "i have no clue about this history",
    "i have no background in this period",
    "i have never studied joseon history",
    "i have never studied this period",
    "i am new to joseon history",
    "i am new to korean history",
    "i am new to this period",
    "i am new to this story",
    "this is my first time learning about joseon",
    "this is my first time playing",
    "i do not know any of these people",
    "i dont know any of these people",
    "i do not know these names",
    "i dont know who these people are",
    "i do not know the time period",
    "i dont know the time period",
    "i do not know anything about this period",
    "i dont know anything about this time period",
    "i do not know the people or places",
    "i am unfamiliar with this history",
    "i am unfamiliar with this time period",
    "i am unfamiliar with these events",
    "i am lost",
    "im lost can you orient me",
    "i feel lost",
    "i am confused",
    "i do not understand the context",
    "i dont understand the context",
    "i need some background",
    "i need context",
    "can you get me oriented",
    "can you give me context",
    "could you explain the period",
    "please orient me",
    "what background do i need",
    "what do i need to know first",
    "what should i know to follow the story",
    "can i play without knowing history",
    "can i finish without knowing history",
    "can someone with no history knowledge play",
    "do i need to know joseon history",
    "do i need to know the period",
    "help me understand the setting",
    "help me understand where i am",
  ],
  role: [
    "who am i",
    "who am i in this story",
    "who am i supposed to be",
    "what is my role",
    "what is my role here",
    "what character am i playing",
    "what do i do in this story",
    "am i a real historical person",
    "is my character real",
    "is my role invented",
    "am i playing a real person",
    "what is fictional about my character",
  ],
  speaker: [
    "who is speaking",
    "who is talking",
    "who is speaking to me",
    "who is talking to me",
    "who am i talking to",
    "who is this person",
    "who is the person speaking",
    "who is the king",
    "who is the ruler",
    "who is the official",
    "who is this character",
    "who are you",
  ],
  place: [
    "where am i",
    "where am i in this story",
    "where are we",
    "where is this taking place",
    "where does this scene take place",
    "what place is this",
    "what city am i in",
    "what is this place",
    "what is the setting",
    "what is the location",
  ],
  date: [
    "when is this happening",
    "when does this story happen",
    "what year is this",
    "what year are we in",
    "what time period is this",
    "what period are we in",
    "when did this happen in history",
    "what date is this scene",
  ],
  scene: [
    "what is happening",
    "what is happening now",
    "what is happening in this scene",
    "what is going on",
    "what is going on here",
    "what is going on in this scene",
    "what is this scene about",
    "what is happening in the story",
    "what just happened",
    "what happened just now",
    "what did they say",
    "what did the speaker say",
    "what am i being asked",
    "what am i being asked to do",
    "what are they asking me",
    "what does the speaker want from me",
    "what does the king want from me",
    "what is the king asking me to do",
    "why are they asking me this",
    "why is the speaker asking me this",
    "why is the king asking me this",
    "what does this line mean",
    "what does that line mean",
    "what does this mean",
    "what does that mean",
    "can you explain this scene",
    "can you explain what is happening",
    "i do not understand this scene",
    "i do not understand what i am meant to answer",
    "i dont understand what im meant to answer",
    "i do not understand what they want",
    "i am not sure what i am being asked",
    "what matters in this moment",
    "what matters here",
    "what is at stake here",
  ],
  chapter: [
    "what is this story about",
    "what is this chapter about",
    "what is the story about",
    "what is the chapter about",
    "what is the historical context",
    "what is the background to this story",
    "what happened in history",
    "what happened historically",
    "what happened in real life",
    "what is the real history here",
    "what is documented here",
    "what does the historical record say",
    "what does the source say",
    "what do the sources say",
    "what is actually recorded",
    "what parts are true",
    "what parts are made up",
    "what is real and what is fiction",
    "which parts are fictional",
    "is this based on a real record",
    "is this a real event",
    "is this dialogue real",
    "did this conversation really happen",
    "did these characters really say this",
    "are these words a quotation",
    "where are the sources",
    "where can i read the source",
    "what evidence supports this scene",
    "what is known and what is unknown",
    "what does the chapter not tell us",
  ],
  sources: [
    "what is this source",
    "what are the sources",
    "what is the source for this chapter",
    "what is this based on",
    "what source is this based on",
    "what do the sources support",
    "what evidence is there",
    "what does the annals record",
    "what are the annals",
    "what is the annals",
    "what is the office of historiography",
    "what is historiography",
    "how do i read the source",
    "how do i find the source",
    "are there citations",
    "can i see the citations",
    "can i read the historical source",
    "where are the references",
  ],
  play: [
    "how do i play",
    "how does this game work",
    "how does the story work",
    "how do i continue",
    "how do i make the story move",
    "what can i type",
    "can i type anything i want",
    "can i say what i want",
    "can i ask questions",
    "can i ask the character a question",
    "can i ask about a person",
    "can i ask about a word",
    "are there dialogue choices",
    "do i pick from options",
    "where are the reply options",
    "how does the game understand me",
    "how do my words affect the game",
    "why did the game not understand me",
    "what happens if you do not understand me",
    "what happens when i ask for help",
    "will asking a question change anything",
    "does asking for context advance the story",
    "how can i rephrase my action",
  ],
  consequences: [
    "do my decisions matter",
    "do my words matter",
    "does my answer matter",
    "what changes when i answer",
    "what happens after i reply",
    "what happens if i choose differently",
    "can my choices change history",
    "can i change what happened in history",
    "does this rewrite the historical record",
    "can i change the ending",
    "what do the standing values mean",
    "why does this matter",
    "why is this important",
    "what do these numbers mean",
    "what is royal favour",
    "what is candour",
    "why did my standing change",
  ],
  recap: [
    "what have i done so far",
    "what have i said so far",
    "what have i decided so far",
    "what did i decide earlier",
    "what did i say earlier",
    "what happened so far",
    "what happened earlier in this chapter",
    "remind me what happened",
    "can you recap the chapter",
    "can you remind me what i did",
    "what do they remember about me",
    "what does the court remember about me",
    "what choices have i made",
    "what is my record so far",
    "recap my journey",
  ],
} as const;

export type QuestionIntent = keyof typeof questionBank;
export const questionBankPhraseCount = Object.values(questionBank).reduce(
  (total, phrases) => total + phrases.length,
  0,
);

const noise = new Set(
  "a an and are as at be but by can could did do does for from had has have he her here how i in is it its me might my of on or our please should that the their them there they this to was we were what when where which who will with would you your about actually am completely the im not to whether maybe perhaps could would should can please tell me explain just now in this that here there earlier so far".split(
    " ",
  ),
);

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
    .replace(/\bdon't\b/g, "do not")
    .replace(/\bcan't\b/g, "can not")
    .replace(/[']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

function meaningfulWords(value: string): string[] {
  return normalise(value)
    .split(" ")
    .filter((word) => word.length > 1 && !noise.has(word));
}

/** Matches an information request only when every meaningful user term fits. */
export function matchQuestionIntent(value: string): QuestionIntent | undefined {
  const exact = normalise(value);
  for (const [intent, phrases] of Object.entries(questionBank) as [
    QuestionIntent,
    readonly string[],
  ][]) {
    if (phrases.some((phrase) => normalise(phrase) === exact)) return intent;
  }

  const queryWords = new Set(meaningfulWords(value));
  if (!queryWords.size) return undefined;

  const matches: { intent: QuestionIntent; score: number }[] = [];
  for (const [intent, phrases] of Object.entries(questionBank) as [
    QuestionIntent,
    readonly string[],
  ][]) {
    for (const phrase of phrases) {
      const phraseWords = new Set(meaningfulWords(phrase));
      if (
        !phraseWords.size ||
        [...queryWords].some((word) => !phraseWords.has(word))
      )
        continue;
      const score = queryWords.size / phraseWords.size;
      if (score >= 0.6) matches.push({ intent, score });
    }
  }

  matches.sort((left, right) => right.score - left.score);
  if (!matches.length) return undefined;
  const best = matches[0]!;
  const competing = matches.find(
    (candidate) =>
      candidate.intent !== best.intent && candidate.score === best.score,
  );
  return competing ? undefined : best.intent;
}
