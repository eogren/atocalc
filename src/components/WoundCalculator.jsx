import { useState } from 'react'

function WoundCalculator() {
  const [numDice, setNumDice] = useState(2)
  const [breakTokens, setBreakTokens] = useState(1)
  const [results, setResults] = useState(null)
  const [isStale, setIsStale] = useState(false)

  // Die face outcomes: [hits, breaks]
  const DIE_FACES = [
    [2, 0], // Face 1: 2 hits
    [1, 1], // Face 2: 1 hit, 1 break
    [1, 1], // Face 3: 1 hit, 1 break
    [1, 0], // Face 4: 1 hit
    [0, 1], // Face 5: 1 break
    [0, 0], // Face 6: miss
  ]

  const calculateProbabilities = () => {
    // Build probability distribution by enumerating all possible outcomes
    const hitCounts = {} // Maps total hits -> probability

    // Recursive function to enumerate all dice combinations
    const enumerateCombinations = (diceLeft, baseHits, baseBreaks, probability) => {
      if (diceLeft === 0) {
        // Apply break tokens: convert breaks to hits
        const convertedBreaks = Math.min(baseBreaks, breakTokens)
        const totalHits = baseHits + convertedBreaks

        // Add this outcome's probability to the distribution
        hitCounts[totalHits] = (hitCounts[totalHits] || 0) + probability
        return
      }

      // Try each face of the next die
      for (const [hits, breaks] of DIE_FACES) {
        enumerateCombinations(
          diceLeft - 1,
          baseHits + hits,
          baseBreaks + breaks,
          probability / 6 // Each face has 1/6 probability
        )
      }
    }

    enumerateCombinations(numDice, 0, 0, 1)

    // Convert to array and sort by number of hits
    const distribution = Object.entries(hitCounts)
      .map(([hits, prob]) => ({
        hits: parseInt(hits),
        probability: prob
      }))
      .sort((a, b) => a.hits - b.hits)

    // Calculate cumulative probabilities (at least X hits)
    const cumulativeResults = []
    for (let i = 0; i < distribution.length; i++) {
      const atLeastHits = distribution[i].hits
      const cumulativeProb = distribution
        .slice(i)
        .reduce((sum, item) => sum + item.probability, 0)

      cumulativeResults.push({
        hits: atLeastHits,
        probability: (cumulativeProb * 100).toFixed(2)
      })
    }

    setResults(cumulativeResults)
    setIsStale(false)
  }

  return (
    <div className="max-w-5xl mx-auto bg-gray-800 rounded-lg shadow-xl p-6">
      <h2 className="text-2xl font-semibold mb-6">Wound Calculator</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Number of Red Dice (d6)
            </label>
            <input
              type="number"
              min="1"
              max="5"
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
              Break Tokens Available
            </label>
            <input
              type="number"
              min="0"
              max="4"
              value={breakTokens}
              onChange={(e) => {
                setBreakTokens(parseInt(e.target.value) || 0)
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

          {/* Die Face Reference */}
          <div className="p-4 bg-gray-700 rounded-lg">
            <h4 className="text-sm font-semibold mb-2">Red Die Faces (d6):</h4>
            <ul className="text-sm space-y-1 text-gray-300">
              <li>Face 1: 2 hits</li>
              <li>Face 2-3: 1 hit, 1 break</li>
              <li>Face 4: 1 hit</li>
              <li>Face 5: 1 break</li>
              <li>Face 6: miss</li>
            </ul>
          </div>
        </div>

        {/* Results Section */}
        <div className="p-4 bg-gray-700 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Cumulative Hit Probabilities</h3>
          {isStale && results && (
            <div className="mb-3 p-3 bg-yellow-900/50 border border-yellow-600 rounded-lg">
              <p className="text-yellow-200 text-sm">
                Warning: Results may be outdated. Click "Calculate" to update.
              </p>
            </div>
          )}
          {results ? (
            <div className="space-y-2">
              {results.map(({ hits, probability }) => {
                const prob = parseFloat(probability)
                return (
                  <div key={hits} className="flex justify-between items-center">
                    <span>At least {hits} hit{hits !== 1 ? 's' : ''}:</span>
                    <span className={`font-bold ${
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

export default WoundCalculator
