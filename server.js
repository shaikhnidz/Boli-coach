const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const REGIONAL_PROFILES = {
  marathi: {
    id: "marathi",
    label: "Marathi Background",
    note: "Marathi speakers often navigate 'ژ' (zh in division/revision) shifting to 'ج' (j) or 'ش' (sh), plus s/sh and aspirated stops."
  },
  gujarati: {
    id: "gujarati",
    label: "Gujarati Background",
    note: "Gujarati speakers frequently face 'ژ' (zh in measure/vision) shifting to 'ج' or 'س', alongside s/sh and z/j distinctions."
  },
  north_indian: {
    id: "north_indian",
    label: "North Indian (UP, Bihar & Belt)",
    note: "Speakers from UP, Bihar, and wider North India often work on 'س' vs. 'ش' (s/sh), 'ز' vs. 'ج' (z/j), 'ژ' (zh), and aspirated 'جھا' (jha)."
  },
  assamese: {
    id: "assamese",
    label: "Assamese Background",
    note: "Assamese speakers benefit from focused drills on 'س' vs. 'ش' (s/sh), 'ژ' (zh in division), and crisp 'ز' vs. 'ج' contrasts."
  },
  south_indian: {
    id: "south_indian",
    label: "South Indian Background",
    note: "South Indian speakers often practice 'ژ' (zh in revision/measure), 'س' vs. 'ش' (s/sh), and 'ز' vs. 'ج' (z/j) clarity."
  },
  all_regional: {
    id: "all_regional",
    label: "All Regional Speakers",
    note: "Universal pronunciation and clarity practice across regional Indian backgrounds."
  }
};

const DRILLS = [
  {
    id: "zh-division",
    soundPair: "ژ (zh sound in English)",
    scriptHint: "Not native in Marathi/Gujarati; often said as ج (j) or ش (sh)",
    targetWord: "division",
    phrase: "The sales division finished its revision this morning.",
    regions: ["marathi", "gujarati", "north_indian", "assamese", "south_indian", "all_regional"],
    cue: "Keep your tongue blade near the ridge behind your top teeth with gentle voice vibration—like a soft buzzing 'sh', not a hard 'ج' (j) or dry 'ش' (sh).",
    commonSlip: "Saying 'di-vi-jan' (ج) or 'di-vi-shun' (ش) instead of a soft voiced 'ژ' (zh)."
  },
  {
    id: "zh-revision",
    soundPair: "ژ (zh in revision & measure)",
    scriptHint: "Voiced 'ژ' vs. 'ج' (j) and 'س' (s)",
    targetWord: "revision",
    phrase: "Please measure the final revision before you send it.",
    regions: ["marathi", "gujarati", "south_indian", "north_indian", "assamese", "all_regional"],
    cue: "Hold a smooth, voiced buzz at the roof ridge—avoid snapping into 'ج' or flattening into 'س'.",
    commonSlip: "Replacing the voiced 'ژ' with 'ج' (j) or 'س' (s)."
  },
  {
    id: "s-vs-sh-confusion",
    soundPair: "س (s) vs. ش (sh)",
    scriptHint: "Crisp 's' vs. rounded 'sh' in everyday words",
    targetWord: "confusion",
    phrase: "There was some confusion about the shift schedule.",
    regions: ["north_indian", "assamese", "marathi", "gujarati", "south_indian", "all_regional"],
    cue: "For 'س' (s), keep the tongue tip slightly back with a narrow hiss; for 'ش' (sh), round the lips slightly and pull the tongue slightly back.",
    commonSlip: "Mixing up 'س' and 'ش' or rushing past the 'sh' sound inside 'confusion'."
  },
  {
    id: "j-vs-jha",
    soundPair: "ج (j) vs. جھا (jha)",
    scriptHint: "Clean 'j' vs. breathy aspirated 'jha'",
    targetWord: "jharokha",
    phrase: "We sat near the jharokha while enjoying hot chai.",
    regions: ["north_indian", "marathi", "gujarati", "all_regional"],
    cue: "Pronounce 'ج' cleanly first, then release a clear puff of breath right after for 'جھا' without losing clarity.",
    commonSlip: "Dropping the breathy release on 'جھا' so it sounds like plain 'ج'."
  },
  {
    id: "z-vs-j-zero",
    soundPair: "ز (z) vs. ج (j)",
    scriptHint: "Light lip/teeth buzz 'ز' vs. 'ج'",
    targetWord: "zero",
    phrase: "We have zero delay on the zone update today.",
    regions: ["north_indian", "assamese", "gujarati", "marathi", "south_indian", "all_regional"],
    cue: "Touch upper teeth lightly to lower lip or keep tongue tip near upper gum with a steady buzz for 'ز'—don't swap in 'ج'.",
    commonSlip: "Saying 'jeero' (ج) instead of 'zero' (ز)."
  }
];

function analyzeAttempt({ drillId, spokenText, region, wisprKeyConfigured }) {
  const drill = DRILLS.find((d) => d.id === drillId) || DRILLS[0];
  const profile = REGIONAL_PROFILES[region] || REGIONAL_PROFILES.all_regional;
  const cleaned = (spokenText || "").trim();
  const lower = cleaned.toLowerCase();

  let score = 74;
  let status = "Good start — keep refining the sound";
  let feedback = `For ${profile.label}, focus on: ${drill.cue}`;

  if (!cleaned) {
    score = 50;
    status = "No speech text entered yet";
    feedback = `Speak aloud or type your attempt for "${drill.targetWord}" to test Boli Coach. ${drill.cue}`;
  } else if (lower.includes(drill.targetWord.toLowerCase())) {
    score = 92;
    status = "Strong target word match";
    feedback = `You hit "${drill.targetWord}" clearly! ${drill.cue}`;
  } else if (drill.targetWord === "division" && (lower.includes("divijan") || lower.includes("divishun") || lower.includes("decision"))) {
    score = 72;
    status = "Watch the 'ژ' (zh) sound";
    feedback = `Detected a close attempt, but check for ${drill.commonSlip} ${drill.cue}`;
  } else if (drill.targetWord === "revision" && (lower.includes("revijan") || lower.includes("revishun"))) {
    score = 72;
    status = "Watch the 'ژ' (zh) sound";
    feedback = `Good effort! Remember: ${drill.commonSlip} ${drill.cue}`;
  } else if (drill.targetWord === "confusion" && lower.includes("confus")) {
    score = 84;
    status = "Close — polish the 'sh' flow";
    feedback = `Almost there on "${drill.targetWord}". ${drill.cue}`;
  } else {
    score = 78;
    status = "Practiced — compare with cue";
    feedback = `Heard "${cleaned}". Common regional watch-out: ${drill.commonSlip} ${drill.cue}`;
  }

  return {
    drillId: drill.id,
    targetWord: drill.targetWord,
    soundPair: drill.soundPair,
    region: profile.label,
    heardText: cleaned || "(demo sample)",
    score,
    status,
    feedback,
    engineMode: wisprKeyConfigured ? "wispr-flow-enabled" : "local-coach-fallback"
  };
}

app.get("/api/health", (req, res) => {
  const hasWisprKey = Boolean(process.env.WISPR_FLOW_API_KEY && process.env.WISPR_FLOW_API_KEY.trim() && process.env.WISPR_FLOW_API_KEY !== "your_wispr_flow_key_here");
  res.json({
    ok: true,
    app: "Boli Coach",
    port: Number(PORT),
    apiKeyConfigured: hasWisprKey,
    keyNotice: hasWisprKey ? "Wispr Flow key detected." : "API key not set — running in built-in local pronunciation coach mode."
  });
});

app.get("/api/drills", (req, res) => {
  const region = req.query.region || "all_regional";
  const profile = REGIONAL_PROFILES[region] || REGIONAL_PROFILES.all_regional;
  const filtered = DRILLS.filter((d) => !req.query.region || d.regions.includes(region) || region === "all_regional");
  res.json({
    profile,
    profiles: Object.values(REGIONAL_PROFILES),
    drills: filtered.length ? filtered : DRILLS
  });
});

app.post("/api/evaluate", (req, res) => {
  const hasWisprKey = Boolean(process.env.WISPR_FLOW_API_KEY && process.env.WISPR_FLOW_API_KEY.trim() && process.env.WISPR_FLOW_API_KEY !== "your_wispr_flow_key_here");
  const result = analyzeAttempt({
    drillId: req.body.drillId,
    spokenText: req.body.spokenText,
    region: req.body.region,
    wisprKeyConfigured: hasWisprKey
  });
  res.json(result);
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Boli Coach running on http://0.0.0.0:${PORT}`);
});
