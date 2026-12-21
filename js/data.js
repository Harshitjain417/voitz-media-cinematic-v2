/* Site contact, approved social links, homepage services and portfolio media. */
window.SITE = {
  name: "Voitz Media",
  short: "vm",
  domain: "voitzmedia.studio",
  email: "hello@voitzmedia.studio",
  bookingUrl: "",
  socials: {},
  showreel: "assets/videos/showreel.mp4"
};

/* ---------------------------------------------------------
   TEAM EXPERIENCE WALL
   IMPORTANT: Only list brands you have personally worked on,
   and check your current employment contract / NDA before
   naming them publicly.
   --------------------------------------------------------- */
window.EXPERIENCE = [
  { name: "Motilal Oswal", k: "motilal", logo: "assets/logos/motilal.png" },
  { name: "Vested Finance", k: "vested", logo: "assets/logos/vested.svg" },
  { name: "Gravitas", k: "gravitas", logo: "assets/logos/gravitas.png" },
  { name: "RamMudra", k: "rammudra", logo: "assets/logos/rammudra.png" }
];

window.SERVICES = [
  { name: "Market & product explainers", desc: "Follow one example from start to finish, whether it’s an options trade or an ETF purchase." },
  { name: "Launch films", desc: "Fund launches, app releases and feature drops, built like product launches rather than press releases." },
  { name: "Always-on short-form", desc: "A recurring series for Reels, Shorts and LinkedIn, with a consistent style across episodes." },
  { name: "Talking-head & founder content", desc: "Turn your analysts, PMs and founders into creators, with premium edits, B-roll and data-viz." },
  { name: "UI & data motion", desc: "Charts, dashboards and app flows rebuilt as crisp, on-brand motion graphics." },
  { name: "Performance ad creative", desc: "Hook-tested ad variations for Meta, YouTube and LinkedIn, with disclosures designed in from frame one." }
];
/* The work section. Every item has an id; its files live in WORK.base:
   <id>.mp4 (full video), <id>.webp (poster), reels also <id>-loop.mp4 (4 s hover preview),
   long-form also <id>-strip.webp (frames for the timeline). d = length in seconds.
   Change base to the video host's address when the files move there. */
window.WORK = {
  base: "assets/work/",
  brands: {
    motilal: { name: "Motilal Oswal", c: ["#2b2a6b", "#3d3b8e"] },
    vested: { name: "Vested Finance", c: ["#002852", "#0b3f78"] },
    gravitas: { name: "Gravitas", c: ["#0f4a86", "#1c65ae"] },
    rammudra: { name: "RamMudra", c: ["#561414", "#7c2020"] }
  },
  reels: [
    { b: "motilal", t: "3 undervalued stocks", id: "mo-undervalued" },
    { b: "rammudra", t: "14 lakh coins of Kuber", id: "rm-kuber" },
    { b: "gravitas", t: "Options, made simple", id: "gravitas" },
    { b: "motilal", t: "LIC bought 3 stocks", id: "mo-lic" },
    { b: "rammudra", t: "What backs your gold", id: "rm-peeche" },
    { b: "motilal", t: "The businesses behind one order", id: "mo-business" },
    { b: "rammudra", t: "Recycled gold", id: "rm-recycled" },
    { b: "motilal", t: "3 defence stocks", id: "mo-defence" }
  ],
  longs: [
    { b: "motilal", t: "5 red flags", id: "mo-redflags", d: 675.9 },
    { b: "vested", t: "Why own US stocks", id: "vested-ad", d: 64 },
    { b: "motilal", t: "5 surprising Q2 results", id: "mo-q2", d: 743.5 }
  ]
};
