import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu } from 'lucide-react'

export default function Header() {
  const [open, setOpen] = useState(false)

  const closeMenu = () => setOpen(false)

  return (
    <header className="header">
      <Link className="brand" to="/" aria-label="Rodar inicio">
        <img className="brand-logo" src="/brand/rodar-logo.png" alt="Rodar - Libertad sobre ruedas" />
      </Link>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Abrir menú">
        <Menu />
      </button>
      <nav className={open ? 'nav open' : 'nav'}>
        <Link to="/" onClick={closeMenu}>Inicio</Link>
        <Link to="/#catalogo" onClick={closeMenu}>Vehículos</Link>
        <Link to="/#nosotros" onClick={closeMenu}>Nosotros</Link>
        <Link to="/#contacto" onClick={closeMenu}>Contacto</Link>
        <Link to="/admin" onClick={closeMenu}>Admin</Link>
      </nav>
    </header>
  )
}
