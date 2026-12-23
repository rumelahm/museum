// Seasonal palette system. Northern-hemisphere meteorological seasons by default —
// swap getCurrentSeason's month ranges if the person is in the southern hemisphere.

export function getCurrentSeason(date = new Date()) {
  const m = date.getMonth(); // 0 = Jan
  if (m === 11 || m === 0 || m === 1) return "winter";
  if (m >= 2 && m <= 4) return "spring";
  if (m >= 5 && m <= 7) return "summer";
  return "autumn"; // 8,9,10
}

// Each season: deep, slightly moody background gradient (darker than before, per feedback)
// plus accent colors used for leaves, cards, and the forest/primary action color.
export const SEASON_THEMES = {
  summer: {
    bgTop: "#1F3D2A",
    bgMid: "#16311F",
    bgBottom: "#0F2617",
    card: "#F4F8EE",
    cardBorder: "#DCE9CE",
    leafPrimary: "#6FAE68",
    leafSecondary: "#3F7A46",
    forest: "#3E7A44",
    headingText: "#F4F8EE",
    headingTextOnCard: "#254A2C",
    bodyTextOnCard: "#375C3D",
    mutedTextOnCard: "#7B9B7E",
    frameWood: "#3A2E1F",
    frameWoodText: "#C9B48C",
  },
  autumn: {
    bgTop: "#3A2415",
    bgMid: "#2E1B0F",
    bgBottom: "#22140A",
    card: "#FBF3E7",
    cardBorder: "#E8D4B8",
    leafPrimary: "#C6793B",
    leafSecondary: "#8A4A24",
    forest: "#A85A2A",
    headingText: "#FBF3E7",
    headingTextOnCard: "#4A2E15",
    bodyTextOnCard: "#6B4526",
    mutedTextOnCard: "#A88562",
    frameWood: "#4A331F",
    frameWoodText: "#D8B98C",
  },
  winter: {
    bgTop: "#1B2733",
    bgMid: "#141E28",
    bgBottom: "#0E161E",
    card: "#EEF3F7",
    cardBorder: "#CFDBE4",
    leafPrimary: "#7FA3BD",
    leafSecondary: "#4A6C85",
    forest: "#3E647E",
    headingText: "#EEF3F7",
    headingTextOnCard: "#1F3648",
    bodyTextOnCard: "#3A5568",
    mutedTextOnCard: "#7C93A2",
    frameWood: "#2C2E33",
    frameWoodText: "#B8C4CC",
  },
  spring: {
    bgTop: "#25402A",
    bgMid: "#1B331F",
    bgBottom: "#132817",
    card: "#F6F9EE",
    cardBorder: "#DFEACB",
    leafPrimary: "#8FC17E",
    leafSecondary: "#4F8F5A",
    forest: "#4A8A50",
    headingText: "#F6F9EE",
    headingTextOnCard: "#274A2C",
    bodyTextOnCard: "#3D6242",
    mutedTextOnCard: "#82A184",
    frameWood: "#3D3320",
    frameWoodText: "#CDBE96",
  },
};

export function getSeasonalColors(date = new Date()) {
  return SEASON_THEMES[getCurrentSeason(date)];
}

// Static (non-seasonal) tokens that stay the same across themes.
export const staticColors = {
  navInactive: "rgba(255,255,255,0.55)",
  navActiveBg: "rgba(255,255,255,0.16)",
};

// Font families — Fredoka is the bubbly display face for the wordmark and
// key headings; Nunito is a friendly, readable body face.
export const fonts = {
  displaySemibold: "Fredoka_600SemiBold",
  displayBold: "Fredoka_700Bold",
  bodySemibold: "Nunito_600SemiBold",
  bodyBold: "Nunito_700Bold",
  bodyExtraBold: "Nunito_800ExtraBold",
};

// Red -> green spectrum for the 1-10 rating (stays constant across seasons for legibility).
export function colorForRating(r) {
  const stops = [
    { r: 1, c: [219, 138, 122] },
    { r: 4, c: [224, 178, 120] },
    { r: 6, c: [214, 201, 140] },
    { r: 8, c: [150, 189, 138] },
    { r: 10, c: [96, 148, 99] },
  ];
  let lo = stops[0], hi = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (r >= stops[i].r && r <= stops[i + 1].r) { lo = stops[i]; hi = stops[i + 1]; break; }
  }
  const span = hi.r - lo.r || 1;
  const t = (r - lo.r) / span;
  const c = lo.c.map((v, i) => Math.round(v + (hi.c[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
