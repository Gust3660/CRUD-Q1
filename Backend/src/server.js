import { randomUUID } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import {
  closeDatabase,
  createProduct,
  databasePath,
  deleteProduct,
  findProduct,
  listProducts,
  updateProduct,
} from './database.js'

const app = express()
const port = Number(process.env.PORT) || 3000
const host = process.env.HOST || '0.0.0.0'
const categories = new Set(['Tecnología', 'Oficina', 'Hogar', 'Accesorios', 'Otros'])
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.disable('x-powered-by')
app.use(
  cors(
    allowedOrigins.length
      ? {
          origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
            return callback(new Error('Origen no permitido por CORS'))
          },
        }
      : undefined,
  ),
)
app.use(express.json({ limit: '100kb' }))

function validateProduct(body) {
  const product = {
    name: String(body.name ?? '').trim(),
    category: String(body.category ?? '').trim(),
    price: Number(body.price),
    stock: Number(body.stock),
    sku: String(body.sku ?? '').trim().toUpperCase(),
    description: String(body.description ?? '').trim(),
  }
  const errors = {}

  if (product.name.length < 2 || product.name.length > 60) {
    errors.name = 'El nombre debe tener entre 2 y 60 caracteres.'
  }
  if (!categories.has(product.category)) {
    errors.category = 'Selecciona una categoría válida.'
  }
  if (body.price === '' || body.price == null || !Number.isFinite(product.price) || product.price < 0) {
    errors.price = 'El precio debe ser un número mayor o igual a cero.'
  }
  if (body.stock === '' || body.stock == null || !Number.isInteger(product.stock) || product.stock < 0) {
    errors.stock = 'Las existencias deben ser un entero mayor o igual a cero.'
  }
  if (product.sku.length > 20) {
    errors.sku = 'El SKU no puede superar 20 caracteres.'
  }
  if (product.description.length > 160) {
    errors.description = 'La descripción no puede superar 160 caracteres.'
  }

  return { product, errors, isValid: Object.keys(errors).length === 0 }
}

function handleDatabaseError(error, response) {
  if (error.code?.includes('CONSTRAINT_UNIQUE') || error.message.includes('UNIQUE constraint failed')) {
    return response.status(409).json({
      message: 'El SKU ya pertenece a otro producto.',
      errors: { sku: 'Este SKU ya está registrado.' },
    })
  }

  console.error(error)
  return response.status(500).json({ message: 'Ocurrió un error al acceder a la base de datos.' })
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: 'sqlite' })
})

app.get('/api/products', (_request, response) => {
  response.json(listProducts())
})

app.get('/api/products/:id', (request, response) => {
  const product = findProduct(request.params.id)
  if (!product) return response.status(404).json({ message: 'Producto no encontrado.' })
  return response.json(product)
})

app.post('/api/products', (request, response) => {
  const validation = validateProduct(request.body)
  if (!validation.isValid) {
    return response.status(400).json({ message: 'Revisa los datos enviados.', errors: validation.errors })
  }

  try {
    const product = createProduct({
      id: randomUUID(),
      ...validation.product,
      createdAt: new Date().toISOString(),
    })
    return response.status(201).json(product)
  } catch (error) {
    return handleDatabaseError(error, response)
  }
})

app.put('/api/products/:id', (request, response) => {
  if (!findProduct(request.params.id)) {
    return response.status(404).json({ message: 'Producto no encontrado.' })
  }

  const validation = validateProduct(request.body)
  if (!validation.isValid) {
    return response.status(400).json({ message: 'Revisa los datos enviados.', errors: validation.errors })
  }

  try {
    const product = updateProduct(request.params.id, {
      ...validation.product,
      updatedAt: new Date().toISOString(),
    })
    return response.json(product)
  } catch (error) {
    return handleDatabaseError(error, response)
  }
})

app.delete('/api/products/:id', (request, response) => {
  if (!deleteProduct(request.params.id)) {
    return response.status(404).json({ message: 'Producto no encontrado.' })
  }
  return response.status(204).end()
})

app.use('/api', (_request, response) => {
  response.status(404).json({ message: 'Ruta de API no encontrada.' })
})

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ message: 'El cuerpo JSON no es válido.' })
  }

  console.error(error)
  return response.status(500).json({ message: 'Error interno del servidor.' })
})

const server = app.listen(port, host, () => {
  console.log(`API Stockly: http://localhost:${port}`)
  console.log(`Base de datos: ${databasePath}`)
})

function shutdown() {
  server.close(() => {
    closeDatabase()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
