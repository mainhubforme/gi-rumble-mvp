"use strict";

const STYLE_ADVANTAGE = {
  CRUSH: ["RUSH"],
  RUSH: ["FOCUS"],
  FOCUS: ["TRICK"],
  TRICK: ["CRUSH"],
  SWEEP: ["RUSH", "TRICK"],
};

const ATTACK_ANIM = {
  RUSH: {
    row: "RUSH",
    distance: 202,
    duration: 560,
    impact: "#ff4f5e",
    fxClass: "rush",
    frameDurations: [96, 112, 168, 132],
    reach: 138,
  },
  CRUSH: {
    row: "CRUSH",
    distance: 188,
    duration: 620,
    impact: "#ff9f1c",
    fxClass: "crush",
    frameDurations: [124, 132, 188, 144],
    reach: 120,
  },
  FOCUS: {
    row: "FOCUS",
    distance: 176,
    duration: 580,
    impact: "#80ed99",
    fxClass: "focus",
    frameDurations: [108, 124, 160, 132],
    reach: 124,
  },
  TRICK: {
    row: "TRICK",
    distance: 194,
    duration: 560,
    impact: "#4cc9f0",
    fxClass: "trick",
    frameDurations: [100, 118, 156, 136],
    reach: 130,
  },
  SWEEP: {
    row: "SWEEP",
    distance: 208,
    duration: 600,
    impact: "#ffd166",
    fxClass: "sweep",
    frameDurations: [112, 126, 176, 130],
    reach: 136,
  },
};

const MOVE_KIND_CONFIG = {
  JAB: {
    label: "Jab",
    reachBonus: 8,
    hitBonus: 0.03,
    damageScale: 0.95,
    pushback: 14,
    telegraph: "Needle Snap",
  },
  KICK: {
    label: "Kick",
    reachBonus: 18,
    hitBonus: -0.01,
    damageScale: 1.08,
    pushback: 24,
    telegraph: "Leg Chamber",
  },
  SLAP: {
    label: "Slap",
    reachBonus: 10,
    hitBonus: 0.04,
    damageScale: 0.88,
    pushback: 12,
    comboChance: 0.28,
    comboScale: 0.42,
    telegraph: "Open Palm",
  },
  PROJECTILE: {
    label: "Projectile",
    reachBonus: 86,
    hitBonus: 0.08,
    damageScale: 1.02,
    pushback: 30,
    telegraph: "GI Charge Shot",
  },
  SHOCK: {
    label: "Shock",
    reachBonus: 26,
    hitBonus: 0.07,
    damageScale: 0.98,
    pushback: 22,
    telegraph: "Electro Surge",
  },
  SPIN: {
    label: "Spin",
    reachBonus: 36,
    hitBonus: 0.03,
    damageScale: 1.14,
    pushback: 34,
    telegraph: "Spin Windup",
  },
  UPPERCUT: {
    label: "Uppercut",
    reachBonus: 20,
    hitBonus: -0.02,
    damageScale: 1.24,
    pushback: 28,
    telegraph: "Rise Burst",
  },
  BODY: {
    label: "Body",
    reachBonus: 12,
    hitBonus: 0.0,
    damageScale: 1.1,
    pushback: 20,
    telegraph: "Body Drive",
  },
};

const SPRITE_META = {
  frameSize: 320,
  framesPerRow: 4,
  rowByAnim: {
    IDLE: 0,
    JAB: 1,
    KICK: 2,
    SLAP: 3,
    UPPERCUT: 4,
    PROJECTILE: 5,
    SHOCK: 6,
    SPIN: 7,
    BODY: 8,
    HIT: 9,
  },
};

const MOVE_KIND_TO_ANIM = {
  JAB: "JAB",
  KICK: "KICK",
  SLAP: "SLAP",
  UPPERCUT: "UPPERCUT",
  PROJECTILE: "PROJECTILE",
  SHOCK: "SHOCK",
  SPIN: "SPIN",
  BODY: "BODY",
};

const STYLE_ACCENTS = {
  RUSH: "#ff4f5e",
  CRUSH: "#ff9f1c",
  FOCUS: "#80ed99",
  TRICK: "#4cc9f0",
  SWEEP: "#ffd166",
};

const GI_STANCES = [
  { id: "ACID", label: "Acid", color: "#84cc16", beats: "MUCUS" },
  { id: "MUCUS", label: "Mucus", color: "#38bdf8", beats: "PERISTALSIS" },
  { id: "PERISTALSIS", label: "Peristalsis", color: "#fb7185", beats: "ACID" },
];

const STANCE_BY_ID = Object.fromEntries(GI_STANCES.map((stance) => [stance.id, stance]));

const KEY_BINDINGS = new Set([
  "a",
  "d",
  "w",
  "s",
  "f",
  "j",
  "l",
  "i",
  "k",
  "h",
  "n",
  "m",
]);
const ROUND_TARGET = 2;
const DEFAULT_STAGE_DISTANCE = 176;
const SELECT_ROSTER_COLUMNS = 4;
const RPS_COUNTDOWN_STEPS = ["3", "2", "1", "FIGHT!"];
const RPS_COUNTDOWN_STEP_MS = 560;
const RPS_PICK_WINDOW_MS = 5000;

function m(name, style, power, speed, accuracy, tier, kind = "BODY") {
  return { name, style, power, speed, accuracy, tier, kind };
}

const ROSTER = [
  {
    id: "mouth",
    name: "Mouth",
    color: "#ff6f91",
    maxHp: 300,
    stats: { power: 58, speed: 68, accuracy: 74 },
    signature: {
      title: "Taste Storm",
      line: "Oral combo chain engaged",
      cutinA: "#ff8fab",
      cutinB: "#f94144",
    },
    profile: {
      power: ["Carb", "Sugar", "Mixed"],
      speed: ["Soft", "Mixed", "Liquid"],
      accuracy: ["Sweet", "Salty", "Umami"],
    },
    moves: {
      basic: [
        m("Incisor Jab", "RUSH", 2, 3, 2, "basic", "JAB"),
        m("Tongue Slap", "TRICK", 1, 2, 3, "basic", "SLAP"),
        m("Molar Kick", "SWEEP", 3, 2, 1, "basic", "KICK"),
      ],
      advanced: [
        m("Saliva Shot", "FOCUS", 2, 2, 4, "advanced", "PROJECTILE"),
        m("Jawline Upper", "CRUSH", 4, 1, 2, "advanced", "UPPERCUT"),
      ],
      special: [
        m("Umami Fireball", "FOCUS", 4, 3, 4, "special", "PROJECTILE"),
        m("Bite Barrage Spin", "SWEEP", 3, 5, 2, "special", "SPIN"),
      ],
    },
  },
  {
    id: "esophagus",
    name: "Esophagus",
    color: "#ff8b6f",
    maxHp: 290,
    stats: { power: 50, speed: 72, accuracy: 58 },
    signature: {
      title: "Peristaltic Drive",
      line: "Wave compression overload",
      cutinA: "#ffd166",
      cutinB: "#f3722c",
    },
    profile: {
      power: ["Protein", "Fiber", "Starch"],
      speed: ["Liquid", "Broth", "Smoothie"],
      accuracy: ["Neutral", "Salty", "Sour"],
    },
    moves: {
      basic: [
        m("Peristaltic Jab", "RUSH", 2, 4, 1, "basic", "JAB"),
        m("Tunnel Slap", "TRICK", 2, 3, 2, "basic", "SLAP"),
        m("Bolus Knee", "SWEEP", 3, 2, 1, "basic", "KICK"),
      ],
      advanced: [
        m("Reflux Reversal", "TRICK", 2, 4, 3, "advanced", "BODY"),
        m("Valve Roundhouse", "SWEEP", 3, 3, 2, "advanced", "SPIN"),
      ],
      special: [
        m("Bolus Firestream", "FOCUS", 4, 5, 2, "special", "PROJECTILE"),
        m("Sphincter Shock Ring", "FOCUS", 5, 2, 2, "special", "SHOCK"),
      ],
    },
  },
  {
    id: "stomach",
    name: "Stomach",
    color: "#f28482",
    maxHp: 340,
    stats: { power: 76, speed: 40, accuracy: 56 },
    signature: {
      title: "Acid Core",
      line: "Corrosive pressure break",
      cutinA: "#f9844a",
      cutinB: "#f94144",
    },
    profile: {
      power: ["Protein", "Fat", "Mixed"],
      speed: ["Gel", "Chunky", "Mixed"],
      accuracy: ["Sour", "Bitter", "Umami"],
    },
    moves: {
      basic: [
        m("Acid Straight", "RUSH", 3, 1, 2, "basic", "JAB"),
        m("Churn Backhand", "TRICK", 3, 1, 1, "basic", "SLAP"),
        m("Pyloric Kick", "SWEEP", 2, 2, 2, "basic", "KICK"),
      ],
      advanced: [
        m("Gastric Burst", "CRUSH", 4, 2, 2, "advanced", "UPPERCUT"),
        m("Pepsin Lance", "FOCUS", 3, 2, 4, "advanced", "PROJECTILE"),
      ],
      special: [
        m("Acid Fireball", "FOCUS", 5, 3, 3, "special", "PROJECTILE"),
        m("Digestive Cyclone Kick", "SWEEP", 6, 1, 2, "special", "SPIN"),
      ],
    },
  },
  {
    id: "small-intestine",
    name: "Small Intestine",
    color: "#f9c74f",
    maxHp: 310,
    stats: { power: 60, speed: 66, accuracy: 68 },
    signature: {
      title: "Absorption Burst",
      line: "Villi overclock chain",
      cutinA: "#f9c74f",
      cutinB: "#90be6d",
    },
    profile: {
      power: ["Carb", "Vitamin", "Mineral"],
      speed: ["Puree", "Soft", "Layered"],
      accuracy: ["Sweet", "Umami", "Herbal"],
    },
    moves: {
      basic: [
        m("Villi Jab", "RUSH", 2, 3, 3, "basic", "JAB"),
        m("Jejunum Slap", "TRICK", 2, 2, 3, "basic", "SLAP"),
        m("Absorb Snap Kick", "SWEEP", 2, 3, 2, "basic", "KICK"),
      ],
      advanced: [
        m("Jejunum Jolt", "RUSH", 3, 4, 3, "advanced", "BODY"),
        m("Ileum Lariat", "SWEEP", 3, 3, 3, "advanced", "SPIN"),
      ],
      special: [
        m("Enzyme Arc Bolt", "FOCUS", 4, 4, 5, "special", "PROJECTILE"),
        m("Peristaltic Spiral Kick", "SWEEP", 4, 5, 3, "special", "SPIN"),
      ],
    },
  },
  {
    id: "large-intestine",
    name: "Large Intestine",
    color: "#90be6d",
    maxHp: 330,
    stats: { power: 68, speed: 46, accuracy: 52 },
    signature: {
      title: "Pressure Transit",
      line: "High-compression release",
      cutinA: "#90be6d",
      cutinB: "#577590",
    },
    profile: {
      power: ["Fiber", "Mineral", "Starch"],
      speed: ["Fibrous", "Solid", "Chunky"],
      accuracy: ["Bitter", "Salty", "Neutral"],
    },
    moves: {
      basic: [
        m("Fiber Hook", "CRUSH", 3, 1, 1, "basic", "JAB"),
        m("Haustral Slap", "TRICK", 2, 2, 2, "basic", "SLAP"),
        m("Colon Knee", "SWEEP", 3, 2, 1, "basic", "KICK"),
      ],
      advanced: [
        m("Bloat Bash", "CRUSH", 4, 2, 2, "advanced", "BODY"),
        m("Pressure Pulse", "FOCUS", 3, 2, 3, "advanced", "PROJECTILE"),
      ],
      special: [
        m("Transit Shockwave", "FOCUS", 5, 3, 2, "special", "SHOCK"),
        m("Mega Motility Spin", "SWEEP", 6, 2, 1, "special", "SPIN"),
      ],
    },
  },
  {
    id: "liver",
    name: "Liver",
    color: "#8f5df7",
    maxHp: 320,
    stats: { power: 62, speed: 54, accuracy: 72 },
    signature: {
      title: "Tri-Lobe Verdict",
      line: "Purple detox overload",
      cutinA: "#c084fc",
      cutinB: "#7c3aed",
    },
    profile: {
      power: ["Fat", "Vitamin", "Electrolyte"],
      speed: ["Liquid", "Layered", "Mixed"],
      accuracy: ["Umami", "Bitter", "Savory"],
    },
    moves: {
      basic: [
        m("Detox Palm", "RUSH", 2, 2, 4, "basic", "JAB"),
        m("Filter Slap", "TRICK", 2, 3, 3, "basic", "SLAP"),
        m("Hepatic Heel Kick", "SWEEP", 3, 2, 2, "basic", "KICK"),
      ],
      advanced: [
        m("Bile Arc", "FOCUS", 3, 3, 3, "advanced", "PROJECTILE"),
        m("Glycogen Upper", "CRUSH", 4, 2, 2, "advanced", "UPPERCUT"),
      ],
      special: [
        m("Portal Purple Fireball", "FOCUS", 5, 3, 5, "special", "PROJECTILE"),
        m("Tri-Lobe Shock", "FOCUS", 5, 3, 3, "special", "SHOCK"),
      ],
    },
  },
  {
    id: "pancreas",
    name: "Pancreas",
    color: "#f4d35e",
    maxHp: 295,
    stats: { power: 74, speed: 70, accuracy: 64 },
    signature: {
      title: "Islet Overdrive",
      line: "Endocrine storm ignition",
      cutinA: "#f4d35e",
      cutinB: "#f8961e",
    },
    profile: {
      power: ["Sugar", "Carb", "Protein"],
      speed: ["Smoothie", "Liquid", "Soft"],
      accuracy: ["Sweet", "Sour", "Spicy"],
    },
    moves: {
      basic: [
        m("Islet Jab", "RUSH", 3, 4, 2, "basic", "JAB"),
        m("Enzyme Slap", "TRICK", 3, 3, 3, "basic", "SLAP"),
        m("Duct Side Kick", "SWEEP", 2, 4, 3, "basic", "KICK"),
      ],
      advanced: [
        m("Glucagon Uppercut", "CRUSH", 4, 3, 2, "advanced", "UPPERCUT"),
        m("Sugar Snap Bolt", "FOCUS", 3, 5, 3, "advanced", "PROJECTILE"),
      ],
      special: [
        m("Endocrine Lightning", "FOCUS", 5, 4, 4, "special", "SHOCK"),
        m("Pancrea Spin Cutter", "SWEEP", 4, 6, 3, "special", "SPIN"),
      ],
    },
  },
  {
    id: "gallbladder",
    name: "Gallbladder",
    color: "#577590",
    maxHp: 325,
    stats: { power: 80, speed: 58, accuracy: 50 },
    signature: {
      title: "Emerald Pressure",
      line: "Biliary discharge rupture",
      cutinA: "#84cc16",
      cutinB: "#166534",
    },
    profile: {
      power: ["Fat", "Electrolyte", "Mixed"],
      speed: ["Gel", "Liquid", "Chunky"],
      accuracy: ["Bitter", "Sour", "Savory"],
    },
    moves: {
      basic: [
        m("Bile Jab", "RUSH", 3, 2, 2, "basic", "JAB"),
        m("Duct Slap", "TRICK", 3, 1, 3, "basic", "SLAP"),
        m("Stone Kick", "SWEEP", 2, 3, 2, "basic", "KICK"),
      ],
      advanced: [
        m("Gall Lash", "SWEEP", 4, 3, 2, "advanced", "SPIN"),
        m("Concentrate Crush", "CRUSH", 5, 2, 2, "advanced", "BODY"),
      ],
      special: [
        m("Biliary Fire Orb", "FOCUS", 6, 2, 3, "special", "PROJECTILE"),
        m("Emerald Shocklash", "FOCUS", 5, 4, 4, "special", "SHOCK"),
      ],
    },
  },
];

const ORGAN_PROJECTILE_CLASS = {
  mouth: {
    PROJECTILE: "proj-mouth-tooth",
    SHOCK: "proj-mouth-spark",
  },
  esophagus: {
    PROJECTILE: "proj-esophagus-bolus",
    SHOCK: "proj-esophagus-wave",
  },
  stomach: {
    PROJECTILE: "proj-stomach-acid",
    SHOCK: "proj-stomach-corrode",
  },
  "small-intestine": {
    PROJECTILE: "proj-small-enzyme",
    SHOCK: "proj-small-villi",
  },
  "large-intestine": {
    PROJECTILE: "proj-large-fiber",
    SHOCK: "proj-large-pressure",
  },
  liver: {
    PROJECTILE: "proj-liver-detox",
    SHOCK: "proj-liver-plasma",
  },
  pancreas: {
    PROJECTILE: "proj-pancreas-insulin",
    SHOCK: "proj-pancreas-zap",
  },
  gallbladder: {
    PROJECTILE: "proj-gall-bile",
    SHOCK: "proj-gall-burst",
  },
};

const IMPACT_POSE_BY_KIND = {
  JAB: { y: 48, scale: 1.0, p1x: 38, p2x: 62 },
  KICK: { y: 67, scale: 1.2, p1x: 40, p2x: 60 },
  SLAP: { y: 44, scale: 1.05, p1x: 36, p2x: 64 },
  UPPERCUT: { y: 31, scale: 1.15, p1x: 42, p2x: 58 },
  PROJECTILE: { y: 49, scale: 1.1, p1x: 48, p2x: 52 },
  SHOCK: { y: 47, scale: 1.2, p1x: 47, p2x: 53 },
  SPIN: { y: 50, scale: 1.25, p1x: 46, p2x: 54 },
  BODY: { y: 55, scale: 1.2, p1x: 44, p2x: 56 },
};

const COMIC_SFX_BY_KIND = {
  JAB: ["POW!", "BAM!", "KAP!"],
  KICK: ["THWACK!", "WHAM!", "KRAK!"],
  SLAP: ["SMACK!", "WHAP!", "SLAP!"],
  UPPERCUT: ["KR-BOOM!", "UP-CRACK!", "BLAOW!"],
  PROJECTILE: ["BLAST!", "PEW!", "BOOM!"],
  SHOCK: ["ZAP!", "KZZZT!", "BZZAP!"],
  SPIN: ["WHIRL!", "WHOOSH!", "KAPOW!"],
  BODY: ["THUD!", "BOOM!", "CRUNCH!"],
};

const COMIC_SFX_MISS = ["WHIFF!", "SWISH!", "WHOOSH!", "MISS!"];

const STRIKE_TEMPO_BY_KIND = {
  JAB: 1.7,
  KICK: 2.55,
  SLAP: 2.28,
  UPPERCUT: 2.82,
  PROJECTILE: 2.5,
  SHOCK: 2.42,
  SPIN: 2.75,
  BODY: 2.35,
};

const CONTACT_FRAME_BY_KIND = {
  JAB: 1,
  KICK: 2,
  SLAP: 1,
  UPPERCUT: 2,
  PROJECTILE: 2,
  SHOCK: 2,
  SPIN: 2,
  BODY: 2,
};

const CONTACT_HOLD_MS_BY_KIND = {
  JAB: 110,
  KICK: 190,
  SLAP: 145,
  UPPERCUT: 230,
  PROJECTILE: 170,
  SHOCK: 182,
  SPIN: 205,
  BODY: 188,
};

const ATTACK_FRAME_SCRIPT_BY_KIND = {
  JAB: [0, 1, 2, 3, 2],
  KICK: [0, 1, 2, 3, 2, 1],
  SLAP: [0, 1, 2, 3, 2],
  UPPERCUT: [0, 1, 2, 3, 2, 1],
  PROJECTILE: [0, 1, 2, 3, 2],
  SHOCK: [0, 1, 2, 3, 2],
  SPIN: [0, 1, 2, 3, 2, 1],
  BODY: [0, 1, 2, 3, 2],
};

const spriteImages = {};
const selectRosterRefs = [];
const MUSIC_PATTERNS = [
  {
    melody: [[64, 67], [69], [71], [72, 76], [71], [69], [67], [64, 67]],
    bass: [40, 40, 43, 43, 45, 45, 43, 40],
    leadType: "square",
    bassType: "triangle",
    swing: 0,
  },
  {
    melody: [[67], [71], [74], [76], [74], [71], [69], [67]],
    bass: [43, 43, 45, 47, 45, 43, 40, 40],
    leadType: "triangle",
    bassType: "triangle",
    swing: 0.015,
  },
  {
    melody: [[62, 65], [67], [69], [71], [69], [67], [65], [62]],
    bass: [38, 38, 41, 43, 41, 38, 36, 36],
    leadType: "square",
    bassType: "sine",
    swing: -0.01,
  },
  {
    melody: [[65], [69], [72], [74], [72], [69], [67], [65]],
    bass: [41, 41, 43, 45, 43, 41, 38, 38],
    leadType: "triangle",
    bassType: "triangle",
    swing: 0.01,
  },
  {
    melody: [[67, 71], [72], [74], [76], [74], [72], [71], [69]],
    bass: [43, 43, 45, 47, 45, 43, 41, 41],
    leadType: "square",
    bassType: "sine",
    swing: -0.012,
  },
];
const MUSIC_STEP_MS = 292;
const AUDIO_MASTER_GAIN = 0.18;
const audioState = {
  ctx: null,
  master: null,
  toneFilter: null,
  limiter: null,
  musicStarted: false,
  musicTimer: null,
  musicStep: 0,
  noiseBuffer: null,
};

const state = {
  phase: "select",
  beatFlowToken: 0,
  pickTimeoutId: null,
  countdownText: "READY",
  pickDeadlineAt: 0,
  showdownResolveUntil: 0,
  assetsReady: false,
  spriteLoopStarted: false,
  selectIndex: [0, 1],
  selectLocked: [false, false],
  fighters: [null, null],
  roundWins: [0, 0],
  roundNumber: 1,
  beatNumber: 1,
  rollEval: [null, null],
  pendingStanceChoice: [null, null],
  stanceChoice: [null, null],
  stanceLocked: [false, false],
  stanceEdge: [0, 0],
  stanceWinner: null,
  winStreak: [0, 0],
  moveOptions: [[], []],
  moveCursor: [0, 0],
  moveLocked: [false, false],
  chosenMove: [null, null],
  previewMove: [null, null],
  stageDistance: DEFAULT_STAGE_DISTANCE,
  spriteState: [
    { anim: "IDLE", frame: 0, locked: false },
    { anim: "IDLE", frame: 0, locked: false },
  ],
  log: [],
};

const els = {
  phaseBanner: document.getElementById("phaseBanner"),
  selectScreen: document.getElementById("selectScreen"),
  matchScreen: document.getElementById("matchScreen"),
  selectRoster: document.getElementById("selectRoster"),
  selAvatar0: document.getElementById("selAvatar0"),
  selAvatar1: document.getElementById("selAvatar1"),
  selName0: document.getElementById("selName0"),
  selName1: document.getElementById("selName1"),
  selStats0: document.getElementById("selStats0"),
  selStats1: document.getElementById("selStats1"),
  selAffinity0: document.getElementById("selAffinity0"),
  selAffinity1: document.getElementById("selAffinity1"),
  selLock0: document.getElementById("selLock0"),
  selLock1: document.getElementById("selLock1"),

  p1Name: document.getElementById("p1Name"),
  p2Name: document.getElementById("p2Name"),
  p1Wins: document.getElementById("p1Wins"),
  p2Wins: document.getElementById("p2Wins"),
  p1Health: document.getElementById("p1Health"),
  p2Health: document.getElementById("p2Health"),
  p1HealthText: document.getElementById("p1HealthText"),
  p2HealthText: document.getElementById("p2HealthText"),

  arena: document.getElementById("arena"),
  projectile0: document.getElementById("projectile0"),
  projectile1: document.getElementById("projectile1"),
  fighterBox0: document.getElementById("fighterBox0"),
  fighterBox1: document.getElementById("fighterBox1"),
  fighterWrap0: document.getElementById("fighterWrap0"),
  fighterWrap1: document.getElementById("fighterWrap1"),
  fighterSprite0: document.getElementById("fighterSprite0"),
  fighterSprite1: document.getElementById("fighterSprite1"),
  moveTag0: document.getElementById("moveTag0"),
  moveTag1: document.getElementById("moveTag1"),
  caption0: document.getElementById("caption0"),
  caption1: document.getElementById("caption1"),
  arc0: document.getElementById("arc0"),
  arc1: document.getElementById("arc1"),
  styleFx0: document.getElementById("styleFx0"),
  styleFx1: document.getElementById("styleFx1"),
  impact0: document.getElementById("impact0"),
  impact1: document.getElementById("impact1"),
  damage0: document.getElementById("damage0"),
  damage1: document.getElementById("damage1"),
  fighterTag0: document.getElementById("fighterTag0"),
  fighterTag1: document.getElementById("fighterTag1"),
  specialCutin: document.getElementById("specialCutin"),
  cutinPlayer: document.getElementById("cutinPlayer"),
  cutinTitle: document.getElementById("cutinTitle"),
  cutinMove: document.getElementById("cutinMove"),
  vsMarquee: document.getElementById("vsMarquee"),
  vsMarqueeP1: document.getElementById("vsMarqueeP1"),
  vsMarqueeP2: document.getElementById("vsMarqueeP2"),
  koBanner: document.getElementById("koBanner"),
  countdownDisplay: document.getElementById("countdownDisplay"),
  inputTimerBar: document.getElementById("inputTimerBar"),
  rpsShowdown: document.getElementById("rpsShowdown"),
  rpsChipP1: document.getElementById("rpsChipP1"),
  rpsChipP2: document.getElementById("rpsChipP2"),
  rpsOutcome: document.getElementById("rpsOutcome"),
  miniRpsArena: document.getElementById("miniRpsArena"),
  miniAvatarP1: document.getElementById("miniAvatarP1"),
  miniAvatarP2: document.getElementById("miniAvatarP2"),
  miniAvatarLabelP1: document.getElementById("miniAvatarLabelP1"),
  miniAvatarLabelP2: document.getElementById("miniAvatarLabelP2"),
  miniFx: document.getElementById("miniFx"),
  sharedDice: document.getElementById("sharedDice"),
  sharedTier: document.getElementById("sharedTier"),
  strengthP1: document.getElementById("strengthP1"),
  strengthP2: document.getElementById("strengthP2"),
  matchFillP1: document.getElementById("matchFillP1"),
  matchFillP2: document.getElementById("matchFillP2"),
  rollTagsP1: document.getElementById("rollTagsP1"),
  rollTagsP2: document.getElementById("rollTagsP2"),

  attackFillP1: document.getElementById("attackFillP1"),
  attackFillP2: document.getElementById("attackFillP2"),
  attackTextP1: document.getElementById("attackTextP1"),
  attackTextP2: document.getElementById("attackTextP2"),
  lockP1: document.getElementById("lockP1"),
  lockP2: document.getElementById("lockP2"),

  log: document.getElementById("log"),
  controlsHint: document.getElementById("controlsHint"),
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomFloat(min, max) {
  return min + Math.random() * (max - min);
}

function sleep(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function midiToHz(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioState.ctx) {
    audioState.ctx = new Ctx();
    audioState.toneFilter = audioState.ctx.createBiquadFilter();
    audioState.toneFilter.type = "lowpass";
    audioState.toneFilter.frequency.setValueAtTime(6400, audioState.ctx.currentTime);
    audioState.toneFilter.Q.setValueAtTime(0.8, audioState.ctx.currentTime);
    audioState.limiter = audioState.ctx.createDynamicsCompressor();
    audioState.limiter.threshold.setValueAtTime(-16, audioState.ctx.currentTime);
    audioState.limiter.knee.setValueAtTime(28, audioState.ctx.currentTime);
    audioState.limiter.ratio.setValueAtTime(10, audioState.ctx.currentTime);
    audioState.limiter.attack.setValueAtTime(0.004, audioState.ctx.currentTime);
    audioState.limiter.release.setValueAtTime(0.19, audioState.ctx.currentTime);
    audioState.master = audioState.ctx.createGain();
    audioState.master.gain.value = AUDIO_MASTER_GAIN;
    audioState.master.connect(audioState.toneFilter);
    audioState.toneFilter.connect(audioState.limiter);
    audioState.limiter.connect(audioState.ctx.destination);
  }
  return audioState.ctx;
}

function ensureAudioReady() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === "suspended") {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playSynthTone(ctx, freq, startTime, duration, type = "square", gainValue = 0.02) {
  if (!audioState.master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  gain.gain.cancelScheduledValues(startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  const peak = Math.max(0.001, gainValue);
  const attackEnd = startTime + 0.018;
  const sustainEnd = Math.max(attackEnd + 0.01, startTime + duration - 0.04);
  gain.gain.exponentialRampToValueAtTime(peak, attackEnd);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0008, peak * 0.84), sustainEnd);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.connect(gain);
  gain.connect(audioState.master);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.08);
}

function playStartCue(ctx) {
  const t = ctx.currentTime + 0.02;
  playSynthTone(ctx, midiToHz(76), t, 0.1, "square", 0.035);
  playSynthTone(ctx, midiToHz(79), t + 0.11, 0.1, "square", 0.03);
  playSynthTone(ctx, midiToHz(83), t + 0.22, 0.14, "triangle", 0.036);
}

function playPercHit(ctx, startTime, gainAmount = 0.05, tone = 2200) {
  if (!audioState.master) return;
  const noise = ctx.createBufferSource();
  noise.buffer = getFlushNoiseBuffer(ctx);
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(tone, startTime);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0008, gainAmount * 0.42), startTime + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.115);
  noise.connect(hp);
  hp.connect(g);
  g.connect(audioState.master);
  noise.start(startTime);
  noise.stop(startTime + 0.1);
}

function tickMusic() {
  const ctx = ensureAudioReady();
  if (!ctx) return;
  const pattern = MUSIC_PATTERNS[Math.floor(audioState.musicStep / 8) % MUSIC_PATTERNS.length];
  const step = audioState.musicStep % pattern.melody.length;
  const melody = pattern.melody[step];
  const bass = pattern.bass[step % pattern.bass.length];
  const t = ctx.currentTime + 0.02 + (pattern.swing || 0);
  const octaveLift = Math.floor(audioState.musicStep / 16) % 2 === 0 ? 0 : 12;

  for (let i = 0; i < melody.length; i += 1) {
    playSynthTone(
      ctx,
      midiToHz(melody[i] + octaveLift),
      t,
      0.22,
      pattern.leadType || "square",
      0.021 / (i + 1)
    );
  }

  playSynthTone(ctx, midiToHz(bass), t, 0.3, pattern.bassType || "triangle", 0.018);
  playPercHit(ctx, t + 0.01, step % 2 === 0 ? 0.014 : 0.009, step % 2 === 0 ? 2400 : 3200);
  if (step === 3 || step === 7) {
    playPercHit(ctx, t + 0.08, 0.012, 1800);
  }
  audioState.musicStep += 1;
}

function ensureMusicStarted() {
  if (audioState.musicStarted) {
    ensureAudioReady();
    return;
  }
  const ctx = ensureAudioReady();
  if (!ctx) return;
  audioState.musicStarted = true;
  playStartCue(ctx);
  tickMusic();
  audioState.musicTimer = window.setInterval(() => {
    if (typeof document !== "undefined" && document.hidden) return;
    tickMusic();
  }, MUSIC_STEP_MS);
}

function getFlushNoiseBuffer(ctx) {
  if (audioState.noiseBuffer && audioState.noiseBuffer.sampleRate === ctx.sampleRate) {
    return audioState.noiseBuffer;
  }
  const seconds = 1.0;
  const frameCount = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    const decay = 1 - i / frameCount;
    channel[i] = (Math.random() * 2 - 1) * decay;
  }
  audioState.noiseBuffer = buffer;
  return buffer;
}

function playFlushSfx() {
  const ctx = ensureAudioReady();
  if (!ctx || !audioState.master) return;
  const t = ctx.currentTime + 0.01;

  const noise = ctx.createBufferSource();
  noise.buffer = getFlushNoiseBuffer(ctx);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1800, t);
  lp.frequency.exponentialRampToValueAtTime(120, t + 1.0);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.34, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
  noise.connect(lp);
  lp.connect(g);
  g.connect(audioState.master);
  noise.start(t);
  noise.stop(t + 1.02);

  const osc = ctx.createOscillator();
  const og = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(280, t);
  osc.frequency.exponentialRampToValueAtTime(68, t + 0.9);
  og.gain.setValueAtTime(0.0001, t);
  og.gain.linearRampToValueAtTime(0.15, t + 0.03);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.92);
  osc.connect(og);
  og.connect(audioState.master);
  osc.start(t);
  osc.stop(t + 0.95);
}

function playAttackSfx(kind, hit = true, major = false) {
  const ctx = ensureAudioReady();
  if (!ctx || !audioState.master) return;
  const t = ctx.currentTime + 0.005;
  const bite = major ? 1.25 : 1;

  if (kind === "JAB") {
    playSynthTone(ctx, 220 * bite, t, 0.06, "square", hit ? 0.06 : 0.03);
    playPercHit(ctx, t, hit ? 0.042 : 0.02, 2600);
    return;
  }

  if (kind === "KICK") {
    playSynthTone(ctx, 138 * bite, t, 0.12, "triangle", hit ? 0.07 : 0.04);
    playPercHit(ctx, t + 0.01, hit ? 0.055 : 0.03, 1400);
    return;
  }

  if (kind === "SLAP") {
    playPercHit(ctx, t, hit ? 0.062 : 0.03, 2100);
    playSynthTone(ctx, 330, t + 0.008, 0.04, "square", hit ? 0.03 : 0.016);
    return;
  }

  if (kind === "UPPERCUT") {
    playSynthTone(ctx, 150, t, 0.08, "triangle", 0.05);
    playSynthTone(ctx, 300 * bite, t + 0.05, 0.14, "sawtooth", hit ? 0.07 : 0.04);
    playPercHit(ctx, t + 0.05, hit ? 0.06 : 0.03, 1700);
    return;
  }

  if (kind === "PROJECTILE") {
    playSynthTone(ctx, 260 * bite, t, 0.09, "sawtooth", 0.04);
    playSynthTone(ctx, 420 * bite, t + 0.04, 0.14, "square", 0.045);
    playPercHit(ctx, t + 0.01, hit ? 0.04 : 0.024, 2900);
    return;
  }

  if (kind === "SHOCK") {
    playSynthTone(ctx, 480, t, 0.08, "square", 0.045);
    playSynthTone(ctx, 620, t + 0.02, 0.07, "square", 0.04);
    playPercHit(ctx, t + 0.01, 0.044, 3600);
    return;
  }

  if (kind === "SPIN") {
    playSynthTone(ctx, 170, t, 0.11, "triangle", 0.048);
    playSynthTone(ctx, 240, t + 0.06, 0.1, "triangle", 0.044);
    playPercHit(ctx, t + 0.02, 0.05, 1800);
    return;
  }

  playSynthTone(ctx, 120 * bite, t, 0.12, "triangle", hit ? 0.07 : 0.04);
  playPercHit(ctx, t + 0.01, hit ? 0.058 : 0.03, 1200);
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash *= 16777619;
  }
  return hash >>> 0;
}

function getMoveVariant(move) {
  const seed = hashString(move.name);
  const hue = seed % 360;
  const size = 0.88 + ((seed >> 7) % 7) * 0.05;
  const lungeDelta = ((seed >> 4) % 5 - 2) * 9;
  const timingDelta = ((seed >> 11) % 5 - 2) * 8;
  const impact = `hsl(${hue} 92% 62%)`;
  const tagBg = `hsl(${hue} 95% 88%)`;

  return { hue, size, lungeDelta, timingDelta, impact, tagBg };
}

function getCurrentOrCursorMove(player) {
  if (state.moveLocked[player] && state.chosenMove[player]) {
    return state.chosenMove[player];
  }
  const options = state.moveOptions[player];
  if (!options || options.length === 0) return null;
  return options[state.moveCursor[player]] || options[0];
}

function getMoveKindCfg(move) {
  return MOVE_KIND_CONFIG[move.kind] || MOVE_KIND_CONFIG.BODY;
}

function getTierRank(tier) {
  if (tier === "special") return 3;
  if (tier === "advanced") return 2;
  return 1;
}

function getMoveSynergyScore(move, evalResult) {
  if (!evalResult) return 0;
  let score = 0;
  if (evalResult.match.power) score += move.power * 2;
  if (evalResult.match.speed) score += move.speed * 2;
  if (evalResult.match.accuracy) score += move.accuracy * 2;
  score += getTierRank(move.tier);
  return score;
}

function styleEdge(a, b) {
  if (STYLE_ADVANTAGE[a] && STYLE_ADVANTAGE[a].includes(b)) {
    return 1;
  }
  if (STYLE_ADVANTAGE[b] && STYLE_ADVANTAGE[b].includes(a)) {
    return -1;
  }
  return 0;
}

function pushLog(text, meta = false) {
  const prefix =
    meta || state.phase === "select"
      ? ""
      : `R${state.roundNumber} B${state.beatNumber}: `;
  state.log.unshift(prefix + text);
  state.log = state.log.slice(0, 9);
}

function createFighter(template) {
  return {
    id: template.id,
    name: template.name,
    color: template.color,
    signature: { ...template.signature },
    maxHp: template.maxHp,
    hp: template.maxHp,
    stats: { ...template.stats },
    profile: {
      power: template.profile.power.slice(),
      speed: template.profile.speed.slice(),
      accuracy: template.profile.accuracy.slice(),
    },
    moves: {
      basic: template.moves.basic.slice(),
      advanced: template.moves.advanced.slice(),
      special: template.moves.special.slice(),
    },
  };
}

function resetBeatState() {
  state.rollEval = [null, null];
  state.pendingStanceChoice = [null, null];
  state.stanceChoice = [null, null];
  state.stanceLocked = [false, false];
  state.stanceEdge = [0, 0];
  state.stanceWinner = null;
  state.showdownResolveUntil = 0;
  state.moveOptions = [[], []];
  state.moveCursor = [0, 0];
  state.moveLocked = [false, false];
  state.chosenMove = [null, null];
  state.previewMove = [null, null];
}

function clearCombatFx(options = {}) {
  const preserveKnockdown = options.preserveKnockdown === true;

  els.fighterWrap0.classList.remove(
    "attack-right",
    "attack-left",
    "hit",
    "hit-heavy",
    "graze",
    "pushback-right",
    "pushback-left",
    "stance-hit-acid",
    "stance-hit-mucus",
    "stance-hit-peristalsis-left",
    "stance-hit-peristalsis-right"
  );
  els.fighterWrap1.classList.remove(
    "attack-right",
    "attack-left",
    "hit",
    "hit-heavy",
    "graze",
    "pushback-right",
    "pushback-left",
    "stance-hit-acid",
    "stance-hit-mucus",
    "stance-hit-peristalsis-left",
    "stance-hit-peristalsis-right"
  );

  if (preserveKnockdown) {
    els.fighterWrap0.classList.remove("ko-fall-p1", "ko-fall-p2");
    els.fighterWrap1.classList.remove("ko-fall-p1", "ko-fall-p2");
  } else {
    els.fighterWrap0.classList.remove(
      "ko-fall-p1",
      "ko-fall-p2",
      "down-p1",
      "down-p2",
      "flush-p1",
      "flush-p2"
    );
    els.fighterWrap1.classList.remove(
      "ko-fall-p1",
      "ko-fall-p2",
      "down-p1",
      "down-p2",
      "flush-p1",
      "flush-p2"
    );
    els.fighterWrap0.style.removeProperty("opacity");
    els.fighterWrap1.style.removeProperty("opacity");
  }

  els.styleFx0.classList.remove("show", "rush", "crush", "focus", "trick", "sweep");
  els.styleFx1.classList.remove("show", "rush", "crush", "focus", "trick", "sweep");
  els.styleFx0.classList.remove("jab", "kick", "slap", "projectile", "shock", "spin", "uppercut", "body");
  els.styleFx1.classList.remove("jab", "kick", "slap", "projectile", "shock", "spin", "uppercut", "body");
  els.styleFx0.style.removeProperty("--move-accent");
  els.styleFx1.style.removeProperty("--move-accent");
  els.styleFx0.style.removeProperty("--move-size");
  els.styleFx1.style.removeProperty("--move-size");

  els.impact0.classList.remove("show");
  els.impact1.classList.remove("show");
  els.impact0.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );
  els.impact1.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );
  els.impact0.style.removeProperty("--impact-x");
  els.impact1.style.removeProperty("--impact-x");
  els.impact0.style.removeProperty("--impact-y");
  els.impact1.style.removeProperty("--impact-y");
  els.impact0.style.removeProperty("--impact-scale");
  els.impact1.style.removeProperty("--impact-scale");

  els.damage0.classList.remove("show");
  els.damage1.classList.remove("show");
  els.damage0.textContent = "";
  els.damage1.textContent = "";
  els.caption0.classList.remove("show");
  els.caption1.classList.remove("show");
  els.caption0.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body",
    "kind-miss",
    "major"
  );
  els.caption1.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body",
    "kind-miss",
    "major"
  );
  els.caption0.textContent = "";
  els.caption1.textContent = "";

  els.arc0.classList.remove(
    "show",
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );
  els.arc1.classList.remove(
    "show",
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );

  els.moveTag0.classList.remove("show");
  els.moveTag1.classList.remove("show");
  els.moveTag0.textContent = "";
  els.moveTag1.textContent = "";
  els.moveTag0.style.removeProperty("--tag-bg");
  els.moveTag1.style.removeProperty("--tag-bg");
  els.fighterWrap0.style.removeProperty("--pushback-distance");
  els.fighterWrap1.style.removeProperty("--pushback-distance");

  els.projectile0.className = "projectile p1 hidden";
  els.projectile1.className = "projectile p2 hidden";
  els.projectile0.style.transition = "none";
  els.projectile1.style.transition = "none";
  els.projectile0.style.transform = "translate(0, 0)";
  els.projectile1.style.transform = "translate(0, 0)";
  els.projectile0.style.removeProperty("left");
  els.projectile0.style.removeProperty("top");
  els.projectile1.style.removeProperty("left");
  els.projectile1.style.removeProperty("top");
  els.projectile0.style.removeProperty("background");
  els.projectile1.style.removeProperty("background");
  els.projectile0.style.removeProperty("border-color");
  els.projectile1.style.removeProperty("border-color");
  els.projectile0.style.removeProperty("--proj-accent");
  els.projectile1.style.removeProperty("--proj-accent");
  els.projectile0.style.removeProperty("--proj-core");
  els.projectile1.style.removeProperty("--proj-core");

  els.specialCutin.classList.remove("show");
  els.specialCutin.style.removeProperty("--cutin-a");
  els.specialCutin.style.removeProperty("--cutin-b");
  els.cutinPlayer.textContent = "";
  els.cutinTitle.textContent = "";
  els.cutinMove.textContent = "";
  els.koBanner.classList.remove("show");
  els.koBanner.textContent = "K.O.";
  els.vsMarquee.classList.remove("show");
  els.arena.classList.remove("shake", "shake-soft", "ko-flush");
  els.fighterSprite0.classList.remove("critical");
  els.fighterSprite1.classList.remove("critical");
}

function resetSpriteState() {
  state.spriteState[0] = { anim: "IDLE", frame: 0, locked: false };
  state.spriteState[1] = { anim: "IDLE", frame: 0, locked: false };
}

function initSelectRoster() {
  if (!els.selectRoster) return;
  els.selectRoster.innerHTML = "";
  selectRosterRefs.length = 0;

  for (let idx = 0; idx < ROSTER.length; idx += 1) {
    const fighter = ROSTER[idx];
    const card = document.createElement("article");
    card.className = "roster-card";
    card.setAttribute("role", "option");
    card.setAttribute("aria-label", fighter.name);
    card.dataset.index = String(idx);

    const badgeP1 = document.createElement("span");
    badgeP1.className = "roster-badge p1";
    badgeP1.textContent = "P1";

    const badgeP2 = document.createElement("span");
    badgeP2.className = "roster-badge p2";
    badgeP2.textContent = "P2";

    const canvas = document.createElement("canvas");
    canvas.className = "roster-canvas";
    canvas.width = 96;
    canvas.height = 96;

    const name = document.createElement("p");
    name.className = "roster-card-name";
    name.textContent = fighter.name;

    const stats = document.createElement("p");
    stats.className = "roster-card-stats";
    stats.textContent = `P${fighter.stats.power} S${fighter.stats.speed} A${fighter.stats.accuracy}`;

    const profile = document.createElement("p");
    profile.className = "roster-card-profile";
    profile.textContent = `${fighter.profile.power[0]} • ${fighter.profile.speed[0]} • ${fighter.profile.accuracy[0]}`;

    card.appendChild(badgeP1);
    card.appendChild(badgeP2);
    card.appendChild(canvas);
    card.appendChild(name);
    card.appendChild(stats);
    card.appendChild(profile);
    els.selectRoster.appendChild(card);

    selectRosterRefs.push({ root: card, canvas, fighterId: fighter.id, idx });
  }
}

function renderSelectRoster() {
  for (const ref of selectRosterRefs) {
    const p1Here = state.selectIndex[0] === ref.idx;
    const p2Here = state.selectIndex[1] === ref.idx;

    ref.root.classList.remove("p1-cursor", "p2-cursor", "locked-p1", "locked-p2");
    if (p1Here) {
      ref.root.classList.add(state.selectLocked[0] ? "locked-p1" : "p1-cursor");
    }
    if (p2Here) {
      ref.root.classList.add(state.selectLocked[1] ? "locked-p2" : "p2-cursor");
    }

    ref.root.setAttribute("aria-selected", p1Here || p2Here ? "true" : "false");
  }
}

function preloadSpriteSheets() {
  const ids = [...new Set(ROSTER.map((f) => f.id))];
  const loads = ids.map(
    (id) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          spriteImages[id] = img;
          resolve();
        };
        img.onerror = () => {
          reject(new Error(`Failed to load sprite sheet for ${id}`));
        };
        img.src = `assets/sprites/${id}.png`;
      })
  );

  return Promise.all(loads);
}

function drawSpriteFrameToCanvas(canvas, fighterId, anim, frame, mirror = false) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const image = spriteImages[fighterId];
  if (!image) {
    return;
  }

  const row = SPRITE_META.rowByAnim[anim] ?? SPRITE_META.rowByAnim.IDLE;
  const frameIdx = clamp(frame, 0, SPRITE_META.framesPerRow - 1);

  const sx = frameIdx * SPRITE_META.frameSize;
  const sy = row * SPRITE_META.frameSize;
  const s = SPRITE_META.frameSize;

  if (mirror) {
    ctx.save();
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(image, sx, sy, s, s, 0, 0, canvas.width, canvas.height);
    ctx.restore();
    return;
  }

  ctx.drawImage(image, sx, sy, s, s, 0, 0, canvas.width, canvas.height);
}

function drawSpriteFrame(player, fighter, anim, frame) {
  const canvas = player === 0 ? els.fighterSprite0 : els.fighterSprite1;
  drawSpriteFrameToCanvas(canvas, fighter.id, anim, frame, player === 1);
}

function renderSelectionAvatar(player, fighterId) {
  const canvas = player === 0 ? els.selAvatar0 : els.selAvatar1;
  const frame = Math.floor(Date.now() / 180) % SPRITE_META.framesPerRow;
  drawSpriteFrameToCanvas(canvas, fighterId, "IDLE", frame, false);
}

function applyStagePositions() {
  const half = Math.round(state.stageDistance / 2);
  const pulseActive =
    state.phase === "countdown" ||
    state.phase === "pick" ||
    state.phase === "animating" ||
    state.phase === "roundOver";
  const pulse = pulseActive ? Math.round(Math.sin(Date.now() / 260) * 10) : 0;
  els.fighterBox0.style.setProperty("--stage-shift", `${-half - pulse}px`);
  els.fighterBox1.style.setProperty("--stage-shift", `${half + pulse}px`);
}

function spriteLoop(timestamp) {
  if (!state.spriteLoopStarted) return;

  updatePickTimerVisual();

  if (state.phase === "select" && state.assetsReady) {
    renderSelectionAvatar(0, ROSTER[state.selectIndex[0]].id);
    renderSelectionAvatar(1, ROSTER[state.selectIndex[1]].id);
    for (const ref of selectRosterRefs) {
      const frame = (Math.floor(timestamp / 170) + ref.idx) % SPRITE_META.framesPerRow;
      drawSpriteFrameToCanvas(ref.canvas, ref.fighterId, "IDLE", frame, false);
    }
  }

  for (let player = 0; player < 2; player += 1) {
    const fighter = state.fighters[player];
    const canvas = player === 0 ? els.fighterSprite0 : els.fighterSprite1;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    if (!fighter) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      continue;
    }

    const sprite = state.spriteState[player];
    let anim = sprite.anim;
    let frame = sprite.frame;

    if (!sprite.locked) {
      anim = "IDLE";
      frame = Math.floor(timestamp / 150) % SPRITE_META.framesPerRow;
      sprite.anim = anim;
      sprite.frame = frame;
    }

    drawSpriteFrame(player, fighter, anim, frame);
  }

  window.requestAnimationFrame(spriteLoop);
}

function lockSprite(player, anim, frame = 0) {
  state.spriteState[player].anim = anim;
  state.spriteState[player].frame = frame;
  state.spriteState[player].locked = true;
}

function unlockSprite(player) {
  state.spriteState[player].anim = "IDLE";
  state.spriteState[player].frame = 0;
  state.spriteState[player].locked = false;
}

function getProjectileClass(fighterId, kind) {
  const byFighter = ORGAN_PROJECTILE_CLASS[fighterId];
  if (!byFighter) return "";
  return byFighter[kind] || byFighter.PROJECTILE || "";
}

function getImpactPose(kind, attackerIndex) {
  const base = IMPACT_POSE_BY_KIND[kind] || IMPACT_POSE_BY_KIND.BODY;
  return {
    x: attackerIndex === 0 ? base.p1x : base.p2x,
    y: base.y,
    scale: base.scale,
  };
}

function pickComicSfx(kind) {
  const list = COMIC_SFX_BY_KIND[kind] || COMIC_SFX_BY_KIND.BODY;
  return pickRandom(list);
}

function showMotionArc(attackerIndex, kind) {
  const arc = attackerIndex === 0 ? els.arc0 : els.arc1;
  arc.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body",
    "show"
  );
  arc.classList.add(`kind-${kind.toLowerCase()}`);
  void arc.offsetWidth;
  arc.classList.add("show");
}

function hideMotionArc(attackerIndex) {
  const arc = attackerIndex === 0 ? els.arc0 : els.arc1;
  arc.classList.remove(
    "show",
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );
}

function showStyleFx(attackerIndex, style, moveVariant, kind) {
  if (kind !== "PROJECTILE" && kind !== "SHOCK") {
    return;
  }
  const fx = attackerIndex === 0 ? els.styleFx0 : els.styleFx1;
  const kindClass = kind.toLowerCase();
  fx.classList.remove("rush", "crush", "focus", "trick", "sweep");
  fx.classList.remove("jab", "kick", "slap", "projectile", "shock", "spin", "uppercut", "body");
  fx.style.setProperty("--move-accent", moveVariant.impact);
  fx.style.setProperty("--move-size", String(moveVariant.size));
  fx.classList.add("show", kindClass);
}

function hideStyleFx(attackerIndex) {
  const fx = attackerIndex === 0 ? els.styleFx0 : els.styleFx1;
  fx.style.removeProperty("--move-accent");
  fx.style.removeProperty("--move-size");
  fx.classList.remove(
    "show",
    "rush",
    "crush",
    "focus",
    "trick",
    "sweep",
    "jab",
    "kick",
    "slap",
    "projectile",
    "shock",
    "spin",
    "uppercut",
    "body"
  );
}

function showMoveTag(attackerIndex, move, moveVariant) {
  const tag = attackerIndex === 0 ? els.moveTag0 : els.moveTag1;
  tag.textContent = `${move.name} • ${getMoveKindCfg(move).label}`;
  tag.style.setProperty("--tag-bg", moveVariant.tagBg);
  tag.classList.add("show");
}

function hideMoveTag(attackerIndex) {
  const tag = attackerIndex === 0 ? els.moveTag0 : els.moveTag1;
  tag.classList.remove("show");
  tag.textContent = "";
  tag.style.removeProperty("--tag-bg");
}

async function showComicCaption(defenderIndex, context, outcome) {
  const caption = defenderIndex === 0 ? els.caption0 : els.caption1;
  caption.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body",
    "kind-miss",
    "major"
  );

  let text = "";
  let holdMs = 280;
  if (outcome.hit) {
    const isMajorBlow =
      context.move.tier === "special" ||
      outcome.totalDamage >= 44 ||
      outcome.comboDamage > 0 ||
      outcome.bonusBurst > 0;
    text = pickComicSfx(context.move.kind);
    caption.classList.add(`kind-${context.move.kind.toLowerCase()}`);
    if (isMajorBlow) {
      caption.classList.add("major");
      holdMs = 420;
    } else {
      holdMs = 320;
    }
  } else {
    text = pickRandom(COMIC_SFX_MISS);
    caption.classList.add("kind-miss");
    holdMs = 220;
  }

  caption.textContent = text;
  caption.classList.remove("show");
  void caption.offsetWidth;
  caption.classList.add("show");
  await sleep(holdMs);
}

function hideComicCaption(defenderIndex) {
  const caption = defenderIndex === 0 ? els.caption0 : els.caption1;
  caption.classList.remove("show");
  caption.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body",
    "kind-miss",
    "major"
  );
  caption.textContent = "";
}

async function startMatch() {
  if (state.phase !== "select") return;
  state.beatFlowToken += 1;
  const templateA = ROSTER[state.selectIndex[0]];
  const templateB = ROSTER[state.selectIndex[1]];
  state.fighters = [createFighter(templateA), createFighter(templateB)];
  state.roundWins = [0, 0];
  state.winStreak = [0, 0];
  state.roundNumber = 1;
  state.beatNumber = 1;
  state.log = [];
  clearPickTimeout();
  resetBeatState();
  resetSpriteState();
  clearCombatFx();
  state.stageDistance = DEFAULT_STAGE_DISTANCE;
  applyStagePositions();
  state.phase = "intro";
  pushLog(`Matchup: ${templateA.name} VS ${templateB.name}.`, true);
  render();
  await sleep(1160);
  if (state.phase !== "intro") return;
  pushLog(`Match start: ${templateA.name} vs ${templateB.name}.`, true);
  void startRpsBeatFlow();
}

function nextRound() {
  state.beatFlowToken += 1;
  state.roundNumber += 1;
  state.beatNumber = 1;
  state.winStreak = [0, 0];
  state.fighters.forEach((fighter) => {
    fighter.hp = fighter.maxHp;
  });
  clearPickTimeout();
  resetBeatState();
  resetSpriteState();
  clearCombatFx();
  state.stageDistance = DEFAULT_STAGE_DISTANCE;
  applyStagePositions();
  pushLog(`Round ${state.roundNumber} starts.`, true);
  void startRpsBeatFlow();
}

function backToSelect() {
  state.beatFlowToken += 1;
  clearPickTimeout();
  state.phase = "select";
  state.selectLocked = [false, false];
  state.fighters = [null, null];
  state.winStreak = [0, 0];
  state.roundWins = [0, 0];
  state.roundNumber = 1;
  state.beatNumber = 1;
  state.log = [];
  resetBeatState();
  resetSpriteState();
  clearCombatFx();
  state.stageDistance = DEFAULT_STAGE_DISTANCE;
  applyStagePositions();
  pushLog("Pick fighters for a new match.", true);
}

function getCurrentStance(player) {
  return GI_STANCES[clamp(state.stanceChoice[player] || 0, 0, GI_STANCES.length - 1)];
}

function compareStances(attackerStanceId, defenderStanceId) {
  if (!attackerStanceId || !defenderStanceId || attackerStanceId === defenderStanceId) {
    return 0;
  }
  const stance = STANCE_BY_ID[attackerStanceId];
  if (!stance) return 0;
  return stance.beats === defenderStanceId ? 1 : -1;
}

function getStreakTier(streak) {
  if (streak >= 2) return "special";
  if (streak >= 1) return "advanced";
  return "basic";
}

function moveMatchesStance(move, stanceId) {
  if (!move || !stanceId) return false;
  if (stanceId === "ACID") {
    return move.kind === "PROJECTILE" || move.kind === "SHOCK" || move.style === "FOCUS";
  }
  if (stanceId === "MUCUS") {
    return move.kind === "SLAP" || move.kind === "BODY" || move.style === "TRICK";
  }
  if (stanceId === "PERISTALSIS") {
    return (
      move.kind === "JAB" ||
      move.kind === "KICK" ||
      move.kind === "UPPERCUT" ||
      move.kind === "SPIN" ||
      move.style === "RUSH" ||
      move.style === "SWEEP" ||
      move.style === "CRUSH"
    );
  }
  return false;
}

function getTierSearchOrder(desiredTier) {
  if (desiredTier === "special") return ["special", "advanced", "basic"];
  if (desiredTier === "advanced") return ["advanced", "basic", "special"];
  return ["basic", "advanced", "special"];
}

function getNeutralEval() {
  return {
    match: { power: false, speed: false, accuracy: false },
    alignment: 1,
    bonus: { power: 0, speed: 0, accuracy: 0 },
  };
}

function buildEvalFromStance(stanceId) {
  const evalResult = getNeutralEval();
  if (stanceId === "ACID") {
    evalResult.match.accuracy = true;
    evalResult.bonus = { power: 2, speed: 4, accuracy: 12 };
    return evalResult;
  }
  if (stanceId === "MUCUS") {
    evalResult.match.speed = true;
    evalResult.bonus = { power: 4, speed: 10, accuracy: 4 };
    return evalResult;
  }
  evalResult.match.power = true;
  evalResult.bonus = { power: 12, speed: 2, accuracy: 4 };
  return evalResult;
}

function scoreMoveForStance(move, evalResult, stanceId, desiredTier) {
  const stanceMatch = moveMatchesStance(move, stanceId) ? 1 : 0;
  const tierScore =
    move.tier === desiredTier ? 4 : desiredTier === "special" && move.tier === "advanced" ? 2 : 1;
  return (
    getMoveSynergyScore(move, evalResult) * 2 +
    stanceMatch * 4 +
    tierScore +
    move.power * 1.4 +
    move.speed * 1.2 +
    move.accuracy * 1.1
  );
}

function selectMoveForStance(player, stanceId, desiredTier, randomize = false) {
  const fighter = state.fighters[player];
  const evalResult = state.rollEval[player];
  if (!fighter || !evalResult) return null;

  const tierOrder = getTierSearchOrder(desiredTier);
  let candidates = [];
  for (const tier of tierOrder) {
    const tierMoves = fighter.moves[tier] || [];
    const stanceTierMoves = tierMoves.filter((move) => moveMatchesStance(move, stanceId));
    if (stanceTierMoves.length > 0) {
      candidates = stanceTierMoves;
      break;
    }
    if (tierMoves.length > 0 && candidates.length === 0) {
      candidates = tierMoves.slice();
    }
  }

  if (candidates.length === 0) {
    const allMoves = [...fighter.moves.basic, ...fighter.moves.advanced, ...fighter.moves.special];
    candidates = allMoves.filter((move) => moveMatchesStance(move, stanceId));
    if (candidates.length === 0) {
      candidates = allMoves;
    }
  }

  if (candidates.length === 0) return null;

  const ranked = candidates
    .slice()
    .sort(
      (a, b) =>
        scoreMoveForStance(b, evalResult, stanceId, desiredTier) -
        scoreMoveForStance(a, evalResult, stanceId, desiredTier)
    );

  if (!randomize) {
    return ranked[0];
  }

  const top = ranked.slice(0, Math.min(3, ranked.length));
  return pickRandom(top);
}

function refreshPreviewMove(player) {
  const stance = getCurrentStance(player);
  const streak = state.winStreak[player] || 0;
  const desiredTier = getStreakTier(streak);
  const move = selectMoveForStance(player, stance.id, desiredTier, false);
  state.previewMove[player] = move;
  if (!state.stanceLocked[player]) {
    state.chosenMove[player] = move;
  }
}

function prepareClashFromStances() {
  const stance0 = getCurrentStance(0);
  const stance1 = getCurrentStance(1);
  const edge0 = compareStances(stance0.id, stance1.id);
  const edge1 = compareStances(stance1.id, stance0.id);
  state.stanceEdge = [edge0, edge1];
  state.stanceWinner = edge0 === 1 ? 0 : edge1 === 1 ? 1 : null;

  for (let player = 0; player < 2; player += 1) {
    const stance = getCurrentStance(player);
    const fighter = state.fighters[player];
    const desiredTier = getStreakTier(state.winStreak[player] || 0);
    const fallbackMove = fighter
      ? [...fighter.moves.basic, ...fighter.moves.advanced, ...fighter.moves.special][0] || null
      : null;
    const chosen =
      selectMoveForStance(player, stance.id, desiredTier, true) || state.previewMove[player] || fallbackMove;
    state.chosenMove[player] = chosen;
    state.moveOptions[player] = chosen ? [chosen] : [];
    state.moveCursor[player] = 0;
    state.moveLocked[player] = true;
  }

  if (state.stanceWinner === null) {
    pushLog(`Stance clash tie: ${stance0.label} vs ${stance1.label}.`, true);
  } else {
    const winner = state.stanceWinner;
    const loser = winner === 0 ? 1 : 0;
    const winStance = getCurrentStance(winner).label;
    const loseStance = getCurrentStance(loser).label;
    pushLog(`Stance edge: P${winner + 1} ${winStance} beats P${loser + 1} ${loseStance}.`, true);
  }
}

function clearPickTimeout() {
  if (state.pickTimeoutId) {
    window.clearTimeout(state.pickTimeoutId);
    state.pickTimeoutId = null;
  }
}

function setCountdownState(mode, text) {
  state.countdownText = text;
  if (!els.countdownDisplay) return;
  els.countdownDisplay.classList.remove("is-countdown", "is-fight", "is-pick");
  void els.countdownDisplay.offsetWidth;
  if (mode === "countdown") {
    els.countdownDisplay.classList.add("is-countdown");
  } else if (mode === "fight") {
    els.countdownDisplay.classList.add("is-fight");
  } else if (mode === "pick") {
    els.countdownDisplay.classList.add("is-pick");
  }
}

function updatePickTimerVisual() {
  if (!els.inputTimerBar) return;
  if (state.phase !== "pick") {
    els.inputTimerBar.classList.remove("active");
    if (state.phase === "countdown") {
      els.inputTimerBar.style.width = "100%";
    } else {
      els.inputTimerBar.style.width = "0%";
    }
    return;
  }
  const remain = Math.max(0, state.pickDeadlineAt - performance.now());
  const pct = clamp(Math.round((remain / RPS_PICK_WINDOW_MS) * 100), 0, 100);
  if (els.countdownDisplay) {
    const sec = Math.max(1, Math.ceil(remain / 1000));
    els.countdownDisplay.textContent = `INPUT ${sec}`;
  }
  els.inputTimerBar.style.width = `${pct}%`;
  els.inputTimerBar.classList.add("active");
}

async function finalizePickAndResolve(fromTimeout = false) {
  if (state.phase !== "pick") return;
  clearPickTimeout();

  if (fromTimeout && state.pendingStanceChoice[0] == null && state.pendingStanceChoice[1] == null) {
    pushLog("No stance picks entered. Pick again: P1 A/S/D, P2 J/K/L.", true);
    openPickWindow(state.beatFlowToken);
    return;
  }

  let hadAutoPick = false;
  for (let player = 0; player < 2; player += 1) {
    const committed = state.pendingStanceChoice[player];
    if (committed == null) {
      hadAutoPick = true;
    }
    state.stanceChoice[player] =
      committed == null ? Math.floor(Math.random() * GI_STANCES.length) : committed;
    state.stanceLocked[player] = true;
    state.moveLocked[player] = true;
    const stance = getCurrentStance(player);
    state.rollEval[player] = buildEvalFromStance(stance.id);
    refreshPreviewMove(player);
  }

  if (fromTimeout && hadAutoPick) {
    pushLog("Input window closed. Unlocked players auto-picked.", true);
  } else if (fromTimeout) {
    pushLog("Input window closed. Revealing sealed choices.", true);
  }

  prepareClashFromStances();
  const p1Stance = getCurrentStance(0);
  const p2Stance = getCurrentStance(1);
  const revealText =
    state.stanceWinner === null
      ? `${p1Stance.label} = ${p2Stance.label}`
      : state.stanceWinner === 0
      ? `${p1Stance.label} > ${p2Stance.label}`
      : `${p2Stance.label} > ${p1Stance.label}`;
  state.showdownResolveUntil = performance.now() + 760;
  state.phase = "countdown";
  setCountdownState("fight", revealText);
  render();
  await sleep(640);
  if (state.phase !== "countdown") return;
  state.phase = "animating";
  void resolveBeatAnimated();
}

function openPickWindow(flowToken) {
  if (flowToken !== state.beatFlowToken) return;
  state.phase = "pick";
  state.pickDeadlineAt = performance.now() + RPS_PICK_WINDOW_MS;
  state.pendingStanceChoice = [null, null];
  state.stanceChoice = [null, null];
  state.stanceLocked = [false, false];
  state.moveLocked = [false, false];
  setCountdownState("pick", "PICK!");
  pushLog("Pick now: P1 A/S/D, P2 J/K/L.", true);
  updatePickTimerVisual();
  clearPickTimeout();
  state.pickTimeoutId = window.setTimeout(() => {
    if (flowToken !== state.beatFlowToken) return;
    void finalizePickAndResolve(true);
  }, RPS_PICK_WINDOW_MS);
  render();
}

async function startRpsBeatFlow() {
  if (!state.fighters[0] || !state.fighters[1]) return;

  const flowToken = state.beatFlowToken + 1;
  state.beatFlowToken = flowToken;
  clearPickTimeout();
  resetBeatState();
  clearCombatFx();

  for (let player = 0; player < 2; player += 1) {
    state.rollEval[player] = getNeutralEval();
    state.pendingStanceChoice[player] = null;
    state.stanceChoice[player] = null;
    state.stanceLocked[player] = false;
    state.moveLocked[player] = false;
    state.previewMove[player] = null;
    state.chosenMove[player] = null;
  }

  state.phase = "countdown";
  for (const stepText of RPS_COUNTDOWN_STEPS) {
    if (flowToken !== state.beatFlowToken) return;
    if (stepText === "FIGHT!") {
      setCountdownState("fight", stepText);
    } else {
      setCountdownState("countdown", stepText);
    }
    updatePickTimerVisual();
    render();
    await sleep(stepText === "FIGHT!" ? 430 : RPS_COUNTDOWN_STEP_MS);
  }

  if (flowToken !== state.beatFlowToken) return;
  openPickWindow(flowToken);
}

function buildAttackContext(attackerIndex, defenderIndex, ownMoveOverride = null, foeMoveOverride = null) {
  const attacker = state.fighters[attackerIndex];
  const defender = state.fighters[defenderIndex];

  const ownEval = state.rollEval[attackerIndex] || getNeutralEval();
  const foeEval = state.rollEval[defenderIndex] || getNeutralEval();
  const ownMove =
    ownMoveOverride ||
    state.chosenMove[attackerIndex] ||
    state.previewMove[attackerIndex] ||
    selectMoveForStance(attackerIndex, getCurrentStance(attackerIndex).id, "basic", false);
  const foeMove =
    foeMoveOverride ||
    state.chosenMove[defenderIndex] ||
    state.previewMove[defenderIndex] ||
    selectMoveForStance(defenderIndex, getCurrentStance(defenderIndex).id, "basic", false);
  const safeOwnMove = ownMove || attacker.moves.basic[0];
  const safeFoeMove = foeMove || defender.moves.basic[0];

  const edge = styleEdge(safeOwnMove.style, safeFoeMove.style);
  const kindCfg = getMoveKindCfg(safeOwnMove);
  const animCfg = ATTACK_ANIM[safeOwnMove.style] || ATTACK_ANIM.FOCUS;
  const stanceEdge = state.stanceEdge[attackerIndex] || 0;
  const streak = state.winStreak[attackerIndex] || 0;

  const powerScore =
    attacker.stats.power + ownEval.bonus.power + safeOwnMove.power * 6 + streak * 8 + stanceEdge * 5;
  const speedScore = attacker.stats.speed + ownEval.bonus.speed + safeOwnMove.speed * 6 + streak * 4;
  const accuracyScore =
    attacker.stats.accuracy + ownEval.bonus.accuracy + safeOwnMove.accuracy * 6 + streak * 3;

  const defenderSpeed = defender.stats.speed + foeEval.bonus.speed + safeFoeMove.speed * 4;

  const gapPx = Math.max(0, state.stageDistance - 176);
  const hurtboxPx = 78 + defender.stats.speed * 0.12;
  const contactTolerance =
    safeOwnMove.kind === "PROJECTILE" || safeOwnMove.kind === "SHOCK" ? 48 : 132;
  const reachPx =
    animCfg.reach +
    kindCfg.reachBonus +
    safeOwnMove.speed * 14 +
    ownEval.alignment * 16 +
    (safeOwnMove.tier === "special" ? 20 : 0) +
    14;
  const inRange = reachPx + contactTolerance >= gapPx + hurtboxPx * 0.2;

  const projectileLike = safeOwnMove.kind === "PROJECTILE" || safeOwnMove.kind === "SHOCK";
  const baseHit = inRange ? (projectileLike ? 0.8 : 0.9) : projectileLike ? 0.66 : 0.74;
  const minHit = projectileLike ? 0.62 : 0.72;
  const hitChance = clamp(
    baseHit +
      (accuracyScore - defenderSpeed) * 0.005 +
      edge * 0.045 +
      stanceEdge * 0.11 +
      ownEval.alignment * 0.03 +
      streak * 0.02 +
      kindCfg.hitBonus,
    minHit,
    0.992
  );

  const initiativeBase = speedScore + edge * 4 + stanceEdge * 12 + streak * 3;

  let damageBase =
    (powerScore * 0.21 + accuracyScore * 0.09 + safeOwnMove.power * 2 + ownEval.alignment * 2.5) *
    kindCfg.damageScale;
  damageBase *= 1 + streak * 0.14 + (stanceEdge === 1 ? 0.18 : stanceEdge === -1 ? -0.08 : 0);

  const tierBoost = safeOwnMove.tier === "special" ? 1.5 : safeOwnMove.tier === "advanced" ? 1.2 : 1;
  const edgeBoost = edge === 1 ? 1.12 : edge === -1 ? 0.9 : 1;
  const pushback = kindCfg.pushback + safeOwnMove.power * 3 + (safeOwnMove.tier === "special" ? 14 : 0);

  return {
    attackerIndex,
    defenderIndex,
    move: safeOwnMove,
    kindCfg,
    animCfg,
    hitChance,
    initiativeBase,
    speedScore,
    defenderSpeed,
    damageBase,
    tierBoost,
    edge,
    edgeBoost,
    gapPx,
    reachPx,
    inRange,
    pushback,
    stanceEdge,
    streak,
  };
}

function estimateMovePreview(player, move) {
  if (!state.rollEval[player]) return null;
  const opponent = player === 0 ? 1 : 0;
  const foeMove = getCurrentOrCursorMove(opponent);
  if (!foeMove || !state.rollEval[opponent]) return null;

  const own = buildAttackContext(player, opponent, move, foeMove);
  const foe = buildAttackContext(opponent, player, foeMove, move);

  const estHit = Math.round(own.hitChance * 100);
  const estDamage = Math.max(
    4,
    Math.round(own.damageBase * own.tierBoost * own.edgeBoost)
  );

  const tempoDelta = own.initiativeBase - foe.initiativeBase;
  const tempo =
    tempoDelta >= 8 ? "Fast" : tempoDelta <= -8 ? "Slow" : "Even";

  let edgeLabel = "Edge 0";
  if (own.edge > 0) edgeLabel = "Edge +";
  if (own.edge < 0) edgeLabel = "Edge -";

  return {
    hit: estHit,
    damage: estDamage,
    tempo,
    edgeLabel,
    range: own.inRange ? "In" : "Out",
    reachLead: Math.round(own.reachPx - own.gapPx),
  };
}

function computeStrikeOutcome(context) {
  if (!context.inRange) {
    return {
      hit: false,
      reason: "range",
      damage: 0,
      comboDamage: 0,
      bonusBurst: 0,
      totalDamage: 0,
    };
  }

  const hit = Math.random() <= context.hitChance;

  if (!hit) {
    return {
      hit: false,
      reason: "evade",
      damage: 0,
      comboDamage: 0,
      bonusBurst: 0,
      totalDamage: 0,
    };
  }

  let damage = Math.round(
    context.damageBase *
      context.tierBoost *
      context.edgeBoost *
      randomFloat(0.86, 1.14)
  );
  damage = Math.max(4, damage);

  let bonusBurst = 0;
  const fullMatchSpecial = context.move.tier === "special" && context.streak >= 2;
  if (fullMatchSpecial && Math.random() < 0.28) {
    bonusBurst = Math.max(3, Math.round(damage * 0.45));
  }

  let comboDamage = 0;
  if (context.kindCfg.comboChance && Math.random() < context.kindCfg.comboChance) {
    comboDamage = Math.max(2, Math.round(damage * context.kindCfg.comboScale));
  }

  return {
    hit: true,
    reason: "hit",
    damage,
    comboDamage,
    bonusBurst,
    totalDamage: damage + comboDamage + bonusBurst,
  };
}

function applyStrikeOutcome(context, outcome) {
  const attacker = state.fighters[context.attackerIndex];
  const defender = state.fighters[context.defenderIndex];
  const stance = getCurrentStance(context.attackerIndex);
  const styleLabel =
    context.edge === 1 ? "style edge" : context.edge === -1 ? "style disadvantage" : "style neutral";
  const tierLabel = context.move.tier.toUpperCase();
  const hitPct = Math.round(context.hitChance * 100);
  const stanceLabel =
    context.stanceEdge === 1 ? `${stance.label} edge` : context.stanceEdge === -1 ? `${stance.label} weak` : stance.label;
  const streakLabel = `streak ${context.streak}`;

  if (!outcome.hit) {
    if (outcome.reason === "range") {
      pushLog(`${attacker.name} uses ${context.move.name}, but is out of range.`);
      pushLog(
        `Outcome: ${stanceLabel} + ${styleLabel} + ${tierLabel} + ${streakLabel} -> miss (range, ${hitPct}% hit).`,
        true
      );
      return;
    }
    pushLog(`${attacker.name} connects with ${context.move.name}, but ${defender.name} blocks.`);
    pushLog(
      `Outcome: ${stanceLabel} + ${styleLabel} + ${tierLabel} + ${streakLabel} -> miss (${hitPct}% hit).`,
      true
    );
    return;
  }

  defender.hp = clamp(defender.hp - outcome.totalDamage, 0, defender.maxHp);

  state.stageDistance = clamp(state.stageDistance + context.pushback, 140, 320);

  const styleText =
    context.edge === 1 ? " (style edge)" : context.edge === -1 ? " (style disadvantage)" : "";

  const parts = [];
  parts.push(`${attacker.name} lands ${context.move.name}${styleText} for ${outcome.damage}`);
  if (outcome.comboDamage > 0) {
    parts.push(`+ ${outcome.comboDamage} follow-up`);
  }
  if (outcome.bonusBurst > 0) {
    parts.push(`+ ${outcome.bonusBurst} burst`);
  }
  pushLog(`${parts.join(" ")} damage.`);
  pushLog(
    `Outcome: ${stanceLabel} + ${styleLabel} + ${tierLabel} + ${streakLabel} = ${outcome.totalDamage} damage.`,
    true
  );
}

async function playSpecialCutin(context) {
  const fighter = state.fighters[context.attackerIndex];
  if (!fighter || context.move.tier !== "special") return;

  els.cutinPlayer.textContent = `P${context.attackerIndex + 1} ${fighter.name}`;
  els.cutinTitle.textContent = fighter.signature.title;
  els.cutinMove.textContent = `${context.move.name} • ${fighter.signature.line} • Telegraph: ${context.kindCfg.telegraph}`;
  els.specialCutin.style.setProperty("--cutin-a", fighter.signature.cutinA);
  els.specialCutin.style.setProperty("--cutin-b", fighter.signature.cutinB);
  els.specialCutin.classList.add("show");

  lockSprite(context.attackerIndex, MOVE_KIND_TO_ANIM[context.move.kind] || "BODY", 1);
  await sleep(460);
  els.specialCutin.classList.remove("show");
}

async function animateProjectile(context, moveVariant, outcome) {
  const kind = context.move.kind;
  if (kind !== "PROJECTILE" && kind !== "SHOCK") return;

  const projectile = context.attackerIndex === 0 ? els.projectile0 : els.projectile1;
  const attacker = state.fighters[context.attackerIndex];
  const attackerWrap = context.attackerIndex === 0 ? els.fighterWrap0 : els.fighterWrap1;
  const defenderWrap = context.defenderIndex === 0 ? els.fighterWrap0 : els.fighterWrap1;

  const arenaRect = els.arena.getBoundingClientRect();
  const aRect = attackerWrap.getBoundingClientRect();
  const dRect = defenderWrap.getBoundingClientRect();

  const startX =
    context.attackerIndex === 0
      ? aRect.left - arenaRect.left + aRect.width * 0.68
      : aRect.left - arenaRect.left + aRect.width * 0.32;
  const endX =
    context.attackerIndex === 0
      ? dRect.left - arenaRect.left + dRect.width * 0.34
      : dRect.left - arenaRect.left + dRect.width * 0.66;
  const startY = aRect.top - arenaRect.top + aRect.height * 0.52;

  const kindClass = kind === "SHOCK" ? "kind-shock" : "kind-projectile";
  const organClass = getProjectileClass(attacker.id, kind);
  projectile.className = `projectile ${context.attackerIndex === 0 ? "p1" : "p2"} ${kindClass} ${organClass} show`;
  projectile.style.left = `${Math.round(startX)}px`;
  projectile.style.top = `${Math.round(startY)}px`;
  projectile.style.setProperty("--proj-accent", moveVariant.impact);
  projectile.style.setProperty("--proj-core", kind === "SHOCK" ? "#fef08a" : "#f8fafc");
  projectile.style.transform = "translate(0, 0)";
  projectile.style.opacity = "1";
  projectile.style.transition = "none";

  await sleep(20);

  const dx = Math.round(endX - startX);
  const duration = clamp(520 + Math.abs(dx), 520, 980);
  projectile.style.transition = `transform ${duration}ms linear, opacity 100ms linear`;
  projectile.style.transform = `translate(${dx}px, 0)`;

  await sleep(duration);
  if (!outcome.hit) {
    projectile.style.opacity = "0.35";
    await sleep(80);
  }
  projectile.classList.add("hidden");
  projectile.classList.remove("show");
  projectile.style.transition = "none";
  projectile.style.transform = "translate(0, 0)";
}

async function showDamageSequence(damageEl, outcome) {
  if (!outcome.hit || outcome.totalDamage <= 0) return;

  damageEl.textContent = `-${outcome.damage}`;
  damageEl.classList.add("show");
  await sleep(340);

  const extra = outcome.comboDamage + outcome.bonusBurst;
  if (extra > 0) {
    damageEl.classList.remove("show");
    await sleep(70);
    damageEl.textContent = `-${extra}`;
    damageEl.classList.add("show");
    await sleep(320);
  }
}

async function playStrikeAnimation(context, outcome) {
  const attackerWrap = context.attackerIndex === 0 ? els.fighterWrap0 : els.fighterWrap1;
  const defenderWrap = context.defenderIndex === 0 ? els.fighterWrap0 : els.fighterWrap1;
  const impact = context.defenderIndex === 0 ? els.impact0 : els.impact1;
  const damageEl = context.defenderIndex === 0 ? els.damage0 : els.damage1;

  const attackClass = context.attackerIndex === 0 ? "attack-right" : "attack-left";
  const pushClass = context.attackerIndex === 0 ? "pushback-right" : "pushback-left";
  const animCfg = context.animCfg;
  const spriteAttackRow = MOVE_KIND_TO_ANIM[context.move.kind] || animCfg.row || "BODY";
  const impactKindClass = `kind-${context.move.kind.toLowerCase()}`;
  const impactPose = getImpactPose(context.move.kind, context.attackerIndex);
  const moveVariant = getMoveVariant(context.move);
  const usesMotionArc = context.move.kind !== "PROJECTILE" && context.move.kind !== "SHOCK";
  const kindTempo = STRIKE_TEMPO_BY_KIND[context.move.kind] || 2.05;
  const contactFrame = CONTACT_FRAME_BY_KIND[context.move.kind] ?? 2;
  const contactHoldMs = CONTACT_HOLD_MS_BY_KIND[context.move.kind] ?? 110;
  const frameScript =
    ATTACK_FRAME_SCRIPT_BY_KIND[context.move.kind] || [0, 1, 2, 3, 2];
  const contactStep = Math.max(
    1,
    frameScript.findIndex((frame) => frame >= contactFrame)
  );
  const heavyHit =
    context.move.kind === "KICK" ||
    context.move.kind === "UPPERCUT" ||
    context.move.kind === "BODY" ||
    context.move.kind === "SPIN";
  const attackerStance = getCurrentStance(context.attackerIndex);
  let stanceHitClass = "";
  if (attackerStance.id === "ACID") {
    stanceHitClass = "stance-hit-acid";
  } else if (attackerStance.id === "MUCUS") {
    stanceHitClass = "stance-hit-mucus";
  } else {
    stanceHitClass =
      context.attackerIndex === 0 ? "stance-hit-peristalsis-right" : "stance-hit-peristalsis-left";
  }
  let stanceFxApplied = false;
  const contactDistance =
    context.move.kind === "PROJECTILE" || context.move.kind === "SHOCK"
      ? context.gapPx + 42
      : context.gapPx + 130;
  const kindLungeBonus =
    context.move.kind === "KICK" || context.move.kind === "SPIN"
      ? 24
      : context.move.kind === "UPPERCUT"
      ? 14
      : context.move.kind === "SLAP"
      ? 18
      : context.move.kind === "PROJECTILE" || context.move.kind === "SHOCK"
      ? 8
      : 10;
  const baseLunge =
    animCfg.distance + moveVariant.lungeDelta + context.kindCfg.reachBonus / 2 + kindLungeBonus;
  const lungeDistance = clamp(Math.max(baseLunge, contactDistance), 154, 348);
  const lungeRise =
    context.move.kind === "UPPERCUT"
      ? 34
      : context.move.kind === "SPIN"
      ? 22
      : context.move.kind === "KICK"
      ? 14
      : context.move.kind === "SLAP"
      ? 10
      : 6;
  const perFrameDurations = animCfg.frameDurations.map((d) =>
    Math.max(155, Math.round((d + moveVariant.timingDelta) * kindTempo * 1.08))
  );

  attackerWrap.style.setProperty("--lunge-distance", `${lungeDistance}px`);
  attackerWrap.style.setProperty("--lunge-duration", `${animCfg.duration}ms`);
  attackerWrap.style.setProperty("--lunge-rise", `${lungeRise}px`);
  defenderWrap.style.setProperty(
    "--pushback-distance",
    `${Math.max(16, Math.min(120, Math.round(context.pushback * 1.2)))}px`
  );
  impact.style.setProperty("--impact-color", outcome.hit ? moveVariant.impact : "#cbd5e1");
  impact.style.setProperty("--impact-x", `${impactPose.x}%`);
  impact.style.setProperty("--impact-y", `${impactPose.y}%`);
  impact.style.setProperty("--impact-scale", String(impactPose.scale));
  impact.classList.remove(
    "kind-jab",
    "kind-kick",
    "kind-slap",
    "kind-uppercut",
    "kind-projectile",
    "kind-shock",
    "kind-spin",
    "kind-body"
  );
  impact.classList.add(impactKindClass);

  if (context.move.tier === "special") {
    await playSpecialCutin(context);
  }

  showStyleFx(context.attackerIndex, context.move.style, moveVariant, context.move.kind);
  if (usesMotionArc) {
    showMotionArc(context.attackerIndex, context.move.kind);
  }
  await sleep(320);
  attackerWrap.classList.add(attackClass);
  defenderWrap.classList.toggle("hit-heavy", heavyHit);

  let outcomeApplied = false;
  for (let step = 0; step < frameScript.length; step += 1) {
    const frame = frameScript[step];
    lockSprite(context.attackerIndex, spriteAttackRow, frame);

    if (step === 1 && (context.move.kind === "PROJECTILE" || context.move.kind === "SHOCK")) {
      await animateProjectile(context, moveVariant, outcome);
    }

    if (outcome.hit && step >= contactStep) {
      lockSprite(context.defenderIndex, "HIT", clamp(frame - 2, 0, SPRITE_META.framesPerRow - 1));
      defenderWrap.classList.add("hit", pushClass);
      if (!stanceFxApplied) {
        defenderWrap.classList.add(stanceHitClass);
        stanceFxApplied = true;
      }
      els.arena.classList.add("shake");
    }
    if (!outcome.hit && context.inRange && step >= contactStep) {
      defenderWrap.classList.add("graze");
      els.arena.classList.add("shake-soft");
    }

    if (step >= contactStep) {
      impact.classList.add("show");
    }

    if (!outcomeApplied && step === contactStep) {
      playAttackSfx(
        context.move.kind,
        outcome.hit,
        context.move.tier === "special" || outcome.totalDamage >= 44 || outcome.comboDamage > 0
      );
      applyStrikeOutcome(context, outcome);
      outcomeApplied = true;
      render();
      await showDamageSequence(damageEl, outcome);
      await showComicCaption(context.defenderIndex, context, outcome);
      await sleep(outcome.hit ? contactHoldMs : 100);
    }

    await sleep(perFrameDurations[frame] || 80);
  }

  if (!outcomeApplied) {
    applyStrikeOutcome(context, outcome);
    render();
  }

  attackerWrap.classList.remove("attack-right", "attack-left");
  defenderWrap.classList.remove("hit", "hit-heavy", "graze", "pushback-right", "pushback-left");
  defenderWrap.classList.remove(
    "stance-hit-acid",
    "stance-hit-mucus",
    "stance-hit-peristalsis-left",
    "stance-hit-peristalsis-right"
  );
  impact.classList.remove("show");
  impact.classList.remove(impactKindClass);
  damageEl.classList.remove("show");
  hideComicCaption(context.defenderIndex);
  hideStyleFx(context.attackerIndex);
  hideMotionArc(context.attackerIndex);
  hideMoveTag(context.attackerIndex);
  els.arena.classList.remove("shake", "shake-soft");

  unlockSprite(context.attackerIndex);
  unlockSprite(context.defenderIndex);

  attackerWrap.style.removeProperty("--lunge-rise");

  await sleep(260);
}

async function playKnockoutSequence(downedPlayers) {
  if (!downedPlayers || downedPlayers.length === 0) return;

  const text = downedPlayers.length > 1 ? "DOUBLE K.O." : "K.O.";
  els.koBanner.textContent = text;
  els.koBanner.classList.remove("show");
  void els.koBanner.offsetWidth;
  els.koBanner.classList.add("show");

  for (const player of downedPlayers) {
    const wrap = player === 0 ? els.fighterWrap0 : els.fighterWrap1;
    const fallClass = player === 0 ? "ko-fall-p1" : "ko-fall-p2";
    wrap.classList.remove("down-p1", "down-p2", "ko-fall-p1", "ko-fall-p2");
    wrap.classList.add(fallClass);
    lockSprite(player, "HIT", SPRITE_META.framesPerRow - 1);
  }

  await sleep(620);

  for (const player of downedPlayers) {
    const wrap = player === 0 ? els.fighterWrap0 : els.fighterWrap1;
    const fallClass = player === 0 ? "ko-fall-p1" : "ko-fall-p2";
    const downClass = player === 0 ? "down-p1" : "down-p2";
    wrap.classList.remove("flush-p1", "flush-p2");
    wrap.classList.remove(fallClass);
    wrap.classList.add(downClass);
    lockSprite(player, "HIT", SPRITE_META.framesPerRow - 1);
  }

  await sleep(560);

  els.arena.classList.add("ko-flush");
  playFlushSfx();
  for (const player of downedPlayers) {
    const wrap = player === 0 ? els.fighterWrap0 : els.fighterWrap1;
    const flushClass = player === 0 ? "flush-p1" : "flush-p2";
    const downClass = player === 0 ? "down-p1" : "down-p2";
    wrap.classList.remove(downClass);
    wrap.classList.add(flushClass);
  }

  await sleep(760);
  els.arena.classList.remove("ko-flush");
  els.koBanner.classList.remove("show");
}

function applyStreakFromStanceResult() {
  if (state.stanceWinner === null) {
    pushLog("Stance tie. Streaks hold.", true);
    return;
  }

  const winner = state.stanceWinner;
  const loser = winner === 0 ? 1 : 0;
  state.winStreak[winner] = clamp((state.winStreak[winner] || 0) + 1, 0, 3);
  state.winStreak[loser] = 0;

  const streak = state.winStreak[winner];
  if (streak >= 3) {
    pushLog(`P${winner + 1} streak x${streak}: signature specials primed.`, true);
    return;
  }
  if (streak === 2) {
    pushLog(`P${winner + 1} streak x2: advanced attacks primed.`, true);
    return;
  }
  pushLog(`P${winner + 1} streak x1: momentum gained.`, true);
}

async function resolveBeatAnimated() {
  state.phase = "animating";
  clearPickTimeout();
  render();

  const attackerIndex =
    state.stanceWinner === null
      ? (buildAttackContext(0, 1).initiativeBase >= buildAttackContext(1, 0).initiativeBase ? 0 : 1)
      : state.stanceWinner;
  const defenderIndex = attackerIndex === 0 ? 1 : 0;

  if (state.stanceWinner === null) {
    pushLog("RPS tie. No clean opening.", true);
  } else {
    pushLog(`${state.fighters[attackerIndex].name} wins opening and attacks first.`);
  }
  render();
  await sleep(220);

  if (state.stanceWinner !== null) {
    const context = buildAttackContext(attackerIndex, defenderIndex);
    const attacker = state.fighters[context.attackerIndex];
    const defender = state.fighters[context.defenderIndex];

    if (attacker.hp > 0 && defender.hp > 0) {
      const outcome = computeStrikeOutcome(context);
      await playStrikeAnimation(context, outcome);
      state.stageDistance = clamp(state.stageDistance - 22, 140, 320);
      render();
    }
  }

  applyStreakFromStanceResult();

  const p1Down = state.fighters[0].hp <= 0;
  const p2Down = state.fighters[1].hp <= 0;

  if (p1Down || p2Down) {
    const downedPlayers = [];
    if (p1Down) downedPlayers.push(0);
    if (p2Down) downedPlayers.push(1);
    await playKnockoutSequence(downedPlayers);
  }

  if (!p1Down && !p2Down) {
    state.beatNumber += 1;
    pushLog("Clash resolved. Next RPS countdown.", true);
    void startRpsBeatFlow();
    return;
  }

  if (p1Down && p2Down) {
    state.phase = "roundOver";
    clearCombatFx({ preserveKnockdown: true });
    pushLog("Double KO. Round draw. Press N for next round.", true);
    render();
    return;
  }

  const winner = p1Down ? 1 : 0;
  const loser = winner === 0 ? 1 : 0;
  state.roundWins[winner] += 1;

  pushLog(
    `${state.fighters[winner].name} KOs ${state.fighters[loser].name}. Round to P${winner + 1}.`,
    true
  );

  if (state.roundWins[winner] >= ROUND_TARGET) {
    state.phase = "matchOver";
    clearCombatFx({ preserveKnockdown: true });
    pushLog(`P${winner + 1} wins the match. Press M for rematch.`, true);
    render();
    return;
  }

  state.phase = "roundOver";
  clearCombatFx({ preserveKnockdown: true });
  pushLog("Press N to start the next round.", true);
  render();
}

function moveSelectionGrid(player, dx, dy) {
  if (state.selectLocked[player]) return;
  const total = ROSTER.length;
  const cols = SELECT_ROSTER_COLUMNS;
  const rows = Math.ceil(total / cols);
  let idx = state.selectIndex[player];
  let row = Math.floor(idx / cols);
  let col = idx % cols;

  if (dx !== 0) {
    col = (col + dx + cols) % cols;
  }
  if (dy !== 0) {
    row = (row + dy + rows) % rows;
  }

  let next = row * cols + col;
  if (next >= total) {
    next = total - 1;
  }
  state.selectIndex[player] = next;
}

function toggleSelectionLock(player) {
  state.selectLocked[player] = !state.selectLocked[player];
}

function handleSelectInput(key) {
  if (key === "a") moveSelectionGrid(0, -1, 0);
  if (key === "d") moveSelectionGrid(0, 1, 0);
  if (key === "w") moveSelectionGrid(0, 0, -1);
  if (key === "s") moveSelectionGrid(0, 0, 1);
  if (key === "f") toggleSelectionLock(0);

  if (key === "j") moveSelectionGrid(1, -1, 0);
  if (key === "l") moveSelectionGrid(1, 1, 0);
  if (key === "i") moveSelectionGrid(1, 0, -1);
  if (key === "k") moveSelectionGrid(1, 0, 1);
  if (key === "h") toggleSelectionLock(1);

  if (state.selectLocked[0] && state.selectLocked[1]) {
    if (!state.assetsReady) {
      pushLog("Sprite sheets still loading. Match will start when ready.", true);
      return;
    }
    void startMatch();
  }
}

function setStanceChoice(player, nextIndex) {
  if (state.phase !== "pick") return;
  const clamped = clamp(nextIndex, 0, GI_STANCES.length - 1);
  const wasLocked = state.stanceLocked[player];
  state.pendingStanceChoice[player] = clamped;
  state.stanceLocked[player] = true;
  state.moveLocked[player] = true;
  if (!wasLocked) {
    pushLog(`P${player + 1} locked hidden choice.`, true);
  }
}

function handlePickInput(key) {
  if (key === "a") setStanceChoice(0, 0);
  if (key === "s") setStanceChoice(0, 1);
  if (key === "d") setStanceChoice(0, 2);

  if (key === "j") setStanceChoice(1, 0);
  if (key === "k") setStanceChoice(1, 1);
  if (key === "l") setStanceChoice(1, 2);
}

function handleInput(key) {
  ensureMusicStarted();

  if (!state.assetsReady && state.phase !== "select") {
    return;
  }

  if (state.phase === "intro" || state.phase === "countdown" || state.phase === "animating") {
    return;
  }

  if (state.phase === "select") {
    handleSelectInput(key);
    return;
  }

  if (state.phase === "pick") {
    handlePickInput(key);
    return;
  }

  if (state.phase === "roundOver" && key === "n") {
    nextRound();
    return;
  }

  if (state.phase === "matchOver" && key === "m") {
    backToSelect();
  }
}

function renderSelectCard(player) {
  const template = ROSTER[state.selectIndex[player]];
  const nameEl = player === 0 ? els.selName0 : els.selName1;
  const statsEl = player === 0 ? els.selStats0 : els.selStats1;
  const affinityEl = player === 0 ? els.selAffinity0 : els.selAffinity1;
  const lockEl = player === 0 ? els.selLock0 : els.selLock1;

  nameEl.textContent = template.name;
  statsEl.textContent = `Power ${template.stats.power} | Speed ${template.stats.speed} | Accuracy ${template.stats.accuracy} | HP ${template.maxHp}`;
  affinityEl.textContent = `Power: ${template.profile.power.join(", ")} | Speed: ${template.profile.speed.join(
    ", "
  )} | Accuracy: ${template.profile.accuracy.join(", ")} | Signature: ${template.signature.title}`;
  lockEl.textContent = state.selectLocked[player] ? `Locked in: ${template.name}` : "Unlocked";
  renderSelectionAvatar(player, template.id);
}

function renderPhaseBanner() {
  let text = "";
  if (state.phase === "select") {
    text = state.assetsReady ? "Character Select" : "Loading Sprite Sheets...";
  } else if (state.phase === "intro") {
    const p1 = state.fighters[0];
    const p2 = state.fighters[1];
    text = p1 && p2 ? `${p1.name} VS ${p2.name}` : "Matchup";
  } else if (state.phase === "countdown") {
    text = `Round ${state.roundNumber} | Beat ${state.beatNumber} | Countdown`;
  } else if (state.phase === "pick") {
    text = `Round ${state.roundNumber} | Beat ${state.beatNumber} | Hidden picks: A/S/D vs J/K/L`;
  } else if (state.phase === "animating") {
    text = `Round ${state.roundNumber} | Beat ${state.beatNumber} | Clash executing`;
  } else if (state.phase === "roundOver") {
    text = `Round ${state.roundNumber} complete | Press N for next round`;
  } else if (state.phase === "matchOver") {
    text = "Match Over | Press M for rematch";
  }
  els.phaseBanner.textContent = text;
}

function renderHUD() {
  const p1 = state.fighters[0];
  const p2 = state.fighters[1];
  if (!p1 || !p2) return;

  applyStagePositions();

  els.p1Name.textContent = `P1 ${p1.name}`;
  els.p2Name.textContent = `P2 ${p2.name}`;
  els.p1Wins.textContent = String(state.roundWins[0]);
  els.p2Wins.textContent = String(state.roundWins[1]);

  const p1HealthPct = (p1.hp / p1.maxHp) * 100;
  const p2HealthPct = (p2.hp / p2.maxHp) * 100;

  els.p1Health.style.width = `${p1HealthPct}%`;
  els.p2Health.style.width = `${p2HealthPct}%`;

  els.p1HealthText.textContent = `${p1.hp} / ${p1.maxHp}`;
  els.p2HealthText.textContent = `${p2.hp} / ${p2.maxHp}`;

  const p1Critical = p1.hp > 0 && p1.hp <= p1.maxHp / 3;
  const p2Critical = p2.hp > 0 && p2.hp <= p2.maxHp / 3;
  els.fighterSprite0.classList.toggle("critical", p1Critical);
  els.fighterSprite1.classList.toggle("critical", p2Critical);

  const stanceClassFor = (stanceId) => {
    if (stanceId === "ACID") return "stance-acid";
    if (stanceId === "MUCUS") return "stance-mucus";
    return "stance-peristalsis";
  };

  const s0 = state.stanceChoice[0] == null ? null : getCurrentStance(0);
  const s1 = state.stanceChoice[1] == null ? null : getCurrentStance(1);
  els.fighterSprite0.classList.remove("stance-acid", "stance-mucus", "stance-peristalsis", "stance-locked");
  els.fighterSprite1.classList.remove("stance-acid", "stance-mucus", "stance-peristalsis", "stance-locked");
  if (s0) els.fighterSprite0.classList.add(stanceClassFor(s0.id));
  if (s1) els.fighterSprite1.classList.add(stanceClassFor(s1.id));
  els.fighterSprite0.classList.toggle("stance-locked", state.stanceLocked[0]);
  els.fighterSprite1.classList.toggle("stance-locked", state.stanceLocked[1]);

  els.fighterTag0.textContent = `P1 ${p1.name}`;
  els.fighterTag1.textContent = `P2 ${p2.name}`;
}

function renderVsMarquee() {
  const p1 = state.fighters[0];
  const p2 = state.fighters[1];
  if (!p1 || !p2) {
    els.vsMarquee.classList.remove("show");
    return;
  }

  els.vsMarqueeP1.textContent = p1.name;
  els.vsMarqueeP2.textContent = p2.name;
  els.vsMarquee.classList.toggle("show", state.phase === "intro");
}

function renderSharedRoll() {
  if (!els.countdownDisplay || !els.inputTimerBar) {
    return;
  }

  updatePickTimerVisual();

  if (state.phase !== "pick") {
    els.countdownDisplay.textContent = state.countdownText || "READY";
  }

  const p1Stance = state.stanceChoice[0] == null ? null : getCurrentStance(0);
  const p2Stance = state.stanceChoice[1] == null ? null : getCurrentStance(1);
  const picksRevealed = state.phase !== "pick" && p1Stance != null && p2Stance != null;
  const p1StanceLabel = picksRevealed ? p1Stance.label : state.stanceLocked[0] ? "LOCKED" : "?";
  const p2StanceLabel = picksRevealed ? p2Stance.label : state.stanceLocked[1] ? "LOCKED" : "?";
  const bothLocked = state.stanceLocked[0] && state.stanceLocked[1];
  const revealActive = performance.now() < state.showdownResolveUntil;

  let edgeClass = "edge-tie";
  let edgeText = bothLocked ? "Sealed Choices" : "Awaiting Picks";
  let outcomeText = "VS";
  if (picksRevealed) {
    if (state.stanceWinner === 0) {
      edgeClass = "edge-p1";
      edgeText = "P1 Edge";
      outcomeText = "P1 WIN";
    } else if (state.stanceWinner === 1) {
      edgeClass = "edge-p2";
      edgeText = "P2 Edge";
      outcomeText = "P2 WIN";
    } else {
      outcomeText = "TIE";
    }
  } else if (bothLocked) {
    outcomeText = "SEALED";
    edgeText = "Reveal on timer";
  }

  const shortLabelFor = (stance) => {
    if (!stance) return "?";
    if (stance.id === "ACID") return "ACD";
    if (stance.id === "MUCUS") return "MUC";
    return "PER";
  };

  const miniClassFor = (stance) => {
    if (!stance) return "stance-unknown";
    if (stance.id === "ACID") return "stance-acid";
    if (stance.id === "MUCUS") return "stance-mucus";
    return "stance-peristalsis";
  };

  if (els.rpsChipP1) {
    els.rpsChipP1.textContent = `P1 ${p1StanceLabel}`;
    els.rpsChipP1.classList.toggle("selected", state.stanceLocked[0]);
  }
  if (els.rpsChipP2) {
    els.rpsChipP2.textContent = `P2 ${p2StanceLabel}`;
    els.rpsChipP2.classList.toggle("selected", state.stanceLocked[1]);
  }
  if (els.rpsOutcome) {
    els.rpsOutcome.textContent = outcomeText;
  }
  if (els.rpsShowdown) {
    els.rpsShowdown.classList.remove("edge-p1", "edge-p2", "edge-tie", "is-resolve");
    els.rpsShowdown.classList.add(edgeClass);
    if (revealActive) {
      els.rpsShowdown.classList.add("is-resolve");
    }
  }

  let miniWinnerClass = "winner-tie";
  let miniEffectClass = "effect-none";
  let miniFxText = state.phase === "pick" ? (bothLocked ? "SEALED" : "PICK") : "READY";
  if (picksRevealed && state.stanceWinner != null) {
    miniWinnerClass = state.stanceWinner === 0 ? "winner-p1" : "winner-p2";
    const winnerStance = state.stanceWinner === 0 ? p1Stance : p2Stance;
    if (winnerStance?.id === "MUCUS") {
      miniEffectClass = revealActive ? "effect-mucus" : "effect-none";
      miniFxText = "SLIME!";
    } else if (winnerStance?.id === "ACID") {
      miniEffectClass = revealActive ? "effect-acid" : "effect-none";
      miniFxText = "BURN!";
    } else {
      miniEffectClass = revealActive ? "effect-peristalsis" : "effect-none";
      miniFxText = "WHIP!";
    }
  } else if (bothLocked) {
    miniFxText = "CLASH";
  }

  if (els.miniAvatarP1) {
    els.miniAvatarP1.className = `mini-avatar p1 ${miniClassFor(p1Stance)}${
      state.stanceLocked[0] ? " selected" : ""
    }`;
  }
  if (els.miniAvatarP2) {
    els.miniAvatarP2.className = `mini-avatar p2 ${miniClassFor(p2Stance)}${
      state.stanceLocked[1] ? " selected" : ""
    }`;
  }
  if (els.miniAvatarLabelP1) {
    els.miniAvatarLabelP1.textContent = `P1 ${picksRevealed ? shortLabelFor(p1Stance) : state.stanceLocked[0] ? "LOCK" : "?"}`;
  }
  if (els.miniAvatarLabelP2) {
    els.miniAvatarLabelP2.textContent = `P2 ${picksRevealed ? shortLabelFor(p2Stance) : state.stanceLocked[1] ? "LOCK" : "?"}`;
  }
  if (els.miniFx) {
    els.miniFx.textContent = miniFxText;
  }
  if (els.miniRpsArena) {
    els.miniRpsArena.classList.remove(
      "winner-p1",
      "winner-p2",
      "winner-tie",
      "effect-acid",
      "effect-mucus",
      "effect-peristalsis",
      "effect-none"
    );
    els.miniRpsArena.classList.add(miniWinnerClass, miniEffectClass);
  }

  els.sharedDice.textContent = `P1 ${p1StanceLabel} vs P2 ${p2StanceLabel}`;
  els.sharedTier.textContent = `Peristalsis > Acid > Mucus > Peristalsis • ${edgeText}`;
}

function renderStrengthSummary(player) {
  const summaryEl = player === 0 ? els.strengthP1 : els.strengthP2;
  const fillEl = player === 0 ? els.matchFillP1 : els.matchFillP2;
  const tagsEl = player === 0 ? els.rollTagsP1 : els.rollTagsP2;
  const stance = state.stanceChoice[player] == null ? null : getCurrentStance(player);
  const streak = state.winStreak[player] || 0;

  if (!stance) {
    if (state.phase === "pick" && state.stanceLocked[player]) {
      summaryEl.textContent = "Choice sealed (hidden).";
      fillEl.style.width = "28%";
      tagsEl.textContent = "Stance hidden | Reveal on timer | Streak x0";
    } else if (state.phase === "pick") {
      summaryEl.textContent = "Pick a hidden stance now.";
      fillEl.style.width = "0%";
      tagsEl.textContent = "A/S/D or J/K/L | Streak x0";
    } else {
      summaryEl.textContent = "Waiting for countdown.";
      fillEl.style.width = "0%";
      tagsEl.textContent = "Stance -- | Edge -- | Streak x0";
    }
    return;
  }

  const edge = state.stanceEdge[player] || 0;
  const pct = clamp(28 + streak * 22 + (edge === 1 ? 12 : edge === -1 ? -8 : 0), 10, 100);
  fillEl.style.width = `${pct}%`;
  summaryEl.textContent = `${stance.label} stance • Streak x${streak}`;

  const edgeText = edge === 1 ? "Edge+" : edge === -1 ? "Edge-" : "Edge0";
  tagsEl.textContent = `Stance ${stance.label} | ${edgeText} | Streak x${streak}`;
}

function renderMoves(player) {
  const fillEl = player === 0 ? els.attackFillP1 : els.attackFillP2;
  const textEl = player === 0 ? els.attackTextP1 : els.attackTextP2;
  const lockEl = player === 0 ? els.lockP1 : els.lockP2;
  const stance = state.stanceChoice[player] == null ? null : getCurrentStance(player);
  const previewMove = state.previewMove[player];
  const selectedMove = state.chosenMove[player];
  const move = state.stanceLocked[player] ? selectedMove || previewMove : previewMove;

  if (!move || !stance) {
    fillEl.style.width = "0%";
    fillEl.style.background = "linear-gradient(90deg, #334155, #475569)";
    if (state.phase === "pick" && state.stanceLocked[player]) {
      textEl.textContent = "Move hidden until reveal.";
      lockEl.textContent = "Choice sealed.";
    } else if (state.phase === "pick") {
      textEl.textContent = "Waiting for hidden stance pick.";
      lockEl.textContent = "Enter A/S/D or J/K/L.";
    } else {
      textEl.textContent = "Waiting for stance input.";
      lockEl.textContent = "";
    }
    return;
  }

  const evalResult = state.rollEval[player] || {
    match: { power: false, speed: false, accuracy: false },
    alignment: 1,
  };
  const synergy = getMoveSynergyScore(move, evalResult);
  const streak = state.winStreak[player] || 0;
  const tierBoost = move.tier === "special" ? 30 : move.tier === "advanced" ? 18 : 8;
  const moveForce = move.power * 7 + move.speed * 4 + move.accuracy * 3;
  const streakBoost = streak * 12;
  const powerPct = clamp(
    Math.round(24 + synergy * 2.2 + tierBoost + moveForce * 0.12 + streakBoost),
    10,
    100
  );
  fillEl.style.width = `${powerPct}%`;

  if (move.tier === "special") {
    fillEl.style.background = "linear-gradient(90deg, #ef4444, #f59e0b, #facc15)";
  } else if (move.tier === "advanced") {
    fillEl.style.background = "linear-gradient(90deg, #22c55e, #38bdf8)";
  } else {
    fillEl.style.background = "linear-gradient(90deg, #38bdf8, #22c55e)";
  }

  const tierLabel = move.tier === "special" ? "SPECIAL" : move.tier === "advanced" ? "ADV" : "BASIC";
  const kindLabel = getMoveKindCfg(move).label.toUpperCase();
  textEl.textContent = `${stance.label}: ${move.name} • ${kindLabel} • ${tierLabel}`;

  const lockText = state.stanceLocked[player] ? `Picked ${stance.label}` : `Awaiting pick`;
  const nextTier = getStreakTier((state.winStreak[player] || 0) + 1).toUpperCase();
  const keyHint = player === 0 ? "A/S/D" : "J/K/L";
  lockEl.textContent = `${lockText} • Next streak tier ${nextTier} • ${keyHint}`;
}

function renderLog() {
  els.log.innerHTML = "";
  for (const entry of state.log) {
    const li = document.createElement("li");
    li.textContent = entry;
    els.log.appendChild(li);
  }
}

function renderControlsHint() {
  if (state.phase === "select") {
    els.controlsHint.textContent = state.assetsReady
      ? "Choose fighters on the roster grid. P1: WASD + F lock. P2: IJKL + H lock."
      : "Loading high-res sprite sheets...";
    return;
  }

  if (state.phase === "intro") {
    els.controlsHint.textContent = "VS marquee intro...";
  } else if (state.phase === "countdown") {
    els.controlsHint.textContent = "3-2-1-FIGHT. Get ready: P1 A/S/D, P2 J/K/L.";
  } else if (state.phase === "pick") {
    els.controlsHint.textContent =
      "Hidden pick mode: P1 A/S/D, P2 J/K/L. Choices reveal only when timer ends.";
  } else if (state.phase === "animating") {
    els.controlsHint.textContent = "RPS winner attacks now. Streaks increase attack tier and impact.";
  } else if (state.phase === "roundOver") {
    els.controlsHint.textContent = "Press N for next round.";
  } else if (state.phase === "matchOver") {
    els.controlsHint.textContent = "Press M to return to character select.";
  }

  els.controlsHint.classList.toggle("match-over", state.phase === "matchOver");
}

function render() {
  renderPhaseBanner();

  const inSelect = state.phase === "select";
  els.selectScreen.classList.toggle("hidden", !inSelect);
  els.matchScreen.classList.toggle("hidden", inSelect);

  renderSelectCard(0);
  renderSelectCard(1);
  renderSelectRoster();

  if (!inSelect) {
    renderHUD();
    renderVsMarquee();
    renderSharedRoll();
    renderStrengthSummary(0);
    renderStrengthSummary(1);
    renderMoves(0);
    renderMoves(1);
    renderControlsHint();
  } else {
    renderControlsHint();
  }

  renderLog();
}

function startSpriteLoop() {
  if (state.spriteLoopStarted) return;
  state.spriteLoopStarted = true;
  window.requestAnimationFrame(spriteLoop);
}

function init() {
  initSelectRoster();
  clearCombatFx();
  resetSpriteState();
  applyStagePositions();
  pushLog("Loading sprite sheets...", true);
  render();

  preloadSpriteSheets()
    .then(() => {
      state.assetsReady = true;
      pushLog("Sprite sheets loaded. Pick fighters. GI-RPS countdown now drives each clash.", true);
      if (state.phase === "select" && state.selectLocked[0] && state.selectLocked[1]) {
        void startMatch();
      }
      render();
    })
    .catch((error) => {
      pushLog(`Sprite load error: ${error.message}`, true);
      render();
    });

  startSpriteLoop();
}

function handleAudioGesture() {
  ensureMusicStarted();
}

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (!KEY_BINDINGS.has(key)) return;
  event.preventDefault();
  handleInput(key);
  render();
});

window.addEventListener("pointerdown", handleAudioGesture, { passive: true });
window.addEventListener("mousedown", handleAudioGesture, { passive: true });
window.addEventListener("touchstart", handleAudioGesture, { passive: true });

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && audioState.musicStarted) {
      ensureAudioReady();
    }
  });
}

init();
