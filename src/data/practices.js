// Practice definitions. Breathing goals are grounded in real numbers:
// resonant breathing (~5-6 breaths/min) is the standard calming target, and
// systematic reviews find ~5 minutes is the threshold where therapeutic
// benefit becomes meaningful, while shorter sessions still help as a reset.
// A 4-4-6 cycle (~14s) means 10 breaths ≈ 2.5 min (quick reset) and
// ~20 breaths ≈ 5 min (the researched "real" session length).

export const PRACTICES = [
  {
    key: "breathe-quick",
    type: "breathe",
    title: "Quick breath",
    subtitle: "10 breaths · about 2 min",
    goalBreaths: 10,
    pattern: { in: 4, hold: 4, out: 6 },
  },
  {
    key: "breathe-long",
    type: "breathe",
    title: "Full reset",
    subtitle: "20 breaths · about 5 min",
    goalBreaths: 20,
    pattern: { in: 4, hold: 4, out: 6 },
  },
  {
    key: "gratitude",
    type: "gratitude",
    title: "Gratitude practice",
    subtitle: "3 things · about 2 min",
    goalItems: 3,
    prompts: [
      "Something small that went right today",
      "Someone who made today a little easier",
      "Something about your body or health you can appreciate",
    ],
  },
  {
    key: "body-scan",
    type: "bodyscan",
    title: "Body scan",
    subtitle: "5 checkpoints · about 3 min",
    checkpoints: [
      "Notice your feet and legs. Any tension?",
      "Notice your stomach and chest. Is your breath shallow or deep?",
      "Notice your shoulders. Are they raised or relaxed?",
      "Notice your jaw and face. Any clenching?",
      "Take one full breath, noticing your whole body at once.",
    ],
  },
  {
    key: "grounding-54321",
    type: "grounding",
    title: "5-4-3-2-1 grounding",
    subtitle: "5 senses · about 3 min",
    // Well-established sensory grounding technique used in CBT/DBT for
    // anxiety, overwhelm, and racing thoughts — shifts attention from
    // internal spiraling to neutral external sensory input.
    steps: [
      { count: 5, sense: "see", prompt: "Name 5 things you can see around you right now." },
      { count: 4, sense: "touch", prompt: "Notice 4 things you can feel or touch." },
      { count: 3, sense: "hear", prompt: "Listen for 3 distinct sounds nearby." },
      { count: 2, sense: "smell", prompt: "Identify 2 things you can smell." },
      { count: 1, sense: "taste", prompt: "Notice 1 thing you can taste right now." },
    ],
  },
  {
    key: "muscle-relaxation",
    type: "pmr",
    title: "Progressive muscle relaxation",
    subtitle: "8 muscle groups · about 6 min",
    // Jacobson's progressive muscle relaxation: tense each group for a few
    // seconds while inhaling, then release suddenly on the exhale. Standard
    // order works bottom-to-top or top-to-bottom; this uses a common
    // top-to-bottom sequence since it pairs naturally with the body scan.
    tenseSeconds: 6,
    releaseSeconds: 12,
    groups: [
      { name: "Forehead & eyes", instruction: "Raise your eyebrows and squeeze your eyes shut." },
      { name: "Jaw", instruction: "Clench your jaw and press your lips together." },
      { name: "Shoulders", instruction: "Raise your shoulders up toward your ears." },
      { name: "Arms & hands", instruction: "Make fists and tense your entire arms." },
      { name: "Chest & stomach", instruction: "Tighten your chest and pull your stomach in." },
      { name: "Buttocks & hips", instruction: "Squeeze your glutes and hips together." },
      { name: "Legs", instruction: "Tighten your thighs and calves." },
      { name: "Feet", instruction: "Curl your toes tightly downward." },
    ],
  },
  {
    key: "wim-hof",
    type: "wimhof",
    title: "Wim Hof breathing",
    subtitle: "3 rounds · about 12 min",
    // A more intense practice than the others here — controlled
    // hyperventilation followed by breath retention. Real, credible source
    // material, but with a real safety profile too: can cause lightheaded-
    // ness or, rarely, loss of consciousness. Never near water, never while
    // driving, never standing. This is surfaced clearly before starting,
    // not buried in fine print.
    rounds: 3,
    breathsPerRound: 30,
    recoveryHoldSeconds: 15,
    safetyNote:
      "Always sit or lie down somewhere safe. Never practice in or near water, while driving, or standing up. Some lightheadedness or tingling is normal — if anything feels wrong, stop and breathe normally.",
  },
];
