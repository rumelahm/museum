// Feelings Wheel data (Willcox / Plutchik-inspired, 3 rings).
// Root mood -> branch -> specific leaf words.
export const FEELINGS_TREE = {
  good: {
    label: "Good",
    color: "#8FB88A",
    branches: {
      happy: { label: "Happy", options: ["Playful", "Content", "Interested", "Proud"] },
      confident: { label: "Confident", options: ["Respected", "Valuable", "Faithful", "Courageous"] },
      peaceful: { label: "Peaceful", options: ["Thoughtful", "Grateful", "Trusting", "Calm"] },
    },
  },
  down: {
    label: "Low",
    color: "#9AAEC7",
    branches: {
      sad: { label: "Sad", options: ["Lonely", "Disappointed", "Hurt", "Guilty"] },
      tired: { label: "Tired", options: ["Bored", "Withdrawn", "Empty", "Numb"] },
      weak: { label: "Weak", options: ["Insecure", "Inferior", "Helpless", "Inadequate"] },
    },
  },
  uneasy: {
    label: "Uneasy",
    color: "#D9A85C",
    branches: {
      anxious: { label: "Anxious", options: ["Overwhelmed", "Worried", "Restless", "Rejected"] },
      confused: { label: "Confused", options: ["Doubtful", "Indecisive", "Torn", "Skeptical"] },
      angry: { label: "Frustrated", options: ["Irritated", "Resentful", "Let down", "Humiliated"] },
    },
  },
};

// Rough starting point for the 1-10 slider, based on which top branch was picked.
// The person can still freely adjust it.
export const RATING_SUGGEST = { good: 8, down: 3, uneasy: 4 };

export const NEXT_STEP_COPY = {
  Lonely: "Loneliness often asks for connection, even small and quiet kinds. Is there one person you could send a single message to today?",
  Disappointed: "Disappointment means something mattered to you. That's worth noticing before it's worth fixing.",
  Hurt: "Hurt needs a moment of care before anything else — not a solution yet, just acknowledgment.",
  Guilty: "Guilt can be information. If repair is possible, what's the smallest honest step toward it?",
  Bored: "Boredom is sometimes just a low-fuel signal. A short walk or change of room can be enough.",
  Withdrawn: "Pulling back is a valid way to protect your energy — just check it's a choice, not a default.",
  Empty: "Emptiness is heavy in a quiet way. Try naming one small, concrete thing you could do in the next hour.",
  Numb: "Numbness is often the mind's way of pausing something too big to feel all at once. Be gentle with the pace.",
  Insecure: "Insecurity gets loud in silence. What's one true, specific thing about yourself you know for certain?",
  Inferior: "Comparisons rarely tell the whole story. What's something only you know about the effort behind your work?",
  Helpless: "Helplessness shrinks when a decision gets small enough. What's one tiny thing inside your control right now?",
  Inadequate: "Try separating the feeling from the fact — feeling behind and being behind aren't always the same thing.",
  Overwhelmed: "When everything feels urgent, try naming just the next single step, not the whole list.",
  Worried: "Worry loves the future. Try asking what's true right now, in this exact minute.",
  Restless: "Restlessness often wants movement. Even two minutes of stretching or pacing can shift it.",
  Rejected: "Rejection stings because it touches belonging. It's a moment, not a verdict on your worth.",
  Doubtful: "Doubt can be useful data, not just discomfort. What's it actually pointing you toward?",
  Indecisive: "When a choice feels stuck, try picking the option that's easiest to undo if it's wrong.",
  Torn: "Being torn usually means both options have real value. That's not a flaw in you — it's a hard choice.",
  Skeptical: "Skepticism is a form of care. What would need to be true for you to feel more at ease?",
  Irritated: "Irritation is often a boundary trying to speak up. What's it trying to tell you?",
  Resentful: "Resentment tends to build where something went unsaid. Is there a conversation waiting to happen?",
  "Let down": "It's fair to feel this. Expectations aren't wrong just because they weren't met.",
  Humiliated: "This one's tender. Whatever happened, it doesn't define your worth going forward.",
  Playful: "Nice. Let this one breathe — no fixing needed, just enjoy it.",
  Content: "Contentment is easy to rush past. Take five slow breaths and actually notice this.",
  Interested: "Curiosity is fuel. Follow the thread of whatever's pulling your attention today.",
  Proud: "Let yourself actually sit in this instead of moving straight to the next goal.",
  Respected: "Notice what earned this feeling — it's worth repeating.",
  Valuable: "Hold onto this. It's evidence, not a coincidence.",
  Faithful: "This steadiness is worth naming, especially on the harder days.",
  Courageous: "Whatever you did today took something. Acknowledge that plainly.",
  Thoughtful: "This clarity is a good state to make any small decisions from today.",
  Grateful: "Naming exactly what you're grateful for (not just \"everything\") makes it stick longer.",
  Trusting: "This kind of ease is worth protecting — notice what helped build it.",
  Calm: "Let this settle. No need to analyze it, just notice it.",
};

// ---------------------------------------------------------------------------
// Deeper check-in — a multi-step narrowing sequence, offered after the initial
// 3-step wheel. Grounded in two findings: (1) people feel most understood when
// reflected with specificity particular to their situation, not generic labels
// (self-verification research); (2) what actually lands as "understood" is
// acknowledgment ("this makes sense, given what you described") rather than
// advice or fixing. So this flow narrows step by step, then closes with a
// reflection statement built from the person's own answers — no solutions.
// ---------------------------------------------------------------------------

export const DEEPER_STEP_SOURCE = [
  { key: "person", label: "A person" },
  { key: "situation", label: "A situation" },
  { key: "thought", label: "A thought or memory" },
  { key: "body", label: "My body or energy" },
  { key: "unsure", label: "Not sure yet" },
];

// Step 2: narrows the source into something more specific to them.
export const DEEPER_STEP_DETAIL = {
  person: [
    { key: "someone_close", label: "Someone close to me" },
    { key: "someone_new", label: "Someone I don't know well" },
    { key: "myself", label: "Myself" },
    { key: "people_general", label: "People in general" },
  ],
  situation: [
    { key: "already_happened", label: "Something that already happened" },
    { key: "coming_up", label: "Something coming up" },
    { key: "ongoing", label: "Something ongoing, no end in sight" },
    { key: "out_of_control", label: "Something out of my control" },
  ],
  thought: [
    { key: "recurring", label: "A thought I keep returning to" },
    { key: "sudden", label: "One that just showed up" },
    { key: "comparison", label: "Comparing myself to someone" },
    { key: "future", label: "Worry about what's ahead" },
  ],
  body: [
    { key: "tired", label: "I'm tired or under-slept" },
    { key: "hungry", label: "I haven't eaten well" },
    { key: "unwell", label: "I'm not feeling physically well" },
    { key: "overstimulated", label: "Too much noise or stimulation today" },
  ],
  unsure: [
    { key: "just_is", label: "It just is what it is right now" },
    { key: "building", label: "It's been building for a while" },
    { key: "prefer_not", label: "I'd rather not dig further" },
  ],
};

// Step 3: how long this has been present — intensity/duration is a meaningful
// axis distinct from the source itself.
export const DEEPER_STEP_DURATION = [
  { key: "just_now", label: "Just started" },
  { key: "today", label: "On and off today" },
  { key: "days", label: "A few days now" },
  { key: "longer", label: "Longer than that" },
];

// Closing reflection — built from source + detail + duration. Written in
// validating language: acknowledges, doesn't advise or minimize.
export function buildReflection({ source, detail, duration, label }) {
  const durationPhrase = {
    just_now: "and it's fresh",
    today: "and it's been coming and going today",
    days: "and it's been sitting with you for a few days",
    longer: "and it's been around for a while now",
  }[duration] || "";

  const detailLabel = (DEEPER_STEP_DETAIL[source] || []).find((d) => d.key === detail)?.label?.toLowerCase();
  const sourceLabel = (DEEPER_STEP_SOURCE.find((s) => s.key === source)?.label || "").toLowerCase();

  let core;
  if (source === "unsure") {
    core = `Feeling ${label?.toLowerCase()} without a clear reason ${durationPhrase} makes sense too — not everything needs a clean explanation right away.`;
  } else if (detailLabel) {
    core = `Feeling ${label?.toLowerCase()} because of ${detailLabel} ${durationPhrase} makes sense.`;
  } else {
    core = `Feeling ${label?.toLowerCase()} about ${sourceLabel} ${durationPhrase} makes sense.`;
  }

  return core;
}

// A gentle, optional next step — one small suggestion, not a directive.
// Keyed by the most specific narrowing point (detail), falling back to
// source-level suggestions for paths with no detail step (e.g. "unsure").
const DETAIL_SUGGESTIONS = {
  someone_close: "If it feels right, a short honest message to them might lighten this — no need to solve anything, just to say it out loud to someone.",
  someone_new: "New relationships carry extra uncertainty. Give it a little more time before deciding what it means.",
  myself: "Try writing the same thought down as if a friend said it to you. Notice if you'd respond to them the way you're responding to yourself.",
  people_general: "This kind of feeling often eases with one small, low-stakes interaction — even a short one.",
  already_happened: "What's done is done, but how you carry it forward is still yours to choose. No rush on that.",
  coming_up: "Naming one small thing you can prepare for it — even something tiny — can take some of the weight off.",
  ongoing: "For things without a clear end, it can help to focus on just the next day, not the whole stretch.",
  out_of_control: "For things outside your control, the useful question is usually what's still inside it, even something small.",
  recurring: "Recurring thoughts often ease when they're actually finished, not avoided. What would 'finishing' this one look like?",
  sudden: "Sudden thoughts don't always mean much on their own. Give it a bit before deciding it's important.",
  comparison: "Comparison rarely uses complete information. You're seeing their outside and your whole inside.",
  future: "Worry about the future often shrinks when it's aimed at just tomorrow instead of everything at once.",
  tired: "This one has a clear, unglamorous fix: rest, if you can get any tonight.",
  hungry: "Worth checking — sometimes this feeling is just your body's way of asking for fuel.",
  unwell: "Be a little more gentle with yourself today than usual. Your body's already doing a lot of work.",
  overstimulated: "A few minutes somewhere quiet, away from screens and noise, might help more than it seems like it would.",
  just_is: "Not everything needs a next step right now. This can just be noticed.",
  building: "Things that build slowly are worth naming to someone eventually — even just to yourself, later, in writing.",
};

const SOURCE_FALLBACK_SUGGESTIONS = {
  unsure: "If it's still unclear later, that's alright — some feelings take a while to reveal what they're about.",
};

export function getGentleSuggestion({ source, detail }) {
  return DETAIL_SUGGESTIONS[detail] || SOURCE_FALLBACK_SUGGESTIONS[source] || null;
}
