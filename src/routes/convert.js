const { convert, XOF_PER_EUR } = require('../utils/currency')

const SUPPORTED = ['XOF', 'EUR']

module.exports = (app) => {
  app.get('/api/convert', (req, res) => {
    const { amount, from, to } = req.query

    const parsedAmount = parseFloat(amount)
    const fromCurrency = (from || '').toUpperCase()
    const toCurrency = (to || '').toUpperCase()

    if (amount === undefined || isNaN(parsedAmount) || parsedAmount < 0) {
      const message = `Merci de fournir un montant valide (nombre positif) via le paramètre "amount".`
      return res.status(400).json({ message })
    }

    if (!SUPPORTED.includes(fromCurrency) || !SUPPORTED.includes(toCurrency)) {
      const message = `Seules les devises XOF et EUR sont prises en charge. Utilisez "from" et "to" parmi : ${SUPPORTED.join(', ')}.`
      return res.status(400).json({ message })
    }

    try {
      const result = convert(parsedAmount, fromCurrency, toCurrency)
      const message = `${parsedAmount} ${fromCurrency} équivaut à ${result} ${toCurrency}. 💱`
      res.json({
        message,
        data: {
          amount: parsedAmount,
          from: fromCurrency,
          to: toCurrency,
          convertedAmount: result,
          rate: `1 EUR = ${XOF_PER_EUR} XOF`
        }
      })
    } catch (error) {
      const message = `Impossible de convertir ce montant. Réessayez avec des valeurs valides.`
      res.status(400).json({ message, data: error.message })
    }
  })
}
