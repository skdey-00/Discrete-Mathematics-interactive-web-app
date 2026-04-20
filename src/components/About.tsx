import { motion } from 'framer-motion'
import { GraduationCap, Code, BookOpen, Lightbulb, Award, GitBranch } from 'lucide-react'

export default function About() {
  const concepts = [
    {
      icon: <GraduationCap className="text-neon-blue" size={24} />,
      title: 'Graph Theory',
      description: 'Understanding relationships and connections through vertices and edges. The foundation of network analysis.',
    },
    {
      icon: <Code className="text-neon-purple" size={24} />,
      title: 'Algorithm Analysis',
      description: 'Step-by-step visualization of BFS, DFS, Dijkstra, and Kruskal\'s algorithms to understand their behavior.',
    },
    {
      icon: <Lightbulb className="text-neon-green" size={24} />,
      title: 'Boolean Logic',
      description: 'Interactive logic gate builder to explore digital circuit fundamentals and truth tables.',
    },
    {
      icon: <BookOpen className="text-neon-pink" size={24} />,
      title: 'Set Theory & Relations',
      description: 'Mathematical foundations for understanding collections, relationships, and logical structures.',
    },
  ]

  const features = [
    'Interactive graph manipulation with Cytoscape.js',
    'Step-by-step algorithm visualization',
    'Real-time logic circuit simulation',
    'Automatic truth table generation',
    'Beautiful, responsive UI with animations',
  ]

  return (
    <section id="about" className="py-20 px-4 bg-gradient-to-b from-dark-surface/50 to-dark-bg">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
              About This Project
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            An interactive web application designed to help students visualize and understand
            fundamental concepts in Discrete Mathematics.
          </p>
        </motion.div>

        {/* Concepts Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {concepts.map((concept, index) => (
            <motion.div
              key={concept.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-2xl p-6 text-center hover:bg-white/10 transition-all"
            >
              <div className="w-12 h-12 rounded-xl glass flex items-center justify-center mx-auto mb-4">
                {concept.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{concept.title}</h3>
              <p className="text-gray-400 text-sm">{concept.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Features List */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Award className="text-neon-blue" size={28} />
            <h3 className="text-2xl font-bold text-white">Key Features</h3>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-neon-blue" />
                <span className="text-gray-300">{feature}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass rounded-2xl p-8 mb-12"
        >
          <div className="flex items-center gap-3 mb-6">
            <Code className="text-neon-purple" size={28} />
            <h3 className="text-2xl font-bold text-white">Built With</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {['React', 'TypeScript', 'Tailwind CSS', 'Cytoscape.js', 'Framer Motion', 'Vite'].map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-xl glass hover:bg-white/10 transition-all text-gray-300"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Course Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <p className="text-gray-500 mb-4">
            Created for Discrete Mathematics course demonstration
          </p>
          <div className="flex items-center justify-center gap-4 text-gray-600">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-neon-blue transition-colors"
            >
              <GitBranch size={20} />
              <span>View on GitHub</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
