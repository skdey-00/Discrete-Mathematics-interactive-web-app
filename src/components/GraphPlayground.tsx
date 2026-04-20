import { useEffect, useRef, useState, useCallback } from 'react'
import cytoscape, { type Core } from 'cytoscape'
import { motion } from 'framer-motion'
import {
  MousePointer2,
  Square,
  Trash2,
  RotateCcw,
  Download,
  Info
} from 'lucide-react'
import { cn } from '../lib/utils'
import { HelpModal, graphPlaygroundHelp } from './HelpModal'

interface GraphPlaygroundProps {
  className?: string
}

type Mode = 'select' | 'addNode' | 'addEdge' | 'delete'

export default function GraphPlayground({ className }: GraphPlaygroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)
  const modeRef = useRef<Mode>('select')
  const edgeStartNodeRef = useRef<string | null>(null)
  const [mode, setMode] = useState<Mode>('select')
  const [edgeStartNode, setEdgeStartNode] = useState<string | null>(null)
  const [nodeCount, setNodeCount] = useState(0)
  const [edgeCount, setEdgeCount] = useState(0)

  // Keep refs in sync with state
  useEffect(() => { modeRef.current = mode }, [mode])
  useEffect(() => { edgeStartNodeRef.current = edgeStartNode }, [edgeStartNode])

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
            'width': 50,
            'height': 50,
            'font-size': 14,
            'text-outline-color': '#0a0a0f',
            'text-outline-width': 2,
            'overlay-opacity': 0,
          }
        },
        {
          selector: 'node:selected',
          style: {
            'border-color': '#b829dd',
            'border-width': 4,
            'background-color': '#2a1a35',
          }
        },
        {
          selector: 'node.edge-source',
          style: {
            'border-color': '#00ff88',
            'border-width': 4,
            'background-color': '#1a3525',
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
            'overlay-opacity': 0,
          }
        },
        {
          selector: 'edge:selected',
          style: {
            'line-color': '#b829dd',
            'target-arrow-color': '#b829dd',
            'width': 3,
          }
        },
      ],
      layout: {
        name: 'preset',
      },
      minZoom: 0.3,
      maxZoom: 3,
      wheelSensitivity: 0.2,
    })

    cyRef.current = cy

    // Add initial sample graph
    const initialNodes = [
      { data: { id: 'n1', label: 'A' }, position: { x: 200, y: 150 } },
      { data: { id: 'n2', label: 'B' }, position: { x: 400, y: 100 } },
      { data: { id: 'n3', label: 'C' }, position: { x: 400, y: 250 } },
      { data: { id: 'n4', label: 'D' }, position: { x: 600, y: 175 } },
    ]

    const initialEdges = [
      { data: { id: 'e1', source: 'n1', target: 'n2' } },
      { data: { id: 'e2', source: 'n1', target: 'n3' } },
      { data: { id: 'e3', source: 'n2', target: 'n4' } },
      { data: { id: 'e4', source: 'n3', target: 'n4' } },
    ]

    cy.add([...initialNodes, ...initialEdges])
    cy.fit(undefined, 50)
    setNodeCount(initialNodes.length)
    setEdgeCount(initialEdges.length)

    // Event handlers
    cy.on('tap', (evt) => {
      const target = evt.target
      const currentMode = modeRef.current
      const currentEdgeStart = edgeStartNodeRef.current

      if (currentMode === 'addNode') {
        const pos = evt.position || { x: evt.renderedPosition.x + cy.pan().x, y: evt.renderedPosition.y + cy.pan().y }
        const id = `n${Date.now()}`
        const label = String.fromCharCode(65 + (cy.nodes().length % 26))
        cy.add({
          data: { id, label },
          position: { x: pos.x, y: pos.y }
        })
        setNodeCount(c => c + 1)
      } else if (currentMode === 'addEdge') {
        if (target === cy || target.isEdge()) {
          setEdgeStartNode(null)
          edgeStartNodeRef.current = null
          cy.nodes().removeClass('edge-source')
        } else if (target.isNode()) {
          const nodeId = target.id()
          if (!currentEdgeStart) {
            setEdgeStartNode(nodeId)
            edgeStartNodeRef.current = nodeId
            target.addClass('edge-source')
          } else if (currentEdgeStart !== nodeId) {
            const id = `e${Date.now()}`
            cy.add({
              data: { id, source: currentEdgeStart, target: nodeId }
            })
            setEdgeCount(c => c + 1)
            setEdgeStartNode(null)
            edgeStartNodeRef.current = null
            cy.nodes().removeClass('edge-source')
          }
        }
      } else if (currentMode === 'delete') {
        if (target !== cy) {
          if (target.isEdge()) {
            setEdgeCount(c => c - 1)
          } else if (target.isNode()) {
            const connectedEdges = target.connectedEdges().length
            setNodeCount(c => c - 1)
            setEdgeCount(c => c - connectedEdges)
          }
          target.remove()
        }
      }
    })

    return () => {
      cy.destroy()
    }
  }, []) // Empty deps - only run once

  const clearGraph = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.nodes().remove()
      cyRef.current.edges().remove()
      setNodeCount(0)
      setEdgeCount(0)
    }
  }, [])

  const resetGraph = useCallback(() => {
    if (cyRef.current) {
      clearGraph()
      const initialNodes = [
        { data: { id: 'n1', label: 'A' }, position: { x: 200, y: 150 } },
        { data: { id: 'n2', label: 'B' }, position: { x: 400, y: 100 } },
        { data: { id: 'n3', label: 'C' }, position: { x: 400, y: 250 } },
        { data: { id: 'n4', label: 'D' }, position: { x: 600, y: 175 } },
      ]
      const initialEdges = [
        { data: { id: 'e1', source: 'n1', target: 'n2' } },
        { data: { id: 'e2', source: 'n1', target: 'n3' } },
        { data: { id: 'e3', source: 'n2', target: 'n4' } },
        { data: { id: 'e4', source: 'n3', target: 'n4' } },
      ]
      cyRef.current.add([...initialNodes, ...initialEdges])
      cyRef.current.layout({ name: 'preset' }).run()
      setNodeCount(4)
      setEdgeCount(4)
    }
  }, [clearGraph])

  const downloadGraph = useCallback(() => {
    if (cyRef.current) {
      const png = cyRef.current.png({ full: true, scale: 2 })
      const link = document.createElement('a')
      link.href = png
      link.download = 'graph.png'
      link.click()
    }
  }, [])

  const buttons: { mode: Mode; icon: typeof MousePointer2; label: string; desc: string }[] = [
    { mode: 'select', icon: MousePointer2, label: 'Select', desc: 'Select and move nodes' },
    { mode: 'addNode', icon: Square, label: 'Add Node', desc: 'Click to add nodes' },
    { mode: 'addEdge', icon: MousePointer2, label: 'Add Edge', desc: 'Click two nodes' },
    { mode: 'delete', icon: Trash2, label: 'Delete', desc: 'Click to delete' },
  ]

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode)
    setEdgeStartNode(null)
    edgeStartNodeRef.current = null
    cyRef.current?.nodes().removeClass('edge-source')
  }

  return (
    <section id="graph-playground" className={cn('py-20 px-4', className)}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 relative"
        >
          <div className="absolute right-4 top-0">
            <HelpModal {...graphPlaygroundHelp} />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
              Graph Playground
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Create and manipulate graphs interactively. Add nodes, connect edges, and explore graph structures visually.
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <div className="flex flex-wrap gap-3 justify-center mb-4">
            {buttons.map(({ mode: m, icon: Icon, label }) => (
              <motion.button
                key={m}
                onClick={() => handleModeChange(m)}
                className={cn(
                  'flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 min-w-[140px] justify-center',
                  mode === m
                    ? 'bg-neon-blue/20 border border-neon-blue text-neon-blue shadow-lg shadow-neon-blue/20'
                    : 'glass hover:bg-white/10'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon size={20} />
                <span>{label}</span>
              </motion.button>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 justify-center items-center">
            <button
              onClick={resetGraph}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-white/10 transition-all"
            >
              <RotateCcw size={18} />
              Reset
            </button>
            <button
              onClick={clearGraph}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-red-500/20 hover:border-red-500/50 transition-all"
            >
              <Trash2 size={18} />
              Clear All
            </button>
            <button
              onClick={downloadGraph}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-white/10 transition-all"
            >
              <Download size={18} />
              Export
            </button>
            <div className="flex items-center gap-4 ml-4 text-sm text-gray-400">
              <span>Nodes: <span className="text-neon-blue font-bold">{nodeCount}</span></span>
              <span>Edges: <span className="text-neon-purple font-bold">{edgeCount}</span></span>
            </div>
          </div>

          {mode === 'addEdge' && edgeStartNode && (
            <div className="mt-4 text-center text-neon-green">
              Select the target node to complete the edge, or click elsewhere to cancel.
            </div>
          )}
        </motion.div>

        {/* Graph container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="glass-dark rounded-2xl p-2 h-[600px] relative"
        >
          <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
          className="mt-6 glass rounded-xl p-6"
        >
          <div className="flex items-start gap-3">
            <Info className="text-neon-blue mt-1 flex-shrink-0" size={20} />
            <div className="text-sm text-gray-400 space-y-2">
              <p><strong className="text-gray-300">Select Mode:</strong> Click and drag nodes to reposition them.</p>
              <p><strong className="text-gray-300">Add Node:</strong> Click anywhere in the canvas to create a new node.</p>
              <p><strong className="text-gray-300">Add Edge:</strong> Click two nodes in sequence to create an edge between them.</p>
              <p><strong className="text-gray-300">Delete:</strong> Click any node or edge to remove it from the graph.</p>
              <p><strong className="text-gray-300">Tips:</strong> Use mouse wheel to zoom, click and drag on empty space to pan.</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
