import { useState } from 'react'

function Calculator() {
  const [numDice, setNumDice] = useState(3)
  const [modifier, setModifier] = useState(0)
  const [targetNumber, setTargetNumber] = useState(7)
  const [results, setResults] = useState(null)
  const [isStale, setIsStale] = useState(false)

  // Calculate binomial coefficient (n choose k)
  const binomial = (n, k) => {
    if (k < 0 || k > n) return 0
    if (k === 0 || k === n) return 1

    let result = 1
    for (let i = 1; i <= k; i++) {
      result *= (n - i + 1) / i
    }
    return result
  }

  const calculateProbabilities = () => {
    // Calculate probability of a single die hitting
    // Die rolls 1-10, add modifier, check if >= targetNumber
    const effectiveTarget = targetNumber - modifier

    let singleDieHitProbability
    if (effectiveTarget <= 1) {
      // Always hit (even rolling a 1 will succeed)
      singleDieHitProbability = 1
    } else if (effectiveTarget > 10) {
      // Never hit (even rolling a 10 won't succeed)
      singleDieHitProbability = 0
    } else {
      // Probability = (number of successful outcomes) / 10
      // Successful outcomes: 10, 9, 8, ... effectiveTarget
      singleDieHitProbability = (10 - effectiveTarget + 1) / 10
    }

    // Calculate probability for each number of hits (0 to numDice)
    const probabilities = []
    for (let hits = 0; hits <= numDice; hits++) {
      const probability = binomial(numDice, hits) *
                         Math.pow(singleDieHitProbability, hits) *
                         Math.pow(1 - singleDieHitProbability, numDice - hits)
      probabilities.push({
        hits,
        probability: (probability * 100).toFixed(2)
      })
    }

    setResults(probabilities)
    setIsStale(false)
  }

  return (
    <div className="max-w-5xl mx-auto bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-semibold mb-6">To-Hit Calculator</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Number of Dice (d10)
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={numDice}
              onChange={(e) => {
                setNumDice(parseInt(e.target.value) || 1)
                setIsStale(true)
              }}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Modifier
            </label>
            <input
              type="number"
              min="-10"
              max="10"
              value={modifier}
              onChange={(e) => {
                setModifier(parseInt(e.target.value) || 0)
                setIsStale(true)
              }}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Target Number (to hit)
            </label>
            <input
              type="number"
              min="1"
              max="15"
              value={targetNumber}
              onChange={(e) => {
                setTargetNumber(parseInt(e.target.value) || 7)
                setIsStale(true)
              }}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={calculateProbabilities}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Calculate
          </button>
        </div>

        {/* Results Section */}
        <div className="p-4 bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Hit Probabilities</h3>
          {isStale && results && (
            <div className="mb-3 p-3 bg-yellow-900/50 border border-yellow-600 rounded-lg">
              <p className="text-yellow-200 text-sm">
                Warning: Results may be outdated. Click "Calculate" to update.
              </p>
            </div>
          )}
          {results ? (
            <div className="space-y-2">
              {results.map(({ hits, probability }) => (
                <div key={hits} className="flex justify-between items-center">
                  <span>
                    {hits === 0 ? 'Miss (0 hits)' : `${hits} hit${hits > 1 ? 's' : ''}`}:
                  </span>
                  <span className={`font-bold ${
                    hits === 0 ? 'text-red-400' :
                    hits === 1 ? 'text-yellow-400' :
                    'text-green-400'
                  }`}>
                    {probability}%
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-8">
              Click "Calculate" to see results
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Calculator
