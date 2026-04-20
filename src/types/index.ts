export interface GraphNode {
  id: string
  label: string
  x?: number
  y?: number
}

export interface GraphEdge {
  id: string
  source: string
  target: string
  weight?: number
}

export type AlgorithmType = 'bfs' | 'dfs' | 'dijkstra' | 'kruskal'

export interface AlgorithmStep {
  description: string
  currentNode?: string
  visitedNodes: string[]
  currentEdge?: string
  frontier?: string[]
  mstEdges?: string[]
  pseudocodeLine?: number
}

export interface LogicGate {
  id: string
  type: 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR'
  x: number
  y: number
  inputs: string[]
  output?: string
}

export interface LogicConnection {
  from: string
  to: string
  fromOutput?: boolean
}

export interface TheoryCard {
  id: string
  title: string
  icon: string
  frontContent: string
  backContent: string
  examples: string[]
}
