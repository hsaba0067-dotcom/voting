// ===== SHARED DATA STORE (localStorage-based) =====

const DEFAULT_CANDIDATES = [
  {
    id: "C-001", name: "Abebe Girma", party: "Unity Party",
    position: "Presidential Candidate", emoji: "🏛️",
    bio: "Former minister with 15 years of public service. Advocates for national unity and economic reform.",
    color: "#6c63ff", votes: 0
  },
  {
    id: "C-002", name: "Tigist Alemu", party: "Progress Alliance",
    position: "Presidential Candidate", emoji: "🌱",
    bio: "Environmental activist and economist. Focused on sustainable development and youth empowerment.",
    color: "#f093fb", votes: 0
  },
  {
    id: "C-003", name: "Dawit Bekele", party: "National Front",
    position: "Presidential Candidate", emoji: "⚡",
    bio: "Engineer turned politician. Champions infrastructure development and digital transformation.",
    color: "#4facfe", votes: 0
  },
  {
    id: "C-004", name: "Hana Tesfaye", party: "Green Future",
    position: "Presidential Candidate", emoji: "🌿",
    bio: "Climate scientist and policy expert. Committed to clean energy and environmental justice.",
    color: "#43e97b", votes: 0
  },
  {
    id: "C-005", name: "Yonas Haile", party: "Democratic Union",
    position: "Presidential Candidate", emoji: "🤝",
    bio: "Human rights lawyer with a vision for democratic governance and rule of law.",
    color: "#f7971e", votes: 0
  },
  {
    id: "C-006", name: "Meron Tadesse", party: "People's Voice",
    position: "Presidential Candidate", emoji: "📢",
    bio: "Community organizer and social entrepreneur. Fights for equality and grassroots representation.",
    color: "#f5576c", votes: 0
  },
  {
    id: "C-007", name: "Biruk Assefa", party: "Reform Movement",
    position: "Presidential Candidate", emoji: "🔄",
    bio: "Former military officer turned reformist. Prioritizes security, anti-corruption, and transparency.",
    color: "#a18cd1", votes: 0
  },
  {
    id: "C-008", name: "Selam Worku", party: "Justice League",
    position: "Presidential Candidate", emoji: "⚖️",
    bio: "Supreme court judge with 20 years of experience. Advocates for judicial independence.",
    color: "#fda085", votes: 0
  },
  {
    id: "C-009", name: "Natnael Girma", party: "Innovation Party",
    position: "Presidential Candidate", emoji: "💡",
    bio: "Tech entrepreneur and startup founder. Believes in innovation-driven economic growth.",
    color: "#84fab0", votes: 0
  },
  {
    id: "C-010", name: "Liya Kebede", party: "Heritage Alliance",
    position: "Presidential Candidate", emoji: "🏆",
    bio: "Cultural ambassador and educator. Dedicated to preserving heritage while embracing progress.",
    color: "#30cfd0", votes: 0
  },
];

const DEFAULT_VOTERS = [];

const ADMIN = { id: "admin", name: "Administrator", password: "admin123" };

// ===== INIT =====
function initData() {
  if (!localStorage.getItem("vs_candidates")) {
    localStorage.setItem("vs_candidates", JSON.stringify(DEFAULT_CANDIDATES));
  }
  if (!localStorage.getItem("vs_voters")) {
    localStorage.setItem("vs_voters", JSON.stringify(DEFAULT_VOTERS));
  }
  if (!localStorage.getItem("vs_logs")) {
    localStorage.setItem("vs_logs", JSON.stringify([]));
  }
  if (!localStorage.getItem("vs_settings")) {
    localStorage.setItem("vs_settings", JSON.stringify({
      title: "General Election 2026",
      date: "2026-04-29",
      status: "open"
    }));
  }
}

// ===== GETTERS / SETTERS =====
function getCandidates() {
  return JSON.parse(localStorage.getItem("vs_candidates")) || [];
}
function setCandidates(data) {
  localStorage.setItem("vs_candidates", JSON.stringify(data));
}
function getVoters() {
  return JSON.parse(localStorage.getItem("vs_voters")) || [];
}
function setVoters(data) {
  localStorage.setItem("vs_voters", JSON.stringify(data));
}
function getLogs() {
  return JSON.parse(localStorage.getItem("vs_logs")) || [];
}
function addLog(message) {
  const logs = getLogs();
  logs.unshift({ time: new Date().toLocaleTimeString(), message });
  localStorage.setItem("vs_logs", JSON.stringify(logs.slice(0, 100)));
}
function getSettings() {
  return JSON.parse(localStorage.getItem("vs_settings")) || {};
}
function setSettings(data) {
  localStorage.setItem("vs_settings", JSON.stringify(data));
}

initData();
