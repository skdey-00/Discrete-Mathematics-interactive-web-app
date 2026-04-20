import { motion } from 'framer-motion'
import { Heart, GitBranch } from 'lucide-react'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="py-8 px-4 border-t border-white/10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center gap-2 text-gray-500 text-sm"
          >
            <span>Built with</span>
            <Heart size={16} className="text-neon-pink fill-neon-pink" />
            <span>for Discrete Mathematics</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="flex items-center gap-6 text-sm text-gray-500"
          >
            <span>© {currentYear}</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-neon-blue transition-colors"
            >
              <GitBranch size={16} />
              <span>GitHub</span>
            </a>
          </motion.div>
        </div>
      </div>
    </footer>
  )
}
