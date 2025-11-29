import { useState } from 'react'

function AttackEVCalculator() {
  // To-hit inputs
  const [numDice, setNumDice] = useState(3)
  const [modifier, setModifier] = useState(0)
  const [targetNumber, setTargetNumber] = useState(7)

  // Wound inputs
  const [redDicePerHit, setRedDicePerHit] = useState(2)
  const [extraRedDice, setExtraRedDice] = useState(1)
  const [breakTokens, setBreakTokens] = useState(0)

  const [results, setResults] = useState(null)
  const [isStale, setIsStale] = useState(false)

  // Die face outcomes for red dice: [hits, breaks]
  const DIE_FACES = [
    [2, 0], // Face 1: 2 hits
    [1, 1], // Face 2: 1 hit, 1 break
    [1, 1], // Face 3: 1 hit, 1 break
    [1, 0], // Face 4: 1 hit
    [0, 1], // Face 5: 1 break
    [0, 0], // Face 6: miss
  ]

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

  // Calculate to-hit probabilities
  const calculateToHitProbabilities = () => {
    const effectiveTarget = targetNumber - modifier

    let singleDieHitProbability
    if (effectiveTarget <= 1) {
      singleDieHitProbability = 1
    } else if (effectiveTarget > 10) {
      singleDieHitProbability = 0
    } else {
      singleDieHitProbability = (10 - effectiveTarget + 1) / 10
    }

    const probabilities = []
    for (let hits = 0; hits <= numDice; hits++) {
      const probability = binomial(numDice, hits) *
                         Math.pow(singleDieHitProbability, hits) *
                         Math.pow(1 - singleDieHitProbability, numDice - hits)
      probabilities.push({
        hits,
        probability
      })
    }

    return probabilities
  }

  // Calculate wound probabilities for a given number of red dice
  const calculateWoundProbabilities = (numRedDice) => {
    if (numRedDice === 0) {
      return { 0: 1 } // 0 red dice = 0 wounds with probability 1
    }

    const hitCounts = {}

    // Enumerate all dice combinations
    const enumerateCombinations = (diceLeft, baseHits, baseBreaks, probability) => {
      if (diceLeft === 0) {
        const convertedBreaks = Math.min(baseBreaks, breakTokens)
        const totalHits = baseHits + convertedBreaks
        hitCounts[totalHits] = (hitCounts[totalHits] || 0) + probability
        return
      }

      for (const [hits, breaks] of DIE_FACES) {
        enumerateCombinations(
          diceLeft - 1,
          baseHits + hits,
          baseBreaks + breaks,
          probability / 6
        )
      }
    }

    enumerateCombinations(numRedDice, 0, 0, 1)
    return hitCounts
  }

  const calculateProbabilities = () => {
    // Step 1: Get to-hit probabilities
    const toHitProbs = calculateToHitProbabilities()

    // Step 2: For each number of hits, calculate wound distribution
    const totalWoundDistribution = {}

    for (const { hits: toHitCount, probability: toHitProb } of toHitProbs) {
      if (toHitCount === 0) {
        // 0 hits means 0 wounds
        totalWoundDistribution[0] = (totalWoundDistribution[0] || 0) + toHitProb
      } else {
        // Calculate red dice: hits * redDicePerHit + extraRedDice
        const numRedDice = toHitCount * redDicePerHit + extraRedDice

        // Get wound probabilities for this many red dice
        const woundProbs = calculateWoundProbabilities(numRedDice)

        // Add to total distribution
        for (const [wounds, woundProb] of Object.entries(woundProbs)) {
          const combinedProb = toHitProb * woundProb
          totalWoundDistribution[wounds] = (totalWoundDistribution[wounds] || 0) + combinedProb
        }
      }
    }

    // Step 3: Calculate expected value
    const expectedValue = Object.entries(totalWoundDistribution)
      .reduce((sum, [wounds, prob]) => sum + parseInt(wounds) * prob, 0)

    // Step 4: Create cumulative distribution
    const sortedWounds = Object.entries(totalWoundDistribution)
      .map(([wounds, prob]) => ({
        wounds: parseInt(wounds),
        probability: prob
      }))
      .sort((a, b) => a.wounds - b.wounds)

    const cumulativeResults = []
    for (let i = 0; i < sortedWounds.length; i++) {
      const atLeastWounds = sortedWounds[i].wounds
      const cumulativeProb = sortedWounds
        .slice(i)
        .reduce((sum, item) => sum + item.probability, 0)

      cumulativeResults.push({
        wounds: atLeastWounds,
        probability: (cumulativeProb * 100).toFixed(2)
      })
    }

    setResults({
      expectedValue: expectedValue.toFixed(2),
      cumulative: cumulativeResults
    })
    setIsStale(false)
  }

  const handleInputChange = (setter) => (e) => {
    setter(parseInt(e.target.value) || 0)
    setIsStale(true)
  }

  return (
    <div className="max-w-5xl mx-auto bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-semibold mb-6">Attack Expected Value Calculator</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-6">
          {/* To-Hit Section */}
          <div className="p-4 bg-gray-700 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">To-Hit Roll</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Number of Dice (d10)
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={numDice}
                  onChange={handleInputChange(setNumDice)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  onChange={handleInputChange(setModifier)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Target Number
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={targetNumber}
                  onChange={handleInputChange(setTargetNumber)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Wound Section */}
          <div className="p-4 bg-gray-700 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Wound Roll</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Red Dice per Hit
                </label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={redDicePerHit}
                  onChange={handleInputChange(setRedDicePerHit)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Extra Red Dice
                </label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  value={extraRedDice}
                  onChange={handleInputChange(setExtraRedDice)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Break Tokens
                </label>
                <input
                  type="number"
                  min="0"
                  max="4"
                  value={breakTokens}
                  onChange={handleInputChange(setBreakTokens)}
                  className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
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
          <h3 className="text-lg font-semibold mb-3">Attack Results</h3>
          {isStale && results && (
            <div className="mb-3 p-3 bg-yellow-900/50 border border-yellow-600 rounded-lg">
              <p className="text-yellow-200 text-sm">
                Warning: Results may be outdated. Click "Calculate" to update.
              </p>
            </div>
          )}
          {results ? (
            <div className="space-y-4">
              {/* Expected Value */}
              <div className="p-4 bg-gray-600 rounded-lg">
                <div className="text-sm text-gray-300 mb-1">Expected Wounds</div>
                <div className="text-3xl font-bold text-blue-400">
                  {results.expectedValue}
                </div>
              </div>

              {/* Cumulative Probabilities */}
              <div>
                <h4 className="text-sm font-semibold mb-2 text-gray-300">
                  Cumulative Probabilities
                </h4>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {results.cumulative.map(({ wounds, probability }) => {
                    const prob = parseFloat(probability)
                    return (
                      <div key={wounds} className="flex justify-between items-center">
                        <span className="text-sm">
                          At least {wounds} wound{wounds !== 1 ? 's' : ''}:
                        </span>
                        <span className={`font-bold text-sm ${
                          prob < 20 ? 'text-red-400' :
                          prob < 50 ? 'text-yellow-400' :
                          prob < 75 ? 'text-green-400' :
                          'text-emerald-400'
                        }`}>
                          {probability}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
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

export default AttackEVCalculator
