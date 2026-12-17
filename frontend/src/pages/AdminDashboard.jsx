import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CarFront, LayoutDashboard, LogOut, Pencil, Plus, PlusCircle, Search, Trash2 } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

const emptyForm = {
  id: '',
  name: '',
  type: 'Auto',
  condition: 'Usado',
  status: 'Publicado',
  price: '',
  year: '',
  km: '',
  transmission: '',
  fuel: '',
  description: '',
  location: 'Villa Dolores - Córdoba',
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
  const [activeView, setActiveView] = useState('overview')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Todos')
  const [conditionFilter, setConditionFilter] = useState('Todos')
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

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm)
    setImageUrls([''])
    setLocalFiles([null])
  }

  const openCreate = () => {
    resetForm()
    setActiveView('create')
  }

  const editVehicle = (vehicle) => {
    setEditingId(vehicle.id)
    setForm({
      id: vehicle.id || '',
      name: vehicle.name || '',
      type: vehicle.type || 'Auto',
      condition: vehicle.condition || 'Usado',
      status: vehicle.status || 'Publicado',
      price: vehicle.price || '',
      year: vehicle.year || '',
      km: vehicle.km || '',
      transmission: vehicle.transmission || '',
      fuel: vehicle.fuel || '',
      description: vehicle.description || '',
      location: vehicle.location || 'Villa Dolores - Córdoba',
      instagramProfileUrl: vehicle.instagramProfileUrl || '',
      instagramPostUrl: vehicle.instagramPostUrl || '',
    })
    setImageUrls((vehicle.images || []).length ? [...vehicle.images] : [''])
    setLocalFiles([null])
    setActiveView('create')
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

    const payload = {
      id: form.id || form.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, ''),
      name: form.name,
      type: form.type,
      condition: form.condition,
      status: form.status,
      price: form.price,
      year: form.year,
      km: form.km,
      transmission: form.transmission,
      fuel: form.fuel,
      whatsapp: '5493544410053',
      description: form.description,
      images: [...imageUrls.map((image) => image.trim()).filter(Boolean), ...localImages],
      seller: { name: 'Leo Rodriguez', initials: 'LR' },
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
      setActiveView('inventory')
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

  const filteredVehicles = useMemo(() => vehicles.filter((vehicle) => {
    const matchesSearch = vehicle.name?.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'Todos' || vehicle.type === categoryFilter
    const matchesCondition = conditionFilter === 'Todos' || vehicle.condition === conditionFilter
    return matchesSearch && matchesCategory && matchesCondition
  }), [vehicles, search, categoryFilter, conditionFilter])

  const publishedCount = vehicles.filter((vehicle) => (vehicle.status || 'Publicado') !== 'Vendido').length
  const usedCount = vehicles.filter((vehicle) => vehicle.condition === 'Usado').length
  const newCount = vehicles.filter((vehicle) => vehicle.condition === '0 km').length
  const soldCount = vehicles.filter((vehicle) => vehicle.status === 'Vendido').length

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <img src="/brand/rodar-logo.png" alt="Rodar" />
        </div>
        <nav>
          <button className={activeView === 'overview' ? 'active' : ''} onClick={() => setActiveView('overview')}><LayoutDashboard /> Resumen</button>
          <button className={activeView === 'create' ? 'active' : ''} onClick={openCreate}><PlusCircle /> Crear publicación</button>
          <button className={activeView === 'inventory' ? 'active' : ''} onClick={() => setActiveView('inventory')}><CarFront /> Vehículos publicados</button>
        </nav>
        <button className="admin-sidebar-logout" onClick={logout}><LogOut /> Cerrar sesión</button>
      </aside>

      <section className="admin-workspace">
        <header className="admin-workspace-header">
          <div>
            <p>Administración Rodar</p>
            <h1>{activeView === 'overview' ? 'Resumen' : activeView === 'create' ? (editingId ? 'Editar publicación' : 'Crear publicación') : 'Vehículos publicados'}</h1>
          </div>
        </header>

        {error && <p className="admin-alert">{error}</p>}

        {activeView === 'overview' && (
          <div className="admin-overview">
            <div className="admin-stat-grid">
              <article><span>Total activos</span><strong>{publishedCount}</strong></article>
              <article><span>0 km</span><strong>{newCount}</strong></article>
              <article><span>Usados</span><strong>{usedCount}</strong></article>
              <article><span>Vendidos</span><strong>{soldCount}</strong></article>
            </div>
            <div className="admin-overview-actions">
              <div><p>Acción rápida</p><h2>¿Tenés un vehículo nuevo para publicar?</h2></div>
              <button className="admin-primary" onClick={openCreate}><Plus /> Crear publicación</button>
            </div>
          </div>
        )}

        {activeView === 'create' && (
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-form-heading">
              <div><p>{editingId ? 'Modificando publicación' : 'Nueva publicación'}</p><h2>{editingId ? 'Editar anuncio' : 'Crear anuncio'}</h2></div>
              <span>{editingId ? 'Modo edición' : 'Borrador'}</span>
            </div>
            <div className="admin-form-grid">
              <label>Nombre<input value={form.name} onChange={(event) => update('name', event.target.value)} required /></label>
              <label>ID / slug<input value={form.id} onChange={(event) => update('id', event.target.value)} placeholder="Se genera desde el nombre" /></label>
              <label>Tipo<select value={form.type} onChange={(event) => update('type', event.target.value)}><option>Auto</option><option>Camioneta</option><option>Moto</option></select></label>
              <label>Condición<select value={form.condition} onChange={(event) => update('condition', event.target.value)}><option>Usado</option><option>0 km</option></select></label>
              <label>Estado<select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Publicado</option><option>Reservado</option><option>Vendido</option></select></label>
              <label>Precio en pesos argentinos<input value={form.price} onChange={(event) => update('price', event.target.value)} placeholder="$ 24.900.000" /></label>
              <label>Año<input value={form.year} onChange={(event) => update('year', event.target.value)} /></label>
              <label>Kilometraje<input value={form.km} onChange={(event) => update('km', event.target.value)} /></label>
              <label>Transmisión<input value={form.transmission} onChange={(event) => update('transmission', event.target.value)} /></label>
              <label>Combustible<input value={form.fuel} onChange={(event) => update('fuel', event.target.value)} /></label>
              <label>Ubicación<input value={form.location} onChange={(event) => update('location', event.target.value)} /></label>
              <label className="admin-full">Perfil de Instagram<input type="url" value={form.instagramProfileUrl} onChange={(event) => update('instagramProfileUrl', event.target.value)} /></label>
              <label className="admin-full">Publicación de Instagram (opcional)<input type="url" value={form.instagramPostUrl} onChange={(event) => update('instagramPostUrl', event.target.value)} /></label>
              <label className="admin-full">Descripción<textarea rows="5" value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
              <fieldset className="image-editor admin-full">
                <legend>Imágenes por URL</legend>
                {imageUrls.map((url, index) => (
                  <div className="image-input-row" key={`url-${index}`}>
                    <input type="url" value={url} onChange={(event) => updateImageUrl(index, event.target.value)} placeholder="https://..." />
                    {imageUrls.length > 1 && <button type="button" className="icon-button delete" onClick={() => setImageUrls((current) => current.filter((_, i) => i !== index))}><Trash2 /></button>}
                  </div>
                ))}
                <button type="button" className="admin-secondary add-image-button" onClick={() => setImageUrls((current) => [...current, ''])}><Plus /> Agregar imagen</button>
              </fieldset>
              <fieldset className="image-editor admin-full">
                <legend>Imágenes locales</legend>
                {localFiles.map((file, index) => (
                  <div className="image-input-row" key={`file-${index}`}>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => updateLocalFile(index, event.target.files?.[0] || null)} />
                    {file && <span className="selected-file-name">{file.name}</span>}
                    {localFiles.length > 1 && <button type="button" className="icon-button delete" onClick={() => setLocalFiles((current) => current.filter((_, i) => i !== index))}><Trash2 /></button>}
                  </div>
                ))}
                <button type="button" className="admin-secondary add-image-button" onClick={() => setLocalFiles((current) => [...current, null])}><Plus /> Agregar imagen</button>
              </fieldset>
            </div>
            <div className="admin-actions">
              <button type="submit" className="admin-primary">{editingId ? <Pencil /> : <Plus />} {editingId ? 'Guardar cambios' : 'Crear anuncio'}</button>
              {editingId && <button type="button" className="admin-secondary" onClick={resetForm}>Cancelar edición</button>}
            </div>
          </form>
        )}

        {activeView === 'inventory' && (
          <section className="admin-list">
            <div className="admin-inventory-tools">
              <div className="admin-search"><Search /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre..." /></div>
              <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>Todos</option><option>Auto</option><option>Camioneta</option><option>Moto</option></select>
              <select value={conditionFilter} onChange={(event) => setConditionFilter(event.target.value)}><option>Todos</option><option>0 km</option><option>Usado</option></select>
              <button className="admin-primary" onClick={openCreate}><Plus /> Nuevo</button>
            </div>
            <div className="admin-list-heading"><div><p>Inventario</p><h2>Vehículos publicados</h2></div><span>{filteredVehicles.length}</span></div>
            {loading ? <p>Cargando...</p> : (
              <div className="admin-table">
                {filteredVehicles.map((vehicle) => (
                  <article key={vehicle.id} className="admin-row">
                    {vehicle.images?.[0] ? <img src={vehicle.images[0]} alt="" /> : <div className="admin-row-placeholder"><CarFront /></div>}
                    <div><strong>{vehicle.name}</strong><span>{vehicle.type} · {vehicle.condition}</span></div>
                    <p>{vehicle.price}</p>
                    <span className={`admin-status ${(vehicle.status || 'Publicado').toLowerCase()}`}>{vehicle.status || 'Publicado'}</span>
                    <button className="icon-button" onClick={() => editVehicle(vehicle)} aria-label={`Editar ${vehicle.name}`}><Pencil /></button>
                    <button className="icon-button delete" onClick={() => removeVehicle(vehicle)} aria-label={`Eliminar ${vehicle.name}`}><Trash2 /></button>
                  </article>
                ))}
                {!filteredVehicles.length && <p className="admin-empty">No se encontraron vehículos con esos filtros.</p>}
              </div>
            )}
          </section>
        )}
      </section>
    </main>
  )
}
