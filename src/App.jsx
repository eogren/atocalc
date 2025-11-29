import { useState } from 'react'
import Calculator from './components/Calculator'
import WoundCalculator from './components/WoundCalculator'
import AttackEVCalculator from './components/AttackEVCalculator'

function App() {
  const [activeTab, setActiveTab] = useState('attack-ev')

  const tabs = [
    { id: 'attack-ev', label: 'Attack EV', component: AttackEVCalculator },
    { id: 'to-hit', label: 'To-Hit', component: Calculator },
    { id: 'wounds', label: 'Wounds', component: WoundCalculator },
  ]

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-center mb-8">
          Aeon: Trespass Odyssey Calculator
        </h1>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-gray-800 rounded-lg p-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2 rounded-md font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Calculator */}
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  )
}

export default App
