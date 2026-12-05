import { useMemo, useRef, useState } from 'react'
import { LOGO_DATA_URI, HERO_DATA_URI, CARS } from './cheziyanDemo/assets.js'
import './cheziyanDemo/CheziyanCarsDemo.css'

// Verbatim React port of Cheziyan-Cars-Updated.html — a standalone front-end
// demonstration page, not wired to any tenant/backend. Markup/CSS/content are
// copied as-is; only the imperative DOM-scripting is reimplemented with hooks,
// and all CSS selectors are scoped under .cheziyan-demo so nothing leaks into
// the rest of the app.
export default function CheziyanCarsDemo() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showSaved, setShowSaved] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [favorites, setFavorites] = useState(() => new Set())
  const [modal, setModal] = useState({ title: '', desc: '' })
  const dialogRef = useRef(null)

  const scrollTo = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const matches = useMemo(() => {
    return CARS.filter((c, i) => {
      const gateOpen = showAll || i < 3 || category || search || showSaved
      if (!gateOpen) return false
      if (!c.name.toLowerCase().includes(search.toLowerCase())) return false
      if (category && c.type !== category) return false
      if (showSaved && !favorites.has(i)) return false
      return true
    })
  }, [search, category, showSaved, showAll, favorites])

  const toggleFavorite = (i) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  const openModal = (title, desc) => {
    setModal({ title, desc })
    dialogRef.current?.showModal()
  }

  const showDetails = (i) => {
    openModal(
      CARS[i].name,
      `${CARS[i].desc}. This is an illustrative listing; actual availability, specifications and pricing are not provided.`
    )
  }

  const handleSaved = () => setShowSaved((v) => !v)

  const handleViewAll = () => {
    setShowAll(true)
    setShowSaved(false)
    setSearch('')
    setCategory('')
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    openModal(
      'Request preview',
      'Your form has been validated. No request was sent because this demonstration is not connected to a booking or enquiry system.'
    )
  }

  return (
    <div className="cheziyan-demo">
      <header>
        <a className="logo" href="#home" onClick={scrollTo('home')}>
          <img src={LOGO_DATA_URI} alt="Cheziyan Cars logo" />
          <span className="brand-name">Cheziyan Cars</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#home" onClick={scrollTo('home')}>Home</a>
          <a href="#cars" onClick={scrollTo('cars')}>Buy Cars</a>
          <a href="#sell" onClick={scrollTo('sell')}>Sell Car</a>
          <a href="#service" onClick={scrollTo('service')}>Service</a>
        </nav>
        <a className="btn outline" href="#service" onClick={scrollTo('service')}>Get in touch ↗</a>
      </header>

      <main id="home">
        <div className="hero">
          <div className="copy">
            <div className="eyebrow">Buy · Sell · Service</div>
            <h1>
              Your Journey. <span>Our Expertise.</span>
            </h1>
            <p>
              From finding your perfect car to selling your current vehicle and keeping it in peak condition,
              Cheziyan Cars brings all your automotive needs together in one place.
            </p>
            <div className="actions">
              <a className="btn" href="#cars" onClick={scrollTo('cars')}>Explore Cars →</a>
              <a className="btn outline" href="#service" onClick={scrollTo('service')}>Book a Service</a>
            </div>
          </div>
          <div className="stage">
            <img src={HERO_DATA_URI} alt="Classic black BMW on a circular showroom platform" />
          </div>
        </div>

        <div className="trust">
          <div>
            <b>◇</b>
            <span>
              Verified Listings
              <small>Find your next car</small>
            </span>
          </div>
          <div>
            <b>⚒</b>
            <span>
              Certified Technicians
              <small>Service and support</small>
            </span>
          </div>
          <div>
            <b>▱</b>
            <span>
              Multiple Car Categories
              <small>Discover your options</small>
            </span>
          </div>
          <div>
            <b>◎</b>
            <span>
              Transparent Pricing
              <small>Know your costs</small>
            </span>
          </div>
        </div>

        <section id="cars">
          <div className="sectionhead">
            <div className="eyebrow">Our Collection</div>
            <h2>Explore Our Cars</h2>
            <p>Discover a curated selection, from high-performance sports cars to timeless classics.</p>
            <small>Illustrative collection · sample models, not live inventory</small>
          </div>

          <div className="filters">
            <input
              aria-label="Search cars"
              placeholder="Search cars…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Car category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              <option>Sports</option>
              <option>Classic</option>
            </select>
            <button type="button" className="outline" onClick={handleSaved}>
              {showSaved ? '♥ Showing saved' : '♡ Saved cars'}
            </button>
          </div>

          <div className="cards">
            {matches.length === 0 ? (
              <p>No matching cars.</p>
            ) : (
              matches.map((c) => {
                const i = CARS.indexOf(c)
                const isFav = favorites.has(i)
                return (
                  <article key={c.name} className={`card ${c.featured ? 'featured' : ''}`}>
                    <span className="tag">{c.featured ? '★ Featured' : c.type}</span>
                    <button
                      type="button"
                      className={`favorite ${isFav ? 'on' : ''}`}
                      aria-label="Toggle saved car"
                      aria-pressed={isFav}
                      onClick={() => toggleFavorite(i)}
                    >
                      {isFav ? '♥' : '♡'}
                    </button>
                    <img src={c.image} alt={c.desc} />
                    <div className="info">
                      <h3>{c.name}</h3>
                      <p>{c.desc} · Sample listing</p>
                      <button
                        type="button"
                        className={c.featured ? '' : 'outline'}
                        onClick={() => showDetails(i)}
                      >
                        View Car →
                      </button>
                    </div>
                  </article>
                )
              })
            )}
          </div>

          <div className="actions" style={{ marginTop: 32 }}>
            <button type="button" className="outline" onClick={handleViewAll}>View All Cars →</button>
          </div>
        </section>

        <section className="split">
          <div className="panel" id="sell">
            <div className="eyebrow">Sell your car</div>
            <h2>Ready for your next move?</h2>
            <p>Tell us about your vehicle to request a valuation.</p>
            <form onSubmit={handleFormSubmit}>
              <label>
                Name
                <input required autoComplete="name" />
              </label>
              <label>
                Car make and model
                <input required />
              </label>
              <label>
                Phone number
                <input required type="tel" autoComplete="tel" />
              </label>
              <button type="submit">Request valuation →</button>
            </form>
          </div>
          <div className="panel" id="service">
            <div className="eyebrow">Expert car care</div>
            <h2>Drive with confidence.</h2>
            <p>Choose your service and preferred date.</p>
            <form onSubmit={handleFormSubmit}>
              <label>
                Name
                <input required autoComplete="name" />
              </label>
              <label>
                Phone number
                <input required type="tel" autoComplete="tel" />
              </label>
              <label>
                Service
                <select>
                  <option>General service</option>
                  <option>Inspection</option>
                  <option>Repairs</option>
                </select>
              </label>
              <label>
                Preferred date
                <input required type="date" />
              </label>
              <button type="submit">Book a Service →</button>
            </form>
          </div>
        </section>
      </main>

      <footer>Cheziyan Cars · Your automotive partner · Front-end demonstration</footer>

      <dialog ref={dialogRef}>
        <h2>{modal.title}</h2>
        <p>{modal.desc}</p>
        <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
      </dialog>
    </div>
  )
}
