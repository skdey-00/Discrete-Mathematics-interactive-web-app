import { X, Info } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface HelpItem {
  title: string
  description: string
  tips?: string[]
}

interface HelpModalProps {
  title: string
  sections: HelpItem[]
  className?: string
}

export function HelpModal({ title, sections, className }: HelpModalProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        className={`p-2 rounded-lg glass hover:bg-white/10 transition-colors text-neon-blue ${className}`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        title="How to use"
      >
        <Info size={20} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-2xl md:max-h-[80vh] glass-dark rounded-2xl p-6 z-50 overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent">
                  {title}
                </h2>
                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X size={24} />
                </motion.button>
              </div>

              <div className="space-y-6">
                {sections.map((section, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border-l-2 border-neon-blue pl-4"
                  >
                    <h3 className="text-lg font-semibold text-white mb-2">{section.title}</h3>
                    <p className="text-gray-400 mb-2">{section.description}</p>
                    {section.tips && section.tips.length > 0 && (
                      <ul className="text-sm text-gray-500 space-y-1">
                        {section.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-neon-blue mt-1">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-white/10">
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-neon-blue to-neon-purple text-white font-semibold hover:opacity-90 transition-opacity"
                >
                  Got it!
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

// Help content for each section
export const graphPlaygroundHelp = {
  title: 'Graph Playground Guide',
  sections: [
    {
      title: '🖱️ Select Mode',
      description: 'Click and drag nodes to reposition them anywhere on the canvas. Click a node to select it.',
      tips: ['Use mouse wheel to zoom in/out', 'Click and drag empty space to pan around', 'Nodes snap to positions when released']
    },
    {
      title: '➕ Add Node Mode',
      description: 'Click anywhere in the canvas to create a new node. Each new node is automatically labeled.',
      tips: ['Nodes are labeled A, B, C, etc.', 'New nodes appear where you click', 'Great for building custom graphs']
    },
    {
      title: '🔗 Add Edge Mode',
      description: 'Click two nodes in sequence to create an edge between them. The first click selects the source, the second selects the target.',
      tips: ['Click source node (highlights green)', 'Then click target node', 'Click empty space to cancel', 'Creates directed edges with arrows']
    },
    {
      title: '🗑️ Delete Mode',
      description: 'Click any node or edge to remove it from the graph. Deleting a node also removes all connected edges.',
      tips: ['Cannot be undone!', 'Connected edges are also deleted', 'Use Reset to restore the original graph']
    },
    {
      title: '📊 What is Graph Theory?',
      description: 'Graphs model pairwise relationships between objects. Nodes (vertices) represent entities, while edges represent connections. Used in social networks, road maps, computer networks, and more.',
      tips: ['A connected graph has a path between any two nodes', 'A cycle is a path that starts and ends at the same node', 'Degree = number of edges connected to a node']
    }
  ]
}

export const algorithmStepperHelp = {
  title: 'Algorithm Stepper Guide',
  sections: [
    {
      title: '🎮 Controls',
      description: 'Use the playback controls to step through algorithms at your own pace.',
      tips: ['▶️ Play - Auto-advance through steps', '⏸️ Pause - Stop auto-play', '⏮️ Skip Back - Return to start', '⏭️ Skip Forward - Jump to end', '⏯️ Step - Move one step at a time']
    },
    {
      title: '⚡ Speed Control',
      description: 'Adjust the playback speed with the slider. Range: 0.1s to 2s per step.',
      tips: ['Faster for reviewing', 'Slower for learning', 'Real-time speed adjustment']
    },
    {
      title: '🔄 Starting Node',
      description: 'Choose which node the algorithm starts from. Default is node A.',
      tips: ['Different starting nodes show different paths', 'Useful for comparing traversal patterns']
    },
    {
      title: '📈 Progress Bar',
      description: 'Shows your current position in the algorithm execution.',
      tips: ['Click anywhere to jump to that step', 'Visual indicator of completion']
    },
    {
      title: '📝 Pseudocode Panel',
      description: 'Shows the algorithm code with highlighted current line.',
      tips: ['Lines highlight in blue as they execute', 'Learn how algorithms work step-by-step']
    },
    {
      title: '🎨 Color Legend',
      description: 'Node colors indicate their state during execution.',
      tips: ['Blue: Unvisited nodes', 'Purple: Visited nodes', 'Green: Current node being processed', 'Pink: Nodes in queue/frontier', 'Green edges: Part of MST (Kruskal\'s)']
    },
    {
      title: '🔍 Algorithms Explained',
      description: 'BFS explores layer-by-layer (shortest path). DFS goes deep first. Dijkstra finds shortest paths by weight. Kruskal\'s builds minimum spanning trees.',
      tips: ['BFS: Queue-based, level-order', 'DFS: Stack-based, goes deep', 'Dijkstra: Weighted shortest paths', 'Kruskal\'s: Minimum weight connections']
    }
  ]
}

export const logicGateHelp = {
  title: 'Logic Gate Builder Guide',
  sections: [
    {
      title: '🎛️ Adding Gates',
      description: 'Click any gate button to add it to the canvas.',
      tips: ['INPUT: Toggle between 0/1 (false/true)', 'OUTPUT: Displays final result', 'Logic gates: Process inputs']
    },
    {
      title: '🔌 Connecting Gates',
      description: 'Click first gate (output), then click second gate (input) to connect them.',
      tips: ['Source gate highlights when selected', 'Target gate receives the connection', 'Each input can have one connection']
    },
    {
      title: '✋ Moving Gates',
      description: 'Drag any gate to reposition it on the canvas.',
      tips: ['Connections update automatically', 'Create clean circuit layouts']
    },
    {
      title: '🔘 Toggle Inputs',
      description: 'Click INPUT gates to toggle between 0 (false) and 1 (true).',
      tips: ['Green glow = true (1)', 'Dark = false (0)', 'Watch the circuit update instantly']
    },
    {
      title: '🗑️ Deleting Gates',
      description: 'Hover over a gate and click the X button to delete it.',
      tips: ['Connected wires are also removed', 'Cannot undo deletion']
    },
    {
      title: '📊 Truth Table',
      description: 'Auto-generates based on your circuit. Shows all possible input combinations and outputs.',
      tips: ['Updates as you modify the circuit', 'Green cells = 1 (true)', 'Dark cells = 0 (false)']
    },
    {
      title: '🧠 Gate Reference',
      description: 'Quick reference for logic gates.',
      tips: ['AND: Output is 1 only if ALL inputs are 1', 'OR: Output is 1 if ANY input is 1', 'NOT: Inverts input (0→1, 1→0)', 'NAND: NOT of AND', 'NOR: NOT of OR', 'XOR: Output is 1 if inputs are different']
    }
  ]
}

export const theoryCardsHelp = {
  title: 'Theory Cards Guide',
  sections: [
    {
      title: '🎴 Flip Cards',
      description: 'Click any card to flip it and reveal detailed information.',
      tips: ['Front: Quick overview', 'Back: Detailed concepts + examples', '3D flip animation']
    },
    {
      title: '📚 Topics Covered',
      description: 'Six fundamental areas of Discrete Mathematics.',
      tips: ['Graph Theory: Networks and relationships', 'Trees: Hierarchical structures', 'Sets & Relations: Collections and connections', 'Boolean Logic: True/false operations', 'Propositional Logic: Logical statements', 'Combinatorics: Counting methods']
    },
    {
      title: '💡 Examples',
      description: 'Each card back shows real-world applications.',
      tips: ['See how DM concepts apply to real life', 'From social networks to circuit design']
    },
    {
      title: '🔄 Flip All',
      description: 'Use the button to flip all cards at once.',
      tips: ['Great for reviewing all topics', 'Toggle back with same button']
    }
  ]
}
