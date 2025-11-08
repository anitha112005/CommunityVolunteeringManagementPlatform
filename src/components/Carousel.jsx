import React, { useState, useEffect } from 'react'
import image1LC from '../assets/image1LC.png'
import image2LC from '../assets/image2LC.png'
import image3LC from '../assets/image3LC.png'
import image4LC from '../assets/image4LC.png'

const slides = [
  { id: 1, src: image1LC, alt: 'Volunteer scanning a QR check-in code at campus event' },
  { id: 2, src: image2LC, alt: 'Community food distribution outreach' },
  { id: 3, src: image3LC, alt: 'Team organizing supplies for community camp' },
  { id: 4, src: image4LC, alt: 'Volunteers guiding seniors through digital literacy session' }
]

export default function Carousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 3500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="carousel">
      {slides.map((s, i) => (
        <img
          key={s.id}
          src={s.src}
          alt={s.alt}
          className={"carousel-slide " + (i === index ? 'active' : '')}
        />
      ))}
      <div className="carousel-dots">
        {slides.map((_, i) => (
          <button key={i} className={i === index ? 'dot active' : 'dot'} onClick={() => setIndex(i)} />
        ))}
      </div>
    </div>
  )
}
