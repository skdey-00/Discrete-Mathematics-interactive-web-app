import { useEffect, useRef, useState } from 'react'
import cytoscape, { type Core } from 'cytoscape'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  StepForward,
  Settings,
  ChevronRight,
  Hash,
  Trees
} from 'lucide-react'
import { cn } from '../lib/utils'
import type { AlgorithmType, AlgorithmStep } from '../types'
import { HelpModal, algorithmStepperHelp } from './HelpModal'

const pseudocode = {
  bfs: [
    'BFS(graph, start):',
    '  queue = [start]',
    '  visited = {start}',
    '  while queue not empty:',
    '    node = queue.dequeue()',
    '    for each neighbor:',
    '      if not visited:',
    '        visited.add(neighbor)',
    '        queue.enqueue(neighbor)',
  ],
  dfs: [
    'DFS(graph, start):',
    '  stack = [start]',
    '  visited = {}',
    '  while stack not empty:',
    '    node = stack.pop()',
    '    if not visited[node]:',
    '      visited.add(node)',
    '      for each neighbor:',
    '        if not visited:',
    '          stack.push(neighbor)',
  ],
  dijkstra: [
    'Dijkstra(graph, start):',
    '  dist = {node: ∞}',
    '  dist[start] = 0',
    '  priority = [(0, start)]',
    '  while priority not empty:',
    '    (d, node) = pop()',
    '    if d > dist[node]: continue',
    '    for each (neighbor, weight):',
    '      newDist = d + weight',
    '      if newDist < dist[neighbor]:',
    '        dist[neighbor] = newDist',
    '        priority.push((newDist, neighbor))',
  ],
  kruskal: [
    "Kruskal's(graph):",
    '  edges = sort(all edges)',
    '  mst = []',
    '  for each edge (u, v):',
    '    if find(u) != find(v):',
    '      mst.add((u, v))',
    '      union(u, v)',
    '    if |mst| == |V| - 1:',
    '      return mst',
  ],
}

interface AlgorithmStepperProps {
  className?: string
}

export default function AlgorithmStepper({ className }: AlgorithmStepperProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmType>('bfs')
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [speed, setSpeed] = useState(1000)
  const [steps, setSteps] = useState<AlgorithmStep[]>([])
  const [startNode, setStartNode] = useState<string>('n1')
  const [highlightLine, setHighlightLine] = useState<number>(0)

  // Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current) return

    const cy = cytoscape({
      container: containerRef.current,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#1a1a25',
            'border-width': 3,
            'border-color': '#00f0ff',
            'color': '#fff',
            'label': 'data(label)',
            'text-valign': 'center',
            'text-halign': 'center',
            'width': 45,
            'height': 45,
            'font-size': 14,
            'text-outline-color': '#0a0a0f',
            'text-outline-width': 2,
          }
        },
        {
          selector: 'node.visited',
          style: {
            'border-color': '#b829dd',
            'background-color': '#2a1a35',
          }
        },
        {
          selector: 'node.current',
          style: {
            'border-color': '#00ff88',
            'background-color': '#1a3525',
            'border-width': 4,
          }
        },
        {
          selector: 'node.frontier',
          style: {
            'border-color': '#ff0080',
            'background-color': '#351a25',
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#00f0ff',
            'target-arrow-color': '#00f0ff',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'arrow-scale': 1.5,
          }
        },
        {
          selector: 'edge.in_mst',
          style: {
            'line-color': '#00ff88',
            'target-arrow-color': '#00ff88',
            'width': 3,
          }
        },
        {
          selector: 'edge.current',
          style: {
            'line-color': '#ff0080',
            'target-arrow-color': '#ff0080',
            'width': 3,
          }
        },
      ],
      layout: {
        name: 'circle',
      },
      minZoom: 0.5,
      maxZoom: 2,
    })

    // Create sample weighted graph
    const nodes = [
      { data: { id: 'n1', label: 'A' }, weight: 0 },
      { data: { id: 'n2', label: 'B' } },
      { data: { id: 'n3', label: 'C' } },
      { data: { id: 'n4', label: 'D' } },
      { data: { id: 'n5', label: 'E' } },
      { data: { id: 'n6', label: 'F' } },
    ]

    const edges = [
      { data: { id: 'e1', source: 'n1', target: 'n2', weight: 4 } },
      { data: { id: 'e2', source: 'n1', target: 'n3', weight: 2 } },
      { data: { id: 'e3', source: 'n2', target: 'n4', weight: 5 } },
      { data: { id: 'e4', source: 'n2', target: 'n5', weight: 1 } },
      { data: { id: 'e5', source: 'n3', target: 'n4', weight: 8 } },
      { data: { id: 'e6', source: 'n3', target: 'n5', weight: 10 } },
      { data: { id: 'e7', source: 'n4', target: 'n6', weight: 2 } },
      { data: { id: 'e8', source: 'n5', target: 'n6', weight: 3 } },
    ]

    cy.add([...nodes, ...edges])

    cy.edges().forEach(edge => {
      const weight = edge.data('weight')
      if (weight) {
        edge.data('label', weight.toString())
      }
    })

    cyRef.current = cy

    return () => {
      cy.destroy()
    }
  }, [])

  // Algorithm implementations
  const generateSteps = (algo: AlgorithmType, start: string): AlgorithmStep[] => {
    const steps: AlgorithmStep[] = []

    if (algo === 'bfs') {
      const queue: string[] = [start]
      const visited = new Set<string>([start])
      const adj: Record<string, string[]> = {}

      cyRef.current?.nodes().forEach(node => {
        adj[node.id()] = node.neighborhood().nodes().map(n => n.id())
      })

      steps.push({
        description: `Initialize: Start at node ${cyRef.current?.$id(start)?.data('label') || start}`,
        visitedNodes: [start],
        frontier: [start],
        pseudocodeLine: 1,
      })

      while (queue.length > 0) {
        const current = queue.shift()!
        const neighbors = adj[current] || []

        steps.push({
          description: `Dequeue node ${cyRef.current?.$id(current)?.data('label') || current}`,
          currentNode: current,
          visitedNodes: Array.from(visited),
          frontier: queue.slice(),
          pseudocodeLine: 5,
        })

        for (const neighbor of neighbors) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor)
            queue.push(neighbor)

            steps.push({
              description: `Visit neighbor ${cyRef.current?.$id(neighbor)?.data('label') || neighbor}`,
              currentNode: current,
              visitedNodes: Array.from(visited),
              frontier: queue.slice(),
              currentEdge: `${current}-${neighbor}`,
              pseudocodeLine: 7,
            })
          }
        }
      }

      steps.push({
        description: 'BFS complete! All reachable nodes have been visited.',
        visitedNodes: Array.from(visited),
        pseudocodeLine: 1,
      })
    } else if (algo === 'dfs') {
      const stack: string[] = [start]
      const visited = new Set<string>()
      const adj: Record<string, string[]> = {}

      cyRef.current?.nodes().forEach(node => {
        adj[node.id()] = node.neighborhood().nodes().map(n => n.id())
      })

      steps.push({
        description: `Initialize: Push start node ${cyRef.current?.$id(start)?.data('label') || start} to stack`,
        visitedNodes: [],
        frontier: [start],
        pseudocodeLine: 2,
      })

      while (stack.length > 0) {
        const current = stack.pop()!

        if (!visited.has(current)) {
          visited.add(current)

          steps.push({
            description: `Pop and visit node ${cyRef.current?.$id(current)?.data('label') || current}`,
            currentNode: current,
            visitedNodes: Array.from(visited),
            frontier: stack.slice(),
            pseudocodeLine: 5,
          })

          const neighbors = adj[current] || []
          for (const neighbor of neighbors.reverse()) {
            if (!visited.has(neighbor)) {
              stack.push(neighbor)
            }
          }

          steps.push({
            description: `Push unvisited neighbors to stack`,
            currentNode: current,
            visitedNodes: Array.from(visited),
            frontier: stack.slice(),
            pseudocodeLine: 8,
          })
        }
      }

      steps.push({
        description: 'DFS complete! All reachable nodes have been visited.',
        visitedNodes: Array.from(visited),
        pseudocodeLine: 1,
      })
    } else if (algo === 'dijkstra') {
      const dist: Record<string, number> = {}
      const visited = new Set<string>()
      const pq: [number, string][] = [[0, start]]
      const adj: Record<string, Array<{ node: string; weight: number }>> = {}

      cyRef.current?.nodes().forEach(node => {
        dist[node.id()] = Infinity
        adj[node.id()] = []
      })

      cyRef.current?.edges().forEach(edge => {
        const source = edge.source().id()
        const target = edge.target().id()
        const weight = edge.data('weight') || 1
        adj[source].push({ node: target, weight })
        adj[target].push({ node: source, weight })
      })

      dist[start] = 0

      steps.push({
        description: `Initialize distances to ∞, set ${cyRef.current?.$id(start)?.data('label') || start} to 0`,
        visitedNodes: [],
        pseudocodeLine: 2,
      })

      while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0])
        const [d, current] = pq.shift()!

        if (d > dist[current]) continue
        if (visited.has(current)) continue

        visited.add(current)

        steps.push({
          description: `Process ${cyRef.current?.$id(current)?.data('label') || current} (distance: ${d})`,
          currentNode: current,
          visitedNodes: Array.from(visited),
          pseudocodeLine: 6,
        })

        for (const { node: neighbor, weight } of adj[current]) {
          if (visited.has(neighbor)) continue

          const newDist = dist[current] + weight

          steps.push({
            description: `Check ${cyRef.current?.$id(neighbor)?.data('label') || neighbor}: ${dist[current]} + ${weight} = ${newDist}`,
            currentNode: current,
            visitedNodes: Array.from(visited),
            currentEdge: `${current}-${neighbor}`,
            pseudocodeLine: 9,
          })

          if (newDist < dist[neighbor]) {
            dist[neighbor] = newDist
            pq.push([newDist, neighbor])

            steps.push({
              description: `Update ${cyRef.current?.$id(neighbor)?.data('label') || neighbor} distance to ${newDist}`,
              currentNode: current,
              visitedNodes: Array.from(visited),
              currentEdge: `${current}-${neighbor}`,
              pseudocodeLine: 11,
            })
          }
        }
      }

      steps.push({
        description: `Dijkstra complete! Final distances: ${Object.entries(dist).map(([n, d]) => `${cyRef.current?.$id(n)?.data('label') || n}=${d === Infinity ? '∞' : d}`).join(', ')}`,
        visitedNodes: Object.keys(dist),
        pseudocodeLine: 1,
      })
    } else if (algo === 'kruskal') {
      const edges: Array<{ id: string; u: string; v: string; weight: number }> = []
      const parent: Record<string, string> = {}
      const mst: string[] = []

      cyRef.current?.edges().forEach(edge => {
        edges.push({
          id: edge.id(),
          u: edge.source().id(),
          v: edge.target().id(),
          weight: edge.data('weight') || 1,
        })
      })

      cyRef.current?.nodes().forEach(node => {
        parent[node.id()] = node.id()
      })

      const find = (x: string): string => {
        if (parent[x] !== x) parent[x] = find(parent[x])
        return parent[x]
      }

      edges.sort((a, b) => a.weight - b.weight)

      steps.push({
        description: `Sort edges by weight: ${edges.map(e => `${cyRef.current?.$id(e.u)?.data('label')}${cyRef.current?.$id(e.v)?.data('label')}(${e.weight})`).join(', ')}`,
        visitedNodes: [],
        pseudocodeLine: 2,
      })

      for (const edge of edges) {
        steps.push({
          description: `Consider edge ${cyRef.current?.$id(edge.u)?.data('label')}${cyRef.current?.$id(edge.v)?.data('label')} (weight: ${edge.weight})`,
          visitedNodes: mst.slice(),
          currentEdge: `${edge.u}-${edge.v}`,
          pseudocodeLine: 4,
        })

        const rootU = find(edge.u)
        const rootV = find(edge.v)

        if (rootU !== rootV) {
          parent[rootU] = rootV
          mst.push(edge.id)

          steps.push({
            description: `Add edge ${cyRef.current?.$id(edge.u)?.data('label')}-${cyRef.current?.$id(edge.v)?.data('label')} to MST (no cycle)`,
            visitedNodes: mst.slice(),
            mstEdges: mst.slice(),
            currentEdge: `${edge.u}-${edge.v}`,
            pseudocodeLine: 5,
          })

          if (mst.length === (cyRef.current?.nodes().length || 0) - 1) {
            break
          }
        } else {
          steps.push({
            description: `Skip edge ${cyRef.current?.$id(edge.u)?.data('label')}-${cyRef.current?.$id(edge.v)?.data('label')} (would create cycle)`,
            visitedNodes: mst.slice(),
            mstEdges: mst.slice(),
            currentEdge: `${edge.u}-${edge.v}`,
            pseudocodeLine: 4,
          })
        }
      }

      steps.push({
        description: `Kruskal's complete! MST has ${mst.length} edges with total weight: ${mst.reduce((sum, id) => {
          const edge = edges.find(e => e.id === id)
          return sum + (edge?.weight || 0)
        }, 0)}`,
        visitedNodes: [],
        mstEdges: mst,
        pseudocodeLine: 1,
      })
    }

    return steps
  }

  // Generate steps when algorithm or start node changes
  useEffect(() => {
    const newSteps = generateSteps(selectedAlgo, startNode)
    setSteps(newSteps)
    setCurrentStep(0)
    setIsPlaying(false)
    resetVisualization()
  }, [selectedAlgo, startNode])

  const resetVisualization = () => {
    cyRef.current?.nodes().removeClass('visited current frontier')
    cyRef.current?.edges().removeClass('in_mst current')
  }

  // Apply step visualization
  useEffect(() => {
    if (!cyRef.current || steps.length === 0) return

    resetVisualization()

    const step = steps[currentStep]

    if (step.visitedNodes) {
      step.visitedNodes.forEach(id => {
        cyRef.current?.$id(id)?.addClass('visited')
      })
    }

    if (step.currentNode) {
      cyRef.current?.$id(step.currentNode)?.addClass('current')
    }

    if (step.frontier) {
      step.frontier.forEach(id => {
        cyRef.current?.$id(id)?.addClass('frontier')
      })
    }

    if (step.mstEdges) {
      step.mstEdges.forEach(id => {
        cyRef.current?.$id(id)?.addClass('in_mst')
      })
    }

    if (step.currentEdge) {
      const [u, v] = step.currentEdge.split('-')
      cyRef.current?.edges().filter(edge => {
        const source = edge.source().id()
        const target = edge.target().id()
        return (source === u && target === v) || (source === v && target === u)
      }).addClass('current')
    }

    setHighlightLine(step.pseudocodeLine || 0)
  }, [currentStep, steps])

  // Auto-play
  useEffect(() => {
    if (!isPlaying || currentStep >= steps.length - 1) return

    const timer = setTimeout(() => {
      setCurrentStep(s => Math.min(s + 1, steps.length - 1))
    }, speed)

    return () => clearTimeout(timer)
  }, [isPlaying, currentStep, speed, steps.length])

  const algorithms: { id: AlgorithmType; name: string; icon: typeof Hash }[] = [
    { id: 'bfs', name: 'BFS', icon: Hash },
    { id: 'dfs', name: 'DFS', icon: Trees },
    { id: 'dijkstra', name: "Dijkstra's", icon: Hash },
    { id: 'kruskal', name: "Kruskal's MST", icon: Trees },
  ]

  return (
    <section id="algorithm-stepper" className={cn('py-20 px-4 bg-dark-surface/50', className)}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 relative"
        >
          <div className="absolute right-4 top-0">
            <HelpModal {...algorithmStepperHelp} />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-neon-purple to-neon-pink bg-clip-text text-transparent">
              Algorithm Stepper
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Watch graph algorithms execute step-by-step with visual feedback and synchronized pseudocode.
          </p>
        </motion.div>

        {/* Algorithm selection and controls */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {algorithms.map(({ id, name, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setSelectedAlgo(id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-xl transition-all',
                    selectedAlgo === id
                      ? 'bg-neon-purple/20 border border-neon-purple text-neon-purple'
                      : 'glass hover:bg-white/10'
                  )}
                >
                  <Icon size={18} />
                  {name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4">
              <label className="text-sm text-gray-400">Start Node:</label>
              <select
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                className="bg-dark-bg border border-white/10 rounded-lg px-3 py-2 text-white"
              >
                <option value="n1">A</option>
                <option value="n2">B</option>
                <option value="n3">C</option>
                <option value="n4">D</option>
                <option value="n5">E</option>
                <option value="n6">F</option>
              </select>
            </div>
          </div>

          {/* Playback controls */}
          <div className="flex flex-wrap gap-4 items-center justify-center mt-6">
            <button
              onClick={() => {
                setCurrentStep(0)
                setIsPlaying(false)
              }}
              className="p-2 rounded-lg glass hover:bg-white/10 transition-colors"
              title="Reset"
            >
              <SkipBack size={20} />
            </button>

            <button
              onClick={() => setCurrentStep(s => Math.max(0, s - 1))}
              className="p-2 rounded-lg glass hover:bg-white/10 transition-colors"
              title="Previous step"
            >
              <StepForward size={20} className="rotate-180" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={cn(
                'p-4 rounded-xl transition-all',
                isPlaying
                  ? 'bg-neon-pink/20 border border-neon-pink text-neon-pink'
                  : 'bg-neon-green/20 border border-neon-green text-neon-green'
              )}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>

            <button
              onClick={() => setCurrentStep(s => Math.min(steps.length - 1, s + 1))}
              className="p-2 rounded-lg glass hover:bg-white/10 transition-colors"
              title="Next step"
            >
              <StepForward size={20} />
            </button>

            <button
              onClick={() => setCurrentStep(steps.length - 1)}
              className="p-2 rounded-lg glass hover:bg-white/10 transition-colors"
              title="Skip to end"
            >
              <SkipForward size={20} />
            </button>

            <div className="flex items-center gap-3 ml-4">
              <Settings size={18} className="text-gray-400" />
              <input
                type="range"
                min={100}
                max={2000}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-24 accent-neon-blue"
              />
              <span className="text-sm text-gray-400 w-16">{(speed / 1000).toFixed(1)}s</span>
            </div>

            <div className="text-gray-400 ml-4">
              Step <span className="text-neon-blue font-bold">{currentStep + 1}</span> / {steps.length}
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-2 bg-dark-bg rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-neon-blue via-neon-purple to-neon-pink"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>

        {/* Main content area */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Graph visualization */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="lg:col-span-2 glass-dark rounded-2xl p-2 h-[500px]"
          >
            <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />
          </motion.div>

          {/* Step description and pseudocode */}
          <div className="space-y-4">
            {/* Current step description */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass rounded-xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <ChevronRight className="text-neon-green" size={20} />
                <h3 className="font-semibold text-gray-300">Current Step</h3>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentStep}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-gray-300"
                >
                  {steps[currentStep]?.description || 'Select an algorithm to begin.'}
                </motion.p>
              </AnimatePresence>
            </motion.div>

            {/* Legend */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass rounded-xl p-4"
            >
              <h3 className="font-semibold text-gray-300 mb-3">Legend</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-3 border-neon-blue bg-dark-bg" />
                  <span className="text-gray-400">Unvisited</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-3 border-neon-purple bg-[#2a1a35]" />
                  <span className="text-gray-400">Visited</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-3 border-neon-green bg-[#1a3525]" />
                  <span className="text-gray-400">Current</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border-3 border-neon-pink bg-[#351a25]" />
                  <span className="text-gray-400">Frontier/Queue</span>
                </div>
              </div>
            </motion.div>

            {/* Pseudocode */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass rounded-xl p-4 max-h-[250px] overflow-auto"
            >
              <h3 className="font-semibold text-gray-300 mb-3">Pseudocode</h3>
              <pre className="text-sm space-y-1">
                {pseudocode[selectedAlgo].map((line, i) => (
                  <motion.div
                    key={i}
                    className={cn(
                      'px-2 py-0.5 rounded transition-colors',
                      i === highlightLine ? 'bg-neon-blue/20 text-neon-blue' : 'text-gray-400'
                    )}
                  >
                    {line}
                  </motion.div>
                ))}
              </pre>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
