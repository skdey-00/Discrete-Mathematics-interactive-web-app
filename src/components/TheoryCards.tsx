import { useState } from 'react'
import { motion } from 'framer-motion'
import { RefreshCw, ChevronDown } from 'lucide-react'
import { HelpModal, theoryCardsHelp } from './HelpModal'

interface TheoryCard {
  id: string
  title: string
  icon: string
  frontTitle: string
  frontContent: string
  backTitle: string
  backContent: string
  examples: string[]
  color: string
}

const theoryCards: TheoryCard[] = [
  {
    id: 'graph-theory',
    title: 'Graph Theory',
    icon: '🕸️',
    frontTitle: 'Graph Theory',
    frontContent: 'Graphs are mathematical structures used to model pairwise relationships between objects. They consist of vertices (nodes) connected by edges.',
    backTitle: 'Key Concepts',
    backContent: '• Vertices (V): The fundamental units\n• Edges (E): Connections between vertices\n• Degree: Number of edges incident to a vertex\n• Path: Sequence of vertices connected by edges\n• Cycle: Path that starts and ends at same vertex',
    examples: ['Social networks', 'Road maps', 'Computer networks', 'Dependency graphs'],
    color: 'from-neon-blue to-neon-purple',
  },
  {
    id: 'trees',
    title: 'Trees',
    icon: '🌳',
    frontTitle: 'Trees',
    frontContent: 'A tree is a connected acyclic graph. Every tree with n vertices has exactly n-1 edges. Trees are hierarchical structures with a root node.',
    backTitle: 'Tree Properties',
    backContent: '• Connected: Every node is reachable\n• Acyclic: No cycles exist\n• n vertices → n-1 edges\n• Unique path between any two nodes\n• Root: The topmost node\n• Leaf: Node with no children',
    examples: ['File systems', 'HTML DOM', 'Organization charts', 'Decision trees'],
    color: 'from-neon-green to-neon-blue',
  },
  {
    id: 'sets',
    title: 'Sets & Relations',
    icon: '📚',
    frontTitle: 'Sets & Relations',
    frontContent: 'A set is a collection of distinct objects. Relations describe how elements from different sets relate to each other.',
    backTitle: 'Set Operations',
    backContent: '• Union (A ∪ B): All elements in A or B\n• Intersection (A ∩ B): Elements in both A and B\n• Difference (A - B): Elements in A but not B\n• Cartesian Product (A × B): All ordered pairs\n• Power Set: All subsets of a set',
    examples: ['Database queries', 'Venn diagrams', 'Tag systems', 'Access control'],
    color: 'from-neon-purple to-neon-pink',
  },
  {
    id: 'boolean-logic',
    title: 'Boolean Logic',
    icon: '⚡',
    frontTitle: 'Boolean Logic',
    frontContent: 'Boolean algebra deals with binary variables and logical operations. It forms the basis of digital circuit design and computer programming.',
    backTitle: 'Logical Operations',
    backContent: '• AND (∧): True only if both operands are true\n• OR (∨): True if at least one operand is true\n• NOT (¬): Inverts the truth value\n• NAND: NOT of AND\n• XOR: True when operands differ',
    examples: ['Search queries', 'Conditionals in code', 'Circuit design', 'Filters'],
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'propositional-logic',
    title: 'Propositional Logic',
    icon: '📝',
    frontTitle: 'Propositional Logic',
    frontContent: 'Propositional logic deals with propositions that can be true or false. It uses logical connectives to form complex statements.',
    backTitle: 'Logical Connectives',
    backContent: '• Implication (→): If P then Q\n• Biconditional (↔): P if and only if Q\n• Tautology: Always true\n• Contradiction: Always false\n• Contingency: Sometimes true, sometimes false\n• Equivalence: Same truth value',
    examples: ['Mathematical proofs', 'Logical reasoning', 'AI knowledge bases', 'Formal verification'],
    color: 'from-neon-pink to-purple-500',
  },
  {
    id: 'combinatorics',
    title: 'Combinatorics',
    icon: '🔢',
    frontTitle: 'Combinatorics',
    frontContent: 'Combinatorics is the study of counting, arrangement, and combination of objects. It answers "how many" questions in mathematics.',
    backTitle: 'Counting Principles',
    backContent: '• Permutation (nPr): Ordered arrangements\n• Combination (nCr): Unordered selections\n• Pigeonhole Principle: If n+1 items in n boxes...\n• Inclusion-Exclusion: Counting unions\n• Binomial Theorem: Expanding (x+y)ⁿ',
    examples: ['Password strength', 'Lottery odds', 'Arrangement problems', 'Probability'],
    color: 'from-yellow-500 to-orange-500',
  },
]

export default function TheoryCards() {
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set())

  const toggleCard = (id: string) => {
    setFlippedCards(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const flipAll = () => {
    if (flippedCards.size === theoryCards.length) {
      setFlippedCards(new Set())
    } else {
      setFlippedCards(new Set(theoryCards.map(c => c.id)))
    }
  }

  return (
    <section id="theory-cards" className="py-20 px-4 bg-dark-surface/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <h2 className="text-4xl md:text-5xl font-bold">
              <span className="bg-gradient-to-r from-neon-pink to-orange-500 bg-clip-text text-transparent">
                Theory Cards
              </span>
            </h2>
            <HelpModal {...theoryCardsHelp} />
          </div>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-6">
            Explore fundamental discrete mathematics concepts. Click any card to reveal detailed information and examples.
          </p>
          <button
            onClick={flipAll}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass hover:bg-white/10 transition-all mx-auto"
          >
            <RefreshCw size={18} />
            {flippedCards.size === theoryCards.length ? 'Flip All Back' : 'Flip All Cards'}
          </button>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {theoryCards.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flip-card h-[320px] cursor-pointer"
              onClick={() => toggleCard(card.id)}
            >
              <motion.div
                className="flip-card-inner relative w-full h-full"
                animate={{ rotateY: flippedCards.has(card.id) ? 180 : 0 }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
              >
                {/* Front */}
                <div className={`flip-card-front absolute inset-0 rounded-2xl glass p-6 flex flex-col bg-gradient-to-br ${card.color}`}>
                  <div className="text-5xl mb-4">{card.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-3">{card.frontTitle}</h3>
                  <p className="text-gray-200 text-sm flex-grow leading-relaxed">{card.frontContent}</p>
                  <div className="flex items-center justify-center mt-4 text-white/70 text-sm">
                    <span>Click to learn more</span>
                    <ChevronDown size={16} className="ml-1" />
                  </div>
                </div>

                {/* Back */}
                <div className="flip-card-back absolute inset-0 rounded-2xl glass-dark p-6 flex flex-col bg-gradient-to-br from-dark-card to-dark-surface border border-white/10">
                  <h3 className="text-xl font-bold text-white mb-3">{card.backTitle}</h3>
                  <div className="text-gray-300 text-sm whitespace-pre-line flex-grow leading-relaxed">
                    {card.backContent}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-xs text-gray-500 mb-2">Examples:</p>
                    <div className="flex flex-wrap gap-1">
                      {card.examples.map((example, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 text-xs rounded-full bg-white/5 text-gray-400"
                        >
                          {example}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
