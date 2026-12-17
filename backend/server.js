require('dotenv').config()

const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json({ limit: '2mb' }))

const uploadsDirectory = path.join(__dirname, 'uploads')
fs.mkdirSync(uploadsDirectory, { recursive: true })
app.use('/uploads', express.static(uploadsDirectory))

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDirectory,
    filename: (_request, file, callback) => {
      const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`
      callback(null, uniqueName)
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_request, file, callback) => {
    callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype))
  },
})

const productSchema = new mongoose.Schema({}, { strict: false, timestamps: true, collection: 'products' })
const Product = mongoose.model('Product', productSchema)
const defaultSeller = { name: 'Leo Rodriguez', initials: 'LR' }
const defaultWhatsapp = '5493544410053'

function normalizeProduct(product) {
  const value = product.toObject ? product.toObject() : { ...product }
  return {
    ...value,
    id: value.id || value.slug || value._id?.toString(),
  }
}

function requireDatabase(_request, response, next) {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({
      message: 'MongoDB no está conectado. Completá MONGODB_URI en backend/.env.',
    })
  }
  next()
}

function requireAuth(request, response, next) {
  const authorization = request.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null
  if (!token) return response.status(401).json({ message: 'No autorizado' })

  try {
    request.admin = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    response.status(401).json({ message: 'Sesión inválida o vencida' })
  }
}

app.post('/api/auth/login', (request, response) => {
  const { username, password } = request.body
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASSWORD) {
    return response.status(503).json({ message: 'Configurá ADMIN_USER y ADMIN_PASSWORD en backend/.env.' })
  }
  if (username !== process.env.ADMIN_USER || password !== process.env.ADMIN_PASSWORD) {
    return response.status(401).json({ message: 'Usuario o contraseña incorrectos' })
  }

  const token = jwt.sign({ role: 'admin', username }, process.env.JWT_SECRET, { expiresIn: '8h' })
  response.json({ token, username })
})

app.get('/api/vehicles', requireDatabase, async (_request, response) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 }).lean()
    response.json(products.map(normalizeProduct))
  } catch (error) {
    response.status(500).json({ message: 'No se pudieron obtener los vehículos', error: error.message })
  }
})

app.get('/api/vehicles/:id', requireDatabase, async (request, response) => {
  try {
    let product = await Product.findOne({ id: request.params.id }).lean()
    if (!product && mongoose.isValidObjectId(request.params.id)) {
      product = await Product.findById(request.params.id).lean()
    }
    if (!product) return response.status(404).json({ message: 'Vehículo no encontrado' })
    response.json(normalizeProduct(product))
  } catch (error) {
    response.status(500).json({ message: 'No se pudo obtener el vehículo', error: error.message })
  }
})

app.post('/api/products', requireDatabase, requireAuth, async (request, response) => {
  try {
    const product = await Product.create({
      ...request.body,
      whatsapp: defaultWhatsapp,
      seller: defaultSeller,
    })
    response.status(201).json(normalizeProduct(product))
  } catch (error) {
    response.status(400).json({ message: 'No se pudo crear el anuncio', error: error.message })
  }
})

app.post('/api/uploads', requireAuth, upload.array('images', 10), (request, response) => {
  const baseUrl = `${request.protocol}://${request.get('host')}`
  response.status(201).json({
    urls: (request.files || []).map((file) => `${baseUrl}/uploads/${file.filename}`),
  })
})

app.put('/api/products/:id', requireDatabase, requireAuth, async (request, response) => {
  try {
    const productData = {
      ...request.body,
      whatsapp: defaultWhatsapp,
      seller: defaultSeller,
    }
    let product = await Product.findOneAndUpdate({ id: request.params.id }, productData, { new: true, runValidators: false })
    if (!product && mongoose.isValidObjectId(request.params.id)) {
      product = await Product.findByIdAndUpdate(request.params.id, productData, { new: true, runValidators: false })
    }
    if (!product) return response.status(404).json({ message: 'Vehículo no encontrado' })
    response.json(normalizeProduct(product))
  } catch (error) {
    response.status(400).json({ message: 'No se pudo actualizar el anuncio', error: error.message })
  }
})

app.delete('/api/products/:id', requireDatabase, requireAuth, async (request, response) => {
  try {
    let product = await Product.findOneAndDelete({ id: request.params.id })
    if (!product && mongoose.isValidObjectId(request.params.id)) {
      product = await Product.findByIdAndDelete(request.params.id)
    }
    if (!product) return response.status(404).json({ message: 'Vehículo no encontrado' })
    response.status(204).send()
  } catch (error) {
    response.status(400).json({ message: 'No se pudo eliminar el anuncio', error: error.message })
  }
})

async function start() {
  const mongoUri = process.env.MONGODB_URI?.trim()
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { dbName: process.env.DB_NAME || 'Rodar' })
      console.log(`Conectado a MongoDB (${process.env.DB_NAME || 'Rodar'}/products)`)
    } catch (error) {
      console.error('Error al conectar MongoDB:', error.message)
    }
  } else {
    console.warn('MONGODB_URI vacío. Configuralo en backend/.env.')
  }

  app.listen(port, () => {
    console.log(`Rodar API listening on http://localhost:${port}`)
  })
}

start()
