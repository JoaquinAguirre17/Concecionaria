import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Camera, ChevronLeft, MapPin, MessageCircle } from 'lucide-react'
import Carousel from '../components/Carousel'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

function getInstagramEmbedUrl(postUrl) {
  if (!postUrl) return null

  try {
    const url = new URL(postUrl)
    if (url.hostname !== 'www.instagram.com' && url.hostname !== 'instagram.com') return null

    const parts = url.pathname.split('/').filter(Boolean)
    const supportedType = ['p', 'reel', 'tv'].includes(parts[0])
    if (!supportedType || !parts[1]) return null

    return `https://www.instagram.com/${parts[0]}/${parts[1]}/embed/captioned`
  } catch {
    return null
  }
}

export default function VehicleDetail() {
  const { id } = useParams()
  const [vehicle, setVehicle] = useState(null)

  useEffect(() => {
    fetch(`${API_URL}/api/vehicles/${id}`)
      .then((response) => response.ok ? response.json() : null)
      .then(setVehicle)
  }, [id])

  if (!vehicle) return <main className="loading">Cargando vehículo...</main>

  const whatsapp = `https://wa.me/${vehicle.whatsapp}?text=${encodeURIComponent(
    `Hola, me interesa el ${vehicle.name} publicado en Rodar.`,
  )}`
  const instagramProfileUrl = vehicle.instagramProfileUrl || 'https://www.instagram.com/leorodriguezventas'
  const instagramPostUrl = vehicle.instagramPostUrl
  const instagramEmbedUrl = getInstagramEmbedUrl(instagramPostUrl)
  const location = vehicle.location || 'Villa Dolores - Córdoba'

  return (
    <main className="detail">
      <Link className="back" to="/"><ChevronLeft /> Volver al catálogo</Link>
      <div className="detail-grid">
        <section className="detail-gallery">
          <div className="detail-media">
            <Carousel images={vehicle.images} title={vehicle.name} />
          </div>
          <p className="gallery-caption">Imágenes referenciales · Consultá disponibilidad con Rodar</p>
          {instagramEmbedUrl && (
            <section className="instagram-preview">
              <div className="instagram-preview-heading">
                <div>
                  <p className="eyebrow dark">Desde Instagram</p>
                  <h2>Publicación del vehículo</h2>
                </div>
                <a href={instagramPostUrl} target="_blank" rel="noopener noreferrer">
                  Abrir publicación
                </a>
              </div>
              <iframe
                src={instagramEmbedUrl}
                title={`Publicación de Instagram de ${vehicle.name}`}
                loading="lazy"
                allowtransparency="true"
                allow="encrypted-media"
              />
            </section>
          )}
        </section>
        <div className="detail-info">
          <div className="detail-status">
            <p className="eyebrow dark">{vehicle.type}</p>
            <span>{vehicle.condition}</span>
          </div>
          <h1>{vehicle.name}</h1>
          <div className="detail-price-row">
            <p className="detail-price">{vehicle.price}</p>
            <span>Precio informado</span>
          </div>
          <div className="detail-specs">
            <div><span>Año</span><strong>{vehicle.year}</strong></div>
            <div><span>Kilometraje</span><strong>{vehicle.km}</strong></div>
            <div><span>Transmisión</span><strong>{vehicle.transmission}</strong></div>
            <div><span>Combustible</span><strong>{vehicle.fuel}</strong></div>
          </div>
          <div className="detail-description">
            <h2>Acerca de esta unidad</h2>
            <p className="description">
              {(vehicle.description || '').split(/\r?\n/).map((line, index) => (
                <span key={`${line}-${index}`}>
                  {line || '\u00a0'}
                  {index < (vehicle.description || '').split(/\r?\n/).length - 1 && <br />}
                </span>
              ))}
            </p>
          </div>
          <div className="detail-contact">
            <div className="seller">
              <div className="seller-avatar">{vehicle.seller.initials}</div>
              <div><span>Consultá con</span><strong>{vehicle.seller.name}</strong></div>
            </div>
            <p className="detail-location"><MapPin /> {location}</p>
            <a className="whatsapp" href={whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle /> Consultar por WhatsApp
            </a>
            {instagramPostUrl ? (
              <a className="instagram-link" href={instagramPostUrl} target="_blank" rel="noopener noreferrer">
                <Camera /> Ver publicación en Instagram
              </a>
            ) : (
              <a className="instagram-link" href={instagramProfileUrl} target="_blank" rel="noopener noreferrer">
                <Camera /> Ver perfil de Instagram
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
