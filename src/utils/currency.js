// Taux fixe garanti par traité (Union monétaire ouest-africaine) : 1 EUR = 655.957 XOF
// Ce taux est fixe depuis des décennies, aucune API externe n'est nécessaire.
const XOF_PER_EUR = 655.957

const isValidAmount = (amount) =>
  typeof amount === 'number' && Number.isFinite(amount) && amount >= 0

const convertXofToEur = (amount) => {
  if (!isValidAmount(amount)) {
    throw new Error('Le montant doit être un nombre positif ou nul.')
  }
  return Math.round((amount / XOF_PER_EUR) * 100) / 100
}

const convertEurToXof = (amount) => {
  if (!isValidAmount(amount)) {
    throw new Error('Le montant doit être un nombre positif ou nul.')
  }
  return Math.round(amount * XOF_PER_EUR * 100) / 100
}

// Point d'entrée générique, pratique pour un futur flux "envoi d'argent"
const convert = (amount, from, to) => {
  const fromCurrency = String(from).toUpperCase()
  const toCurrency = String(to).toUpperCase()

  if (fromCurrency === toCurrency) {
    if (!isValidAmount(amount)) {
      throw new Error('Le montant doit être un nombre positif ou nul.')
    }
    return Math.round(amount * 100) / 100
  }
  if (fromCurrency === 'XOF' && toCurrency === 'EUR') return convertXofToEur(amount)
  if (fromCurrency === 'EUR' && toCurrency === 'XOF') return convertEurToXof(amount)

  throw new Error(`Conversion non supportée : ${fromCurrency} vers ${toCurrency}. Seuls XOF et EUR sont pris en charge.`)
}

module.exports = {
  XOF_PER_EUR,
  isValidAmount,
  convertXofToEur,
  convertEurToXof,
  convert
}
