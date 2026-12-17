require('dotenv').config()

const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({}, { strict: false, timestamps: true, collection: 'products' })
const Product = mongoose.model('SeedProduct', productSchema)

const imageSets = [
  ['https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1553440569-bcc63803a83d?auto=format&fit=crop&w=1200&q=85'],
  ['https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85'],
  ['https://images.unsplash.com/photo-1559416523-140ddc3d238d?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85'],
  ['https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=85', 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=85'],
]

const vehicles = [
  ['vw-t-cross-2023', 'Volkswagen T-Cross 2023', 'Camioneta', 'Usado', '$ 28.500.000', '2023', '32.000 km', 'Automática', 'Nafta', 0],
  ['toyota-corolla-2025', 'Toyota Corolla 2025', 'Auto', '0 km', '$ 38.500.000', '2025', '0 km', 'CVT', 'Nafta', 1],
  ['ford-ranger-2024', 'Ford Ranger 2024', 'Camioneta', 'Usado', '$ 55.900.000', '2024', '18.500 km', 'Automática', 'Diésel', 2],
  ['bmw-r-1250-gs', 'BMW R 1250 GS', 'Moto', 'Usado', '$ 29.900.000', '2022', '14.200 km', 'Manual', 'Nafta', 3],
  ['peugeot-208-2024', 'Peugeot 208 2024', 'Auto', '0 km', '$ 22.500.000', '2024', '0 km', 'Manual', 'Nafta', 1],
  ['ducati-monster-2023', 'Ducati Monster 2023', 'Moto', 'Usado', '$ 24.900.000', '2023', '9.800 km', 'Manual', 'Nafta', 3],
  ['jeep-renegade-2023', 'Jeep Renegade 2023', 'Camioneta', 'Usado', '$ 32.000.000', '2023', '41.200 km', 'Automática', 'Nafta', 0],
  ['chevrolet-onix-2025', 'Chevrolet Onix 2025', 'Auto', '0 km', '$ 21.800.000', '2025', '0 km', 'Manual', 'Nafta', 1],
  ['toyota-hilux-2022', 'Toyota Hilux SRX 2022', 'Camioneta', 'Usado', '$ 58.300.000', '2022', '55.700 km', 'Automática', 'Diésel', 2],
  ['honda-xr-190', 'Honda XR 190L', 'Moto', '0 km', '$ 4.900.000', '2025', '0 km', 'Manual', 'Nafta', 3],
  ['fiat-cronos-2024', 'Fiat Cronos 2024', 'Auto', 'Usado', '$ 19.500.000', '2024', '22.100 km', 'Automática', 'Nafta', 1],
  ['yamaha-fz-25', 'Yamaha FZ 25', 'Moto', 'Usado', '$ 6.800.000', '2023', '12.400 km', 'Manual', 'Nafta', 3],
]

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME || 'Rodar' })
  for (const [id, name, type, condition, price, year, km, transmission, fuel, imageIndex] of vehicles) {
    await Product.updateOne(
      { id },
      {
        $set: {
          id, name, type, condition, price, year, km, transmission, fuel,
          whatsapp: '5493544410053',
          description: `${name}: unidad seleccionada por Rodar, con atención personalizada y documentación disponible para su consulta.`,
          images: imageSets[imageIndex],
          seller: { name: 'Leo Rodriguez', initials: 'LR' },
          location: 'Villa Dolores - Córdoba',
          instagramProfileUrl: 'https://www.instagram.com/leorodriguezventas?hvrq=MXI5c2xkMTdnMTkzbA==',
        },
      },
      { upsert: true },
    )
  }
  await mongoose.disconnect()
  console.log(`Sembrados ${vehicles.length} vehículos en Rodar/products`)
}

seed().catch((error) => {
  console.error('Error al sembrar vehículos:', error.message)
  process.exitCode = 1
})
