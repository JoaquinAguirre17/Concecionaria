import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Carousel({ images, title }) {
  const [index, setIndex] = useState(0)
  const move = (step) => setIndex((current) => (current + step + images.length) % images.length)

  return (
    <div className="carousel">
      <img src={images[index]} alt={`${title} - foto ${index + 1}`} />
      {images.length > 1 && (
        <>
          <button className="carousel-arrow left" onClick={() => move(-1)} aria-label="Foto anterior">
            <ChevronLeft />
          </button>
          <button className="carousel-arrow right" onClick={() => move(1)} aria-label="Foto siguiente">
            <ChevronRight />
          </button>
          <div className="carousel-dots">
            {images.map((_, dotIndex) => (
              <button
                key={dotIndex}
                className={dotIndex === index ? 'active' : ''}
                onClick={() => setIndex(dotIndex)}
                aria-label={`Ir a foto ${dotIndex + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
