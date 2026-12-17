import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const emptyForm = {
  id: '',
  name: '',
  type: 'Auto',
  condition: 'Usado',
  price: '',
  year: '',
  km: '',
  transmission: '',
  fuel: '',
  whatsapp: '',
  description: '',
  sellerName: '',
  sellerInitials: '',
  location: '',
  instagramProfileUrl: '',
  instagramPostUrl: '',
}

function authHeaders() {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('rodar_admin_token')}`,
  }
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [vehicles, setVehicles] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [imageUrls, setImageUrls] = useState([''])
  const [localFiles, setLocalFiles] = useState([null])

  const token = localStorage.getItem('rodar_admin_token')

  const loadVehicles = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/vehicles`)
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'No se pudieron cargar los vehículos')
      setVehicles(data)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadVehicles()
  }, [token])

  if (!token) return <Navigate to="/admin/login" replace />

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }))

  const editVehicle = (vehicle) => {
    setEditingId(vehicle.id)
    setForm({
      id: vehicle.id || '',
      name: vehicle.name || '',
      type: vehicle.type || 'Auto',
      condition: vehicle.condition || 'Usado',
      price: vehicle.price || '',
      year: vehicle.year || '',
      km: vehicle.km || '',
      transmission: vehicle.transmission || '',
      fuel: vehicle.fuel || '',
      whatsapp: vehicle.whatsapp || '',
      description: vehicle.description || '',
      sellerName: vehicle.seller?.name || '',
      sellerInitials: vehicle.seller?.initials || '',
      location: vehicle.location || '',
      instagramProfileUrl: vehicle.instagramProfileUrl || '',
      instagramPostUrl: vehicle.instagramPostUrl || '',
    })
    setImageUrls((vehicle.images || []).length ? [...vehicle.images] : [''])
    setLocalFiles([null])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setImageUrls([''])
    setLocalFiles([null])
  }

  const updateImageUrl = (index, value) => {
    setImageUrls((current) => current.map((url, urlIndex) => urlIndex === index ? value : url))
  }

  const updateLocalFile = (index, file) => {
    setLocalFiles((current) => current.map((currentFile, fileIndex) => fileIndex === index ? file : currentFile))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    let localImages = []
    try {
      const selectedLocalFiles = localFiles.filter(Boolean)
      if (selectedLocalFiles.length) {
        const formData = new FormData()
        selectedLocalFiles.forEach((file) => formData.append('images', file))
        const uploadResponse = await fetch(`${API_URL}/api/uploads`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
        const uploadData = await uploadResponse.json()
        if (!uploadResponse.ok) throw new Error(uploadData.message || 'No se pudieron subir las imágenes')
        localImages = uploadData.urls
      }
    } catch (requestError) {
      setError(requestError.message)
      return
    }

    const urlImages = imageUrls.map((image) => image.trim()).filter(Boolean)
    const payload = {
      id: form.id || form.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: form.name,
      type: form.type,
      condition: form.condition,
      price: form.price,
      year: form.year,
      km: form.km,
      transmission: form.transmission,
      fuel: form.fuel,
      whatsapp: form.whatsapp,
      description: form.description,
      images: [...urlImages, ...localImages],
      seller: { name: form.sellerName, initials: form.sellerInitials },
      location: form.location,
      instagramProfileUrl: form.instagramProfileUrl,
      instagramPostUrl: form.instagramPostUrl,
    }

    try {
      const response = await fetch(`${API_URL}/api/products${editingId ? `/${encodeURIComponent(editingId)}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'No se pudo guardar el anuncio')
      resetForm()
      await loadVehicles()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const removeVehicle = async (vehicle) => {
    if (!window.confirm(`¿Eliminar "${vehicle.name}"? Esta acción no se puede deshacer.`)) return
    setError('')
    try {
      const response = await fetch(`${API_URL}/api/products/${encodeURIComponent(vehicle.id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.message || 'No se pudo eliminar el anuncio')
      }
      await loadVehicles()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  const logout = () => {
    localStorage.removeItem('rodar_admin_token')
    navigate('/admin/login', { replace: true })
  }

  return (
    <main className="admin-page">
      <div className="admin-topbar">
        <div>
          <p className="eyebrow">Panel privado</p>
          <h1>Anuncios de Rodar</h1>
        </div>
        <button className="admin-secondary" onClick={logout}>Cerrar sesión</button>
      </div>

      {error && <p className="admin-alert">{error}</p>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId ? 'Editar anuncio' : 'Crear anuncio'}</h2>
        <div className="admin-form-grid">
          <label>Nombre<input value={form.name} onChange={(event) => update('name', event.target.value)} required /></label>
          <label>ID / slug<input value={form.id} onChange={(event) => update('id', event.target.value)} placeholder="Se genera desde el nombre" /></label>
          <label>Tipo<select value={form.type} onChange={(event) => update('type', event.target.value)}><option>Auto</option><option>Camioneta</option><option>Moto</option></select></label>
          <label>Condición<select value={form.condition} onChange={(event) => update('condition', event.target.value)}><option>Usado</option><option>0 km</option></select></label>
          <label>Precio en pesos argentinos<input value={form.price} onChange={(event) => update('price', event.target.value)} placeholder="$ 24.900.000" /></label>
          <label>Año<input value={form.year} onChange={(event) => update('year', event.target.value)} /></label>
          <label>Kilometraje<input value={form.km} onChange={(event) => update('km', event.target.value)} /></label>
          <label>Transmisión<input value={form.transmission} onChange={(event) => update('transmission', event.target.value)} /></label>
          <label>Combustible<input value={form.fuel} onChange={(event) => update('fuel', event.target.value)} /></label>
          <label>WhatsApp (solo números)<input value={form.whatsapp} onChange={(event) => update('whatsapp', event.target.value)} /></label>
          <label>Vendedor<input value={form.sellerName} onChange={(event) => update('sellerName', event.target.value)} /></label>
          <label>Iniciales<input value={form.sellerInitials} onChange={(event) => update('sellerInitials', event.target.value)} /></label>
          <label>Ubicación<input value={form.location} onChange={(event) => update('location', event.target.value)} placeholder="Villa Dolores - Córdoba" /></label>
          <label className="admin-full">Perfil de Instagram<input type="url" value={form.instagramProfileUrl} onChange={(event) => update('instagramProfileUrl', event.target.value)} placeholder="https://www.instagram.com/..." /></label>
          <label className="admin-full">Publicación de Instagram (opcional)<input type="url" value={form.instagramPostUrl} onChange={(event) => update('instagramPostUrl', event.target.value)} placeholder="https://www.instagram.com/p/... o /reel/..." /></label>
          <label className="admin-full">Descripción<textarea rows="4" value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
          <fieldset className="image-editor admin-full">
            <legend>Imágenes por URL</legend>
            {imageUrls.map((url, index) => (
              <div className="image-input-row" key={`url-${index}`}>
                <input type="url" value={url} onChange={(event) => updateImageUrl(index, event.target.value)} placeholder="https://..." />
                {imageUrls.length > 1 && (
                  <button type="button" className="icon-button delete" onClick={() => setImageUrls((current) => current.filter((_, urlIndex) => urlIndex !== index))} aria-label={`Eliminar imagen ${index + 1}`}>
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="admin-secondary add-image-button" onClick={() => setImageUrls((current) => [...current, ''])}>
              <Plus /> Agregar imagen
            </button>
          </fieldset>
          <fieldset className="image-editor admin-full">
            <legend>Imágenes locales</legend>
            {localFiles.map((file, index) => (
              <div className="image-input-row" key={`file-${index}`}>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => updateLocalFile(index, event.target.files?.[0] || null)} />
                {file && <span className="selected-file-name">{file.name}</span>}
                {localFiles.length > 1 && (
                  <button type="button" className="icon-button delete" onClick={() => setLocalFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`Eliminar imagen local ${index + 1}`}>
                    <Trash2 />
                  </button>
                )}
              </div>
            ))}
            <button type="button" className="admin-secondary add-image-button" onClick={() => setLocalFiles((current) => [...current, null])}>
              <Plus /> Agregar imagen
            </button>
          </fieldset>
        </div>
        <div className="admin-actions">
          <button type="submit" className="admin-primary">{editingId ? <Pencil /> : <Plus />} {editingId ? 'Guardar cambios' : 'Crear anuncio'}</button>
          {editingId && <button type="button" className="admin-secondary" onClick={resetForm}>Cancelar edición</button>}
        </div>
      </form>

      <section className="admin-list">
        <h2>Vehículos publicados ({vehicles.length})</h2>
        {loading ? <p>Cargando...</p> : (
          <div className="admin-table">
            {vehicles.map((vehicle) => (
              <article key={vehicle.id} className="admin-row">
                {vehicle.images?.[0] && <img src={vehicle.images[0]} alt="" />}
                <div><strong>{vehicle.name}</strong><span>{vehicle.type} · {vehicle.condition}</span></div>
                <p>{vehicle.price}</p>
                <button className="icon-button" onClick={() => editVehicle(vehicle)} aria-label={`Editar ${vehicle.name}`}><Pencil /></button>
                <button className="icon-button delete" onClick={() => removeVehicle(vehicle)} aria-label={`Eliminar ${vehicle.name}`}><Trash2 /></button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
