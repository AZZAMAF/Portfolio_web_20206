import Navbar from './components/Navbar/index.js'
import Hero from './components/Hero/index.js'
import Marquee from './components/Marquee/index.js'
import About from './components/About/index.js'
import Services from './components/Services/index.js'
import Experience from './components/Experience/index.js'
import Portfolio from './components/Portfolio/index.js'
import ContactCTA from './components/ContactCTA/index.js'
import Footer from './components/Footer/index.js'

// Certificates (PRD 6.6) is not in the Figma design yet and has no content;
// add it between Services and Experience once certificates are supplied.

function App() {
  return (
    <div className="w-full overflow-x-clip">
      {/* Skip to main content link for keyboard accessibility */}
      <a href="#main-content" className="absolute -top-full left-4 z-[9999] rounded-card bg-primary px-4 py-2 font-body font-semibold text-bg transition-[top] duration-200 focus:top-4">
        Skip to content
      </a>

      <Navbar />

      <main id="main-content">
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Experience />
        <Portfolio />
        <ContactCTA />
      </main>

      <Footer />
    </div>
  )
}

export default App
