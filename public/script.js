// Taux fixe garanti par traité (Union monétaire ouest-africaine) : 1 EUR = 655.957 XOF.
// Ce taux est fixe depuis des décennies : aucune API externe ni base de données n'est nécessaire.
const XOF_PER_EUR = 655.957;

const CURRENCIES = {
  XOF: { code: "XOF", name: "Franc CFA", flag: "🌍", decimals: 0 },
  EUR: { code: "EUR", name: "Euro", flag: "🇪🇺", decimals: 2 },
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
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function parseAmount(raw) {
  // Accepte "1 000,50" comme "1000.50".
  const cleaned = String(raw).replace(/\s/g, "").replace(",", ".");
  const n = parseFloat(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// --- Références DOM ------------------------------------------------------
const amountInput = document.getElementById("amount");
const resultOutput = document.getElementById("result");
const rateBanner = document.getElementById("rateBanner");
const swapBtn = document.getElementById("swap");
const els = {
  fromFlag: document.getElementById("fromFlag"),
  fromCode: document.getElementById("fromCode"),
  toFlag: document.getElementById("toFlag"),
  toCode: document.getElementById("toCode"),
};

// --- Rendu --------------------------------------------------------------
function renderCurrencies() {
  const from = CURRENCIES[state.from];
  const to = CURRENCIES[state.to];
  els.fromFlag.textContent = from.flag;
  els.fromCode.textContent = from.code;
  els.toFlag.textContent = to.flag;
  els.toCode.textContent = to.code;
}

function renderResult() {
  const amount = parseAmount(amountInput.value);
  if (amount === null) {
    resultOutput.textContent = formatAmount(0, state.to);
    return;
  }
  const converted = convert(amount, state.from, state.to);
  resultOutput.textContent = formatAmount(converted, state.to);
}

// --- Interactions -------------------------------------------------------
function swap() {
  [state.from, state.to] = [state.to, state.from];
  renderCurrencies();
  renderResult();
}

amountInput.addEventListener("input", renderResult);
swapBtn.addEventListener("click", swap);

// Cliquer sur une pastille de devise inverse aussi le sens (2 devises seulement).
document.getElementById("fromCurrency").addEventListener("click", swap);
document.getElementById("toCurrency").addEventListener("click", swap);

// --- Init ---------------------------------------------------------------
renderCurrencies();
renderResult();
