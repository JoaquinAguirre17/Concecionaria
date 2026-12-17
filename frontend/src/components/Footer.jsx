export default function Footer() {
  return (
    <footer>
      <div className="footer-brand">
        <img src="/brand/rodar-logo.png" alt="Rodar - Libertad sobre ruedas" />
      </div>
      <p>Leo Rodriguez · Villa Dolores, Córdoba</p>
      <p>© {new Date().getFullYear()} Rodar · Todos los derechos reservados</p>
    </footer>
  )
}
