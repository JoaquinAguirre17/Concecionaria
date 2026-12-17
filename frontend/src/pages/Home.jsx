import { useEffect, useMemo, useState } from 'react'
import { Camera, ChevronRight, MapPin, MessageCircle, Search, ShieldCheck } from 'lucide-react'
import VehicleCard from '../components/VehicleCard'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function Home() {
  const [vehicles, setVehicles] = useState([])
  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetch(`${API_URL}/api/vehicles`)
      .then((response) => response.json())
      .then(setVehicles)
      .catch(() => setVehicles([]))
  }, [])

  const filtered = useMemo(() => vehicles.filter((vehicle) => (vehicle.status || 'Publicado') !== 'Vendido').filter((vehicle) => {
    const matchesType = filter === 'Todos' || vehicle.type === filter
    const matchesQuery = `${vehicle.name} ${vehicle.type}`.toLowerCase().includes(query.toLowerCase())
    return matchesType && matchesQuery
  }), [vehicles, filter, query])

  return (
    <main>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow"><span /> Villa Dolores - Córdoba</p>
          <h1>Tu próximo vehículo<br />empieza acá.</h1>
          <p className="hero-copy">
            Autos, camionetas y motos seleccionados para cada camino. Encontrá tu próxima experiencia sobre ruedas.
          </p>
          <div className="hero-actions">
            <a className="hero-button" href="#catalogo">
              Ver vehículos <ChevronRight />
            </a>
            <a className="hero-secondary" href="https://wa.me/5493544410053" target="_blank" rel="noopener noreferrer">
              <MessageCircle /> Consultar por WhatsApp
            </a>
          </div>
        </div>
        <div className="hero-stat">
          <strong>RODAR</strong>
          <span>Vehículos que cuentan historias</span>
        </div>
      </section>

      <section className="catalog" id="catalogo">
        <div className="section-heading">
          <div>
            <p className="eyebrow dark">Encontrá tu próxima vuelta</p>
            <h2>Vehículos disponibles</h2>
            <p className="catalog-intro">Un stock seleccionado, para que elijas con confianza y hagas tu próximo camino con Rodar.</p>
          </div>
          <div className="search-box">
            <Search />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar modelo..." />
          </div>
        </div>
        <div className="filters" aria-label="Filtrar por tipo">
          {['Todos', 'Auto', 'Camioneta', 'Moto'].map((item) => (
            <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
        {filtered.length ? (
          <div className="vehicle-grid">
            {filtered.map((vehicle) => <VehicleCard key={vehicle.id} vehicle={vehicle} />)}
          </div>
        ) : (
          <p className="empty">No encontramos vehículos con esos filtros.</p>
        )}
      </section>

      <section className="trust" id="nosotros">
        <div>
          <ShieldCheck />
          <span className="trust-number">01</span>
          <h3>Unidades seleccionadas</h3>
          <p>Opciones reales y detalladas para que puedas tomar una decisión informada.</p>
        </div>
        <div>
          <MapPin />
          <span className="trust-number">02</span>
          <h3>Atención cercana</h3>
          <p>Te asesoramos de forma personalizada desde Villa Dolores, Córdoba.</p>
        </div>
        <div>
          <MessageCircle />
          <span className="trust-number">03</span>
          <h3>Contacto directo</h3>
          <p>Consultá disponibilidad y condiciones por WhatsApp con Leo Rodriguez.</p>
        </div>
      </section>

      <section className="contact-section" id="contacto">
        <div className="contact-heading">
          <p className="eyebrow">Hablemos de tu próximo vehículo</p>
          <h2>Rodar cerca tuyo.</h2>
        </div>
        <div className="contact-actions">
          <a href="https://wa.me/5493544410053" target="_blank" rel="noopener noreferrer">
            <MessageCircle />
            <span><small>WhatsApp</small>3544 410053</span>
          </a>
          <a href="https://www.instagram.com/leorodriguezventas?hvrq=MXI5c2xkMTdnMTkzbA==" target="_blank" rel="noopener noreferrer">
            <Camera />
            <span><small>Instagram</small>@leorodriguezventas</span>
          </a>
          <div>
            <MapPin />
            <span><small>Ubicación</small>Villa Dolores, Córdoba</span>
          </div>
        </div>
      </section>
    </main>
  )
}
