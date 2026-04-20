import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Plus,
  Trash2,
  RotateCcw,
  Table
} from 'lucide-react'
import { cn } from '../lib/utils'
import { HelpModal, logicGateHelp } from './HelpModal'

interface Gate {
  id: string
  type: 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'INPUT' | 'OUTPUT'
  x: number
  y: number
  label: string
  value: boolean
}

interface Connection {
  from: string
  to: string
}

const gateTypes = [
  { type: 'INPUT' as const, label: 'Input', color: 'bg-neon-blue/20 border-neon-blue' },
  { type: 'OUTPUT' as const, label: 'Output', color: 'bg-neon-green/20 border-neon-green' },
  { type: 'AND' as const, label: 'AND', color: 'bg-neon-purple/20 border-neon-purple' },
  { type: 'OR' as const, label: 'OR', color: 'bg-neon-pink/20 border-neon-pink' },
  { type: 'NOT' as const, label: 'NOT', color: 'bg-orange-500/20 border-orange-500' },
  { type: 'NAND' as const, label: 'NAND', color: 'bg-cyan-500/20 border-cyan-500' },
  { type: 'NOR' as const, label: 'NOR', color: 'bg-red-500/20 border-red-500' },
  { type: 'XOR' as const, label: 'XOR', color: 'bg-yellow-500/20 border-yellow-500' },
]

const getGateColor = (type: Gate['type']) => {
  const gt = gateTypes.find(g => g.type === type)
  return gt?.color || 'bg-gray-500/20 border-gray-500'
}

export default function LogicGateBuilder() {
  const [gates, setGates] = useState<Gate[]>([
    { id: '1', type: 'INPUT', x: 100, y: 100, label: 'A', value: false },
    { id: '2', type: 'INPUT', x: 100, y: 200, label: 'B', value: false },
    { id: '3', type: 'AND', x: 300, y: 150, label: 'AND', value: false },
    { id: '4', type: 'OUTPUT', x: 500, y: 150, label: 'Q', value: false },
  ])
  const [connections, setConnections] = useState<Connection[]>([
    { from: '1', to: '3' },
    { from: '2', to: '3' },
    { from: '3', to: '4' },
  ])
  const [dragging, setDragging] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [connecting, setConnecting] = useState<string | null>(null)
  const [dragStartPosition, setDragStartPosition] = useState<{ x: number; y: number } | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  // Evaluate gates and return their computed values
  const evaluateGates = useCallback((): Gate[] => {
    const gateMap = new Map<string, Gate>(gates.map(g => [g.id, { ...g }]))

    // Topological sort for evaluation
    const evaluated = new Set<string>()
    let changed = true

    while (changed) {
      changed = false
      for (const [id, gate] of gateMap) {
        if (evaluated.has(id)) continue

        const inputs = connections
          .filter(c => c.to === id)
          .map(c => gateMap.get(c.from))
          .filter((g): g is Gate => g !== undefined)

        // Skip if inputs not yet evaluated (except for INPUT gates)
        if (gate.type !== 'INPUT') {
          const unevaluatedInput = inputs.find(i => !evaluated.has(i.id))
          if (unevaluatedInput) continue
        }

        let result = false

        switch (gate.type) {
          case 'INPUT':
            result = gate.value
            break
          case 'OUTPUT':
            result = inputs.length > 0 ? inputs[0].value : false
            break
          case 'AND':
            result = inputs.length >= 2 && inputs.every(i => i.value)
            break
          case 'OR':
            result = inputs.some(i => i.value)
            break
          case 'NOT':
            result = inputs.length > 0 ? !inputs[0].value : true
            break
          case 'NAND':
            result = !(inputs.length >= 2 && inputs.every(i => i.value))
            break
          case 'NOR':
            result = !inputs.some(i => i.value)
            break
          case 'XOR':
            result = inputs.filter(i => i.value).length === 1
            break
        }

        if (gate.value !== result) {
          gate.value = result
          changed = true
        }

        evaluated.add(id)
      }
    }

    return Array.from(gateMap.values())
  }, [gates, connections])

  const [evaluatedGates, setEvaluatedGates] = useState<Gate[]>(gates)

  useEffect(() => {
    setEvaluatedGates(evaluateGates())
  }, [evaluateGates])

  // Mouse move handler for dragging
  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!dragging || !canvasRef.current) return

      const rect = canvasRef.current.getBoundingClientRect()
      const x = e.clientX - rect.left - dragOffset.x - 50
      const y = e.clientY - rect.top - dragOffset.y - 25

      setGates(prev => prev.map(g =>
        g.id === dragging
          ? {
              ...g,
              x: Math.max(50, Math.min(rect.width - 100, x)),
              y: Math.max(25, Math.min(rect.height - 50, y))
            }
          : g
      ))
    }

    const handleMouseUp = () => {
      setDragging(null)
      setDragStartPosition(null)
    }

    if (dragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [dragging, dragOffset])

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    const gate = gates.find(g => g.id === id)
    if (!gate) return

    const target = e.target as HTMLElement
    const rect = target.getBoundingClientRect()
    setDragOffset({
      x: e.clientX - rect.left - rect.width / 2,
      y: e.clientY - rect.top - rect.height / 2,
    })
    setDragging(id)
    setDragStartPosition({ x: e.clientX, y: e.clientY })
  }

  const handleClick = (e: React.MouseEvent, id: string) => {
    // Only register as click if mouse didn't move significantly (wasn't a drag)
    if (dragStartPosition) {
      const dx = e.clientX - dragStartPosition.x
      const dy = e.clientY - dragStartPosition.y
      const distance = Math.sqrt(dx * dx + dy * dy)
      if (distance > 5) return // Was a drag, not a click
    }

    const gate = gates.find(g => g.id === id)
    if (!gate) return

    if (gate.type === 'INPUT') {
      // Toggle input
      e.stopPropagation()
      setGates(prev => prev.map(g =>
        g.id === id ? { ...g, value: !g.value } : g
      ))
    } else if (gate.type !== 'OUTPUT') {
      // Connection mode
      if (connecting === null) {
        setConnecting(id)
      } else if (connecting === id) {
        setConnecting(null)
      } else {
        // Create connection
        setConnections(prev => {
          // Remove existing connection from this source to any target
          const filtered = prev.filter(c => !(c.from === connecting && c.to === id))
          return [...filtered, { from: connecting!, to: id }]
        })
        setConnecting(null)
      }
    }
  }

  const addGate = useCallback((type: Gate['type']) => {
    const newGate: Gate = {
      id: Date.now().toString(),
      type,
      x: 250 + Math.random() * 100,
      y: 100 + Math.random() * 150,
      label: type,
      value: false,
    }
    setGates(prev => [...prev, newGate])
  }, [])

  const deleteGate = useCallback((id: string) => {
    setGates(prev => prev.filter(g => g.id !== id))
    setConnections(prev => prev.filter(c => c.from !== id && c.to !== id))
  }, [])

  const reset = useCallback(() => {
    setGates([
      { id: '1', type: 'INPUT', x: 100, y: 100, label: 'A', value: false },
      { id: '2', type: 'INPUT', x: 100, y: 200, label: 'B', value: false },
      { id: '3', type: 'AND', x: 300, y: 150, label: 'AND', value: false },
      { id: '4', type: 'OUTPUT', x: 500, y: 150, label: 'Q', value: false },
    ])
    setConnections([
      { from: '1', to: '3' },
      { from: '2', to: '3' },
      { from: '3', to: '4' },
    ])
  }, [])

  const generateTruthTable = useCallback(() => {
    const inputGates = gates.filter(g => g.type === 'INPUT')
    const outputGates = gates.filter(g => g.type === 'OUTPUT')

    if (inputGates.length === 0 || outputGates.length === 0) return null

    const rows: boolean[][] = []
    const rowCount = Math.pow(2, inputGates.length)

    for (let i = 0; i < rowCount; i++) {
      const inputs: boolean[] = []
      for (let j = inputGates.length - 1; j >= 0; j--) {
        inputs.push(Boolean((i >> j) & 1))
      }

      // Evaluate with these inputs
      const gateMap = new Map<string, Gate>(gates.map(g => [g.id, { ...g }]))

      // Set input values
      inputGates.forEach((gate, idx) => {
        gateMap.set(gate.id, { ...gate, value: inputs[idx] })
      })

      const evaluated = new Set<string>()
      let changed = true

      while (changed) {
        changed = false
        for (const [id, gate] of gateMap) {
          if (evaluated.has(id)) continue

          const inputGates = connections
            .filter(c => c.to === id)
            .map(c => gateMap.get(c.from))
            .filter((g): g is Gate => g !== undefined)

          const unevaluatedInput = inputGates.find(i => !evaluated.has(i.id))
          if (unevaluatedInput && gate.type !== 'INPUT') continue

          let result = false
          switch (gate.type) {
            case 'INPUT':
              result = gate.value
              break
            case 'OUTPUT':
              result = inputGates[0]?.value || false
              break
            case 'AND':
              result = inputGates.every(i => i.value)
              break
            case 'OR':
              result = inputGates.some(i => i.value)
              break
            case 'NOT':
              result = !inputGates[0]?.value
              break
            case 'NAND':
              result = !inputGates.every(i => i.value)
              break
            case 'NOR':
              result = !inputGates.some(i => i.value)
              break
            case 'XOR':
              result = inputGates.filter(i => i.value).length === 1
              break
          }

          gateMap.get(id)!.value = result
          evaluated.add(id)
          changed = true
        }
      }

      const outputs = outputGates.map(g => gateMap.get(g.id)?.value || false)
      rows.push([...inputs, ...outputs])
    }

    return {
      inputs: inputGates.map(g => g.label),
      outputs: outputGates.map(g => g.label),
      rows
    }
  }, [gates, connections])

  const truthTable = generateTruthTable()

  return (
    <section id="logic-gate-builder" className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 relative"
        >
          <div className="absolute right-4 top-0">
            <HelpModal {...logicGateHelp} />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-neon-green to-neon-blue bg-clip-text text-transparent">
              Logic Gate Builder
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Build and test logic circuits. Drag to add gates, click to connect, toggle inputs to see outputs change in real-time.
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-4 mb-6"
        >
          <div className="flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {gateTypes.map(({ type, label }) => (
                <button
                  key={type}
                  onClick={() => addGate(type)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg glass hover:bg-white/10 transition-all text-sm"
                >
                  <Plus size={16} />
                  {label}
                </button>
              ))}
            </div>
            <button
              onClick={reset}
              className="flex items-center gap-2 px-4 py-2 rounded-lg glass hover:bg-white/10 transition-all"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>

          {connecting && (
            <div className="mt-3 text-center text-neon-green text-sm">
              Select target gate to connect, or click elsewhere to cancel
            </div>
          )}
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Canvas */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <div
              ref={canvasRef}
              className="glass-dark rounded-2xl h-[500px] relative overflow-hidden select-none"
            >
              {/* Connection lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {connections.map((conn, i) => {
                  const fromGate = evaluatedGates.find(g => g.id === conn.from)
                  const toGate = evaluatedGates.find(g => g.id === conn.to)
                  if (!fromGate || !toGate) return null

                  const x1 = fromGate.x + 100
                  const y1 = fromGate.y + 25
                  const x2 = toGate.x
                  const y2 = toGate.y + 25

                  return (
                    <g key={i}>
                      <path
                        d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`}
                        className={fromGate.value ? 'stroke-neon-green' : 'stroke-gray-600'}
                        strokeWidth="2"
                        fill="none"
                        style={{ transition: 'stroke 0.3s' }}
                      />
                      <circle cx={x2} cy={y2} r="4" className={fromGate.value ? 'fill-neon-green' : 'fill-gray-600'} />
                    </g>
                  )
                })}
                {connecting && (
                  <>
                    {gates.filter(g => g.id !== connecting && g.type !== 'INPUT').map(target => {
                      const fromGate = gates.find(g => g.id === connecting)
                      if (!fromGate) return null

                      const x1 = fromGate.x + 100
                      const y1 = fromGate.y + 25
                      const x2 = target.x
                      const y2 = target.y + 25

                      return (
                        <path
                          key={target.id}
                          d={`M ${x1} ${y1} C ${(x1 + x2) / 2} ${y1}, ${(x1 + x2) / 2} ${y2}, ${x2} ${y2}`}
                          className="stroke-neon-blue/50"
                          strokeWidth="2"
                          fill="none"
                          strokeDasharray="5,5"
                        />
                      )
                    })}
                  </>
                )}
              </svg>

              {/* Gates */}
              {evaluatedGates.map(gate => (
                <motion.div
                  key={gate.id}
                  className={`absolute w-[100px] h-[50px] rounded-lg border-2 flex items-center justify-center cursor-pointer transition-all ${getGateColor(gate.type)} ${connecting === gate.id ? 'ring-2 ring-neon-blue' : ''} ${gate.value ? 'shadow-lg shadow-neon-green/30' : ''}`}
                  style={{ left: gate.x, top: gate.y }}
                  onMouseDown={(e) => handleMouseDown(e, gate.id)}
                  onMouseUp={(e) => handleClick(e, gate.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="font-semibold text-white text-sm">{gate.label}</span>
                  {gate.type === 'INPUT' && (
                    <div className={`absolute -right-2 -top-2 w-5 h-5 rounded-full border-2 ${gate.value ? 'bg-neon-green border-neon-green shadow-lg shadow-neon-green/50' : 'bg-gray-700 border-gray-600'}`} />
                  )}
                  {gate.type !== 'INPUT' && gate.type !== 'OUTPUT' && (
                    <div className={`absolute -right-2 -top-2 w-4 h-4 rounded-full ${gate.value ? 'bg-neon-green shadow-lg shadow-neon-green/50' : 'bg-gray-600'}`} />
                  )}
                  <button
                    onMouseDown={(e) => {
                      e.stopPropagation()
                      deleteGate(gate.id)
                    }}
                    className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-red-500/80 hover:bg-red-500 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity z-10"
                  >
                    <Trash2 size={12} className="text-white" />
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Instructions */}
            <div className="mt-4 glass rounded-xl p-4 text-sm">
              <p className="text-gray-400"><strong className="text-gray-300">Tips:</strong> Click inputs to toggle (0/1). Click two gates to connect. Drag gates to move. Hover over gates and click X to delete.</p>
            </div>
          </motion.div>

          {/* Truth Table */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="flex items-center gap-2 text-xl font-bold mb-4 text-gray-300">
              <Table size={20} className="text-neon-green" />
              Truth Table
            </h3>

            {truthTable ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/10">
                      {truthTable.inputs.map(label => (
                        <th key={label} className="py-2 px-3 text-neon-blue font-semibold">{label}</th>
                      ))}
                      {truthTable.outputs.map(label => (
                        <th key={label} className="py-2 px-3 text-neon-green font-semibold">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {truthTable.rows.map((row, i) => (
                      <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                        {row.map((val, j) => (
                          <td key={j} className="py-2 px-3 text-center">
                            <span className={cn(
                              'inline-flex items-center justify-center w-8 h-8 rounded-full',
                              val ? 'bg-neon-green/20 text-neon-green' : 'bg-gray-700/50 text-gray-400'
                            )}>
                              {val ? '1' : '0'}
                            </span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-center py-8">Add at least one input and one output gate to generate a truth table.</p>
            )}

            {/* Gate Reference */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <h4 className="font-semibold text-gray-300 mb-3">Gate Reference</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-neon-purple"></span>
                  <span className="text-gray-400">AND: All inputs true</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-neon-pink"></span>
                  <span className="text-gray-400">OR: Any input true</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-orange-500"></span>
                  <span className="text-gray-400">NOT: Inverts input</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-cyan-500"></span>
                  <span className="text-gray-400">NAND: NOT AND</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500"></span>
                  <span className="text-gray-400">NOR: NOT OR</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                  <span className="text-gray-400">XOR: One input true</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
