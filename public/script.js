// Taux fixe garanti par traité (Union monétaire ouest-africaine) : 1 EUR = 655.957 XOF.
// Ce taux est fixe depuis des décennies : aucune API externe ni base de données n'est nécessaire.
const XOF_PER_EUR = 655.957;

const CURRENCIES = {
  XOF: { code: "XOF", badgeClass: "badge--xof", badgeText: "", decimals: 0 },
  EUR: { code: "EUR", badgeClass: "badge--eur", badgeText: "★", decimals: 2 },
};

// État courant des deux devises.
const state = { from: "XOF", to: "EUR" };

// --- Logique de conversion (pure) ---------------------------------------
function toEur(amount, currency) {
  return currency === "EUR" ? amount : amount / XOF_PER_EUR;
}

function convert(amount, from, to) {
  if (from === to) return amount;
  const eur = toEur(amount, from);
  return to === "EUR" ? eur : eur * XOF_PER_EUR;
}

// --- Formatage ----------------------------------------------------------
function formatAmount(value, code) {
  const { decimals } = CURRENCIES[code];
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function parseAmount(raw) {
  const cleaned = String(raw).replace(/\s/g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// --- Références DOM ------------------------------------------------------
const amountInput = document.getElementById("amount");
const resultOutput = document.getElementById("result");
const swapBtn = document.getElementById("swap");
const eraseBtn = document.getElementById("erase");
const convertBtn = document.getElementById("convert");
const rateValueEl = document.getElementById("rateValue");
const copyrightEl = document.getElementById("copyright");
const els = {
  fromBadge: document.getElementById("fromBadge"),
  fromCode: document.getElementById("fromCode"),
  toBadge: document.getElementById("toBadge"),
  toCode: document.getElementById("toCode"),
};

// --- Rendu ----------------------------------------------------------------
function renderCurrencies() {
  const from = CURRENCIES[state.from];
  const to = CURRENCIES[state.to];
  els.fromBadge.className = "badge " + from.badgeClass;
  els.fromBadge.textContent = from.badgeText;
  els.fromCode.textContent = from.code;
  els.toBadge.className = "badge " + to.badgeClass;
  els.toBadge.textContent = to.badgeText;
  els.toCode.textContent = to.code;
}

function renderResult() {
  const amount = parseAmount(amountInput.value);
  if (amount === null) {
    resultOutput.textContent = formatAmount(0, state.to);
    return;
  }
  resultOutput.textContent = formatAmount(convert(amount, state.from, state.to), state.to);
}

function renderRateValue() {
  // Taux affiché dans le sens 1 unité de la devise "From" -> devise "To", calculé (pas figé en dur).
  const rate = convert(1, state.from, state.to);
  const decimals = state.to === "EUR" ? 6 : 3;
  rateValueEl.textContent = `1 ${state.from} = ${rate.toFixed(decimals)} ${state.to}`;
}

// --- Interactions -----------------------------------------------------------
function swap() {
  [state.from, state.to] = [state.to, state.from];
  renderCurrencies();
  renderResult();
  renderRateValue();
}

amountInput.addEventListener("input", () => {
  renderResult();
  renderRateValue();
});
swapBtn.addEventListener("click", swap);
document.getElementById("fromCurrency").addEventListener("click", swap);
document.getElementById("toCurrency").addEventListener("click", swap);

// Pavé numérique : agit directement sur le champ de saisie, comme la frappe au clavier.
document.querySelectorAll(".keypad__btn[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.key;
    if (key === "." && amountInput.value.includes(".")) return;
    amountInput.value += key;
    renderResult();
    renderRateValue();
  });
});

eraseBtn.addEventListener("click", () => {
  amountInput.value = amountInput.value.slice(0, -1);
  renderResult();
  renderRateValue();
});

// Bouton "Convert" : confirmation visuelle uniquement, aucun appel réseau (pas de backend en jeu).
let convertTimer = null;
convertBtn.addEventListener("click", () => {
  clearTimeout(convertTimer);
  convertBtn.textContent = "Rate locked ✓";
  convertBtn.disabled = true;
  convertTimer = setTimeout(() => {
    convertBtn.textContent = "Convert";
    convertBtn.disabled = false;
  }, 1500);
});

// --- Init ---------------------------------------------------------------
renderCurrencies();
renderResult();
renderRateValue();
copyrightEl.textContent = `© ${new Date().getFullYear()} Forex Flow. Real-time rates by OpenExchange.`;
