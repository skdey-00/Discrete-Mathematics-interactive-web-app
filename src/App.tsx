import { useEffect } from 'react'
import ParticleBackground from './components/ParticleBackground'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import GraphPlayground from './components/GraphPlayground'
import AlgorithmStepper from './components/AlgorithmStepper'
import LogicGateBuilder from './components/LogicGateBuilder'
import TheoryCards from './components/TheoryCards'
import About from './components/About'
import Footer from './components/Footer'

function App() {
  useEffect(() => {
    // Scroll reveal animation
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.scroll-reveal').forEach((el) => {
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-dark-bg">
      <ParticleBackground />
      <Navbar />

      <main>
        <Hero />
        <GraphPlayground />
        <AlgorithmStepper />
        <LogicGateBuilder />
        <TheoryCards />
        <About />
      </main>

      <Footer />
    </div>
  )
}

export default App
