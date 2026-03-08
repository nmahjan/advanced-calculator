import { useState, useEffect } from 'react'
import './index.css'

const API_URL = 'http://localhost:5001'

export default function App() {
  const [activeTab, setActiveTab] = useState('simple')
  const [history, setHistory] = useState([])

  // Simple math state
  const [simpleExpr, setSimpleExpr] = useState('')
  const [simpleResult, setSimpleResult] = useState(null)

  // Derivative state
  const [derivExpr, setDerivExpr] = useState('')
  const [derivVar, setDerivVar] = useState('x')
  const [derivResult, setDerivResult] = useState(null)

  // Integral state
  const [intExpr, setIntExpr] = useState('')
  const [intVar, setIntVar] = useState('x')
  const [intResult, setIntResult] = useState(null)

  // Scientific state
  const [sciExpr, setSciExpr] = useState('')
  const [sciValue, setSciValue] = useState('')
  const [sciResult, setSciResult] = useState(null)

  // RREF state
  const [matrix, setMatrix] = useState([[1, 0, 0], [0, 1, 0], [0, 0, 1]])
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [rrefResult, setRrefResult] = useState(null)

  // Shared state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch history
  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/api/history`)
      const data = await response.json()
      if (data.success) setHistory(data.calculations)
    } catch (err) {
      console.error('Error fetching history:', err)
    }
  }

  useEffect(() => {
    fetchHistory()
    const interval = setInterval(fetchHistory, 3000)
    return () => clearInterval(interval)
  }, [])

  // API calls
  const handleSimple = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSimpleResult(null)
    try {
      const res = await fetch(`${API_URL}/api/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression: simpleExpr })
      })
      const data = await res.json()
      if (data.success) { setSimpleResult(data.result); fetchHistory() }
      else setError(data.error)
    } catch (err) { setError('Network error: ' + err.message) }
    finally { setLoading(false) }
  }

  const handleDerivative = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setDerivResult(null)
    try {
      const res = await fetch(`${API_URL}/api/derivative`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression: derivExpr, variable: derivVar })
      })
      const data = await res.json()
      if (data.success) { setDerivResult(data.result); fetchHistory() }
      else setError(data.error)
    } catch (err) { setError('Network error: ' + err.message) }
    finally { setLoading(false) }
  }

  const handleIntegral = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setIntResult(null)
    try {
      const res = await fetch(`${API_URL}/api/integral`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression: intExpr, variable: intVar })
      })
      const data = await res.json()
      if (data.success) { setIntResult(data.result); fetchHistory() }
      else setError(data.error)
    } catch (err) { setError('Network error: ' + err.message) }
    finally { setLoading(false) }
  }

  const handleScientific = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setSciResult(null)
    try {
      const res = await fetch(`${API_URL}/api/scientific`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression: sciExpr, value: parseFloat(sciValue) })
      })
      const data = await res.json()
      if (data.success) { setSciResult(data.result); fetchHistory() }
      else setError(data.error)
    } catch (err) { setError('Network error: ' + err.message) }
    finally { setLoading(false) }
  }

  const handleRREF = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null); setRrefResult(null)
    try {
      const res = await fetch(`${API_URL}/api/rref`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ matrix })
      })
      const data = await res.json()
      if (data.success) { setRrefResult(data.result); fetchHistory() }
      else setError(data.error)
    } catch (err) { setError('Network error: ' + err.message) }
    finally { setLoading(false) }
  }

  const handleDimensionChange = (r, c) => {
    setRows(r); setCols(c)
    setMatrix(Array(r).fill().map(() => Array(c).fill(0)))
  }

  const handleCellChange = (r, c, v) => {
    const m = matrix.map(row => [...row])
    m[r][c] = v === '' ? 0 : parseFloat(v)
    setMatrix(m)
  }

  const tabs = [
    { id: 'simple', label: '= Simple' },
    { id: 'derivative', label: '∂ Derivative' },
    { id: 'integral', label: '∫ Integral' },
    { id: 'scientific', label: 'ƒ Scientific' },
    { id: 'rref', label: '[M] RREF' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Advanced Calculator</h1>
          <p className="text-gray-600">Symbolic math with SymPy • History tracking</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calculator Section */}
          <div className="lg:col-span-2 space-y-4">
            {/* Tabs */}
            <div className="bg-white rounded-lg shadow-lg p-1 flex flex-wrap gap-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setError(null) }}
                  className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Calculator Forms */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              {/* Simple Math Tab */}
              {activeTab === 'simple' && (
                <form onSubmit={handleSimple} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Simple Calculator</h2>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Expression</label>
                    <input type="text" value={simpleExpr} onChange={(e) => setSimpleExpr(e.target.value)}
                      placeholder="e.g., 2 + 2, 5 * 3, (10 - 2) / 4, 2**8"
                      className="w-full px-4 py-3 text-xl border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <button type="submit" disabled={loading || !simpleExpr}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition">
                    {loading ? 'Calculating...' : '= Calculate'}
                  </button>
                  {simpleResult !== null && (
                    <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      <p className="font-bold mb-1">Result:</p>
                      <p className="font-mono text-2xl bg-white p-3 rounded text-center">{simpleResult}</p>
                    </div>
                  )}
                </form>
              )}

              {/* Derivative Tab */}
              {activeTab === 'derivative' && (
                <form onSubmit={handleDerivative} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Calculate Derivative</h2>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Expression</label>
                    <input type="text" value={derivExpr} onChange={(e) => setDerivExpr(e.target.value)}
                      placeholder="e.g., x**2, sin(x), x**3 + 2*x"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Variable</label>
                    <input type="text" value={derivVar} onChange={(e) => setDerivVar(e.target.value)}
                      placeholder="x"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <button type="submit" disabled={loading || !derivExpr}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition">
                    {loading ? 'Calculating...' : 'Calculate Derivative'}
                  </button>
                  {derivResult && (
                    <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      <p className="font-bold mb-1">Result:</p>
                      <p className="font-mono text-lg bg-white p-3 rounded">{derivResult}</p>
                    </div>
                  )}
                </form>
              )}

              {/* Integral Tab */}
              {activeTab === 'integral' && (
                <form onSubmit={handleIntegral} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Calculate Integral</h2>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Expression</label>
                    <input type="text" value={intExpr} onChange={(e) => setIntExpr(e.target.value)}
                      placeholder="e.g., 2*x, cos(x), x**2"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Variable</label>
                    <input type="text" value={intVar} onChange={(e) => setIntVar(e.target.value)}
                      placeholder="x"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <button type="submit" disabled={loading || !intExpr}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition">
                    {loading ? 'Calculating...' : 'Calculate Integral'}
                  </button>
                  {intResult && (
                    <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      <p className="font-bold mb-1">Result:</p>
                      <p className="font-mono text-lg bg-white p-3 rounded">{intResult}</p>
                    </div>
                  )}
                </form>
              )}

              {/* Scientific Tab */}
              {activeTab === 'scientific' && (
                <form onSubmit={handleScientific} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Evaluate Scientific Function</h2>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Expression</label>
                    <input type="text" value={sciExpr} onChange={(e) => setSciExpr(e.target.value)}
                      placeholder="e.g., sin(x), cos(x), sqrt(x), log(x)"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Value (for x)</label>
                    <input type="number" step="any" value={sciValue} onChange={(e) => setSciValue(e.target.value)}
                      placeholder="e.g., 0, 1, 3.14159"
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <button type="submit" disabled={loading || !sciExpr || !sciValue}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition">
                    {loading ? 'Calculating...' : 'Evaluate'}
                  </button>
                  {sciResult && (
                    <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      <p className="font-bold mb-1">Result:</p>
                      <p className="font-mono text-lg bg-white p-3 rounded">{sciResult}</p>
                    </div>
                  )}
                </form>
              )}

              {/* RREF Tab */}
              {activeTab === 'rref' && (
                <form onSubmit={handleRREF} className="space-y-4">
                  <h2 className="text-xl font-bold text-gray-800 mb-4">Matrix RREF (Row Echelon Form)</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Rows</label>
                      <input type="number" min="1" max="10" value={rows}
                        onChange={(e) => handleDimensionChange(parseInt(e.target.value) || 1, cols)}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Columns</label>
                      <input type="number" min="1" max="10" value={cols}
                        onChange={(e) => handleDimensionChange(rows, parseInt(e.target.value) || 1)}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg overflow-x-auto">
                    <table className="mx-auto border-collapse">
                      <tbody>
                        {matrix.map((row, r) => (
                          <tr key={r}>
                            {row.map((cell, c) => (
                              <td key={`${r}-${c}`} className="p-1">
                                <input type="number" step="any" value={cell}
                                  onChange={(e) => handleCellChange(r, c, e.target.value)}
                                  className="w-16 px-2 py-2 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition">
                    {loading ? 'Calculating...' : 'Convert to RREF'}
                  </button>
                  {rrefResult && (
                    <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3 rounded-lg">
                      <p className="font-bold mb-2">Result (RREF):</p>
                      <div className="bg-white p-3 rounded overflow-x-auto">
                        <table className="mx-auto border-collapse">
                          <tbody>
                            {rrefResult.map((row, r) => (
                              <tr key={r}>
                                {row.map((cell, c) => (
                                  <td key={`${r}-${c}`} className="px-4 py-2 text-center font-mono border border-gray-200">
                                    {typeof cell === 'number' ? (Number.isInteger(cell) ? cell : cell.toFixed(4)) : cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </form>
              )}

              {/* Error Display */}
              {error && (
                <div className="mt-4 bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  <p className="font-bold">Error: {error}</p>
                </div>
              )}
            </div>
          </div>

          {/* History Panel */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden h-fit max-h-[600px] flex flex-col">
            <div className="bg-indigo-600 text-white px-6 py-4">
              <h2 className="text-lg font-bold">History</h2>
              <p className="text-sm text-indigo-100">Last 100 calculations</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {history.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <p>No calculations yet</p>
                  <p className="text-sm">Try a calculation!</p>
                </div>
              ) : (
                history.map(calc => (
                  <div key={calc.id} className={`border rounded-lg p-3 text-sm ${
                    calc.operation === 'simple' ? 'bg-gray-50 border-gray-200' :
                    calc.operation === 'derivative' ? 'bg-blue-50 border-blue-200' :
                    calc.operation === 'integral' ? 'bg-purple-50 border-purple-200' :
                    calc.operation === 'scientific' ? 'bg-green-50 border-green-200' :
                    'bg-orange-50 border-orange-200'
                  }`}>
                    <div className="flex justify-between mb-1">
                      <span className="font-bold opacity-60">
                        {calc.operation === 'simple' ? '=' : calc.operation === 'derivative' ? '∂' : calc.operation === 'integral' ? '∫' : calc.operation === 'scientific' ? 'ƒ' : '[M]'}
                      </span>
                      <span className="text-xs opacity-60">{new Date(calc.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="font-mono text-xs truncate">in: {calc.expression}</p>
                    <p className="font-mono text-xs truncate font-semibold">out: {calc.result}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Backend: Flask + SymPy (port 5001) • Frontend: React + Vite + Tailwind (port 5173)</p>
        </div>
      </div>
    </div>
  )
}
