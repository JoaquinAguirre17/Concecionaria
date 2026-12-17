import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Carousel from './Carousel'

export default function VehicleCard({ vehicle }) {
  return (
    <article className="vehicle-card">
      <div className="card-media">
        <Carousel images={vehicle.images} title={vehicle.name} />
        <span className={`condition ${vehicle.condition.toLowerCase() === 'usado' ? 'used' : ''}`}>
          {vehicle.condition}
        </span>
      </div>
      <div className="card-body">
        <div className="card-title">
          <p className="vehicle-type">{vehicle.type}</p>
          <h3>{vehicle.name}</h3>
        </div>
        <div className="card-price-row">
          <p className="price">{vehicle.price}</p>
          <span>Consultar financiación</span>
        </div>
        <div className="specs">
          <div><small>Año</small><strong>{vehicle.year}</strong></div>
          <div><small>Kilometraje</small><strong>{vehicle.km}</strong></div>
          <div><small>Transmisión</small><strong>{vehicle.transmission}</strong></div>
        </div>
        <Link className="details-button" to={`/vehiculo/${vehicle.id}`}>
          <span>Ver vehículo</span>
          <i><ChevronRight /></i>
        </Link>
      </div>
    </article>
  )
}
