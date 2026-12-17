import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (localStorage.getItem('rodar_admin_token')) return <Navigate to="/admin" replace />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'No se pudo iniciar sesión')
      localStorage.setItem('rodar_admin_token', data.token)
      navigate('/admin', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <main className="admin-login">
      <form className="login-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Acceso privado</p>
        <h1>Administración Rodar</h1>
        <label>
          Usuario
          <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
        </label>
        <label>
          Contraseña
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="admin-primary">Ingresar</button>
      </form>
    </main>
  )
}
