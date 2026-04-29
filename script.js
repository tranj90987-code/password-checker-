const passwordInput = document.querySelector("#password");
const togglePassword = document.querySelector("#togglePassword");
const strengthLabel = document.querySelector("#strengthLabel");
const scoreLabel = document.querySelector("#scoreLabel");
const meterFill = document.querySelector("#meterFill");
const crackTime = document.querySelector("#crackTime");
const rulesList = document.querySelector("#rulesList");
const suggestionsList = document.querySelector("#suggestionsList");

const commonPatterns = [
  "password",
  "qwerty",
  "admin",
  "welcome",
  "letmein",
  "abc123",
  "123456",
  "iloveyou"
];

const rules = [
  {
    label: "At least 12 characters",
    test: (password) => password.length >= 12,
    suggestion: "Use 12 or more characters. Longer passphrases are usually easier to remember and harder to crack."
  },
  {
    label: "Contains uppercase and lowercase letters",
    test: (password) => /[a-z]/.test(password) && /[A-Z]/.test(password),
    suggestion: "Mix uppercase and lowercase letters."
  },
  {
    label: "Contains at least one number",
    test: (password) => /\d/.test(password),
    suggestion: "Add a number somewhere that is not obvious."
  },
  {
    label: "Contains at least one symbol",
    test: (password) => /[^A-Za-z0-9]/.test(password),
    suggestion: "Add a symbol such as !, #, %, or ?."
  },
  {
    label: "Avoids common password words",
    test: (password) => !commonPatterns.some((pattern) => password.toLowerCase().includes(pattern)),
    suggestion: "Avoid common words like password, qwerty, admin, and welcome."
  },
  {
    label: "Avoids long repeated characters",
    test: (password) => !/(.)\1{2,}/.test(password),
    suggestion: "Avoid repeating the same character three or more times."
  }
];

function calculateEntropy(password) {
  let poolSize = 0;

  if (/[a-z]/.test(password)) poolSize += 26;
  if (/[A-Z]/.test(password)) poolSize += 26;
  if (/\d/.test(password)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(password)) poolSize += 32;

  if (!poolSize || !password.length) return 0;

  return Math.log2(poolSize) * password.length;
}

function estimateCrackTime(entropy) {
  if (!entropy) return "Start typing to see an estimate.";

  const guessesPerSecond = 1_000_000_000;
  const seconds = Math.pow(2, entropy) / guessesPerSecond;

  if (seconds < 1) return "Estimated crack time: instantly.";
  if (seconds < 60) return `Estimated crack time: ${Math.round(seconds)} seconds.`;
  if (seconds < 3600) return `Estimated crack time: ${Math.round(seconds / 60)} minutes.`;
  if (seconds < 86400) return `Estimated crack time: ${Math.round(seconds / 3600)} hours.`;
  if (seconds < 31536000) return `Estimated crack time: ${Math.round(seconds / 86400)} days.`;

  const years = seconds / 31536000;
  if (years < 1000) return `Estimated crack time: ${Math.round(years)} years.`;

  return "Estimated crack time: centuries.";
}

function getStrength(score) {
  if (score === 0) return { label: "Empty", color: "#b42318" };
  if (score < 35) return { label: "Weak", color: "#b42318" };
  if (score < 60) return { label: "Fair", color: "#b46616" };
  if (score < 80) return { label: "Good", color: "#147d64" };
  return { label: "Strong", color: "#16825f" };
}

function scorePassword(password) {
  const entropy = calculateEntropy(password);
  const passedRules = rules.filter((rule) => rule.test(password)).length;
  let score = Math.min(100, Math.round((entropy / 90) * 70 + (passedRules / rules.length) * 30));

  if (password.length < 8) score = Math.min(score, 30);
  if (commonPatterns.some((pattern) => password.toLowerCase().includes(pattern))) score = Math.min(score, 45);
  if (/(.)\1{2,}/.test(password)) score = Math.min(score, 65);

  return { entropy, score };
}

function renderRules(password) {
  rulesList.innerHTML = "";

  rules.forEach((rule) => {
    const item = document.createElement("li");
    item.className = rule.test(password) ? "pass" : "";
    item.textContent = rule.label;
    rulesList.append(item);
  });
}

function renderSuggestions(password) {
  suggestionsList.innerHTML = "";

  const suggestions = rules
    .filter((rule) => !rule.test(password))
    .map((rule) => rule.suggestion);

  if (password.length === 0) {
    suggestions.push("Try a memorable phrase with unrelated words, numbers, and symbols.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Looks solid. Use a unique password for every account.");
  }

  suggestions.forEach((suggestion) => {
    const item = document.createElement("li");
    item.className = suggestions.length === 1 && suggestion.startsWith("Looks") ? "pass" : "";
    item.textContent = suggestion;
    suggestionsList.append(item);
  });
}

function updateChecker() {
  const password = passwordInput.value;
  const { entropy, score } = scorePassword(password);
  const strength = getStrength(score);

  strengthLabel.textContent = strength.label;
  scoreLabel.textContent = `${score} / 100`;
  meterFill.style.width = `${score}%`;
  meterFill.style.backgroundColor = strength.color;
  crackTime.textContent = estimateCrackTime(entropy);

  renderRules(password);
  renderSuggestions(password);
}

togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  togglePassword.title = isHidden ? "Hide password" : "Show password";
  passwordInput.focus();
});

passwordInput.addEventListener("input", updateChecker);

updateChecker();
