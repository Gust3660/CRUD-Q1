import { mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const dataDirectory = fileURLToPath(new URL('../data/', import.meta.url))
mkdirSync(dataDirectory, { recursive: true })

export const databasePath = process.env.DB_PATH
  ? resolve(process.env.DB_PATH)
  : join(dataDirectory, 'inventory.sqlite')

const database = new DatabaseSync(databasePath)

database.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
    category TEXT NOT NULL,
    price REAL NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL CHECK (stock >= 0),
    sku TEXT COLLATE NOCASE UNIQUE,
    description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 160),
    created_at TEXT NOT NULL,
    updated_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_products_created_at
    ON products(created_at DESC);
`)

const productColumns = `
  id,
  name,
  category,
  price,
  stock,
  sku,
  description,
  created_at AS createdAt,
  updated_at AS updatedAt
`

const statements = {
  count: database.prepare('SELECT COUNT(*) AS total FROM products'),
  list: database.prepare(`SELECT ${productColumns} FROM products ORDER BY created_at DESC`),
  find: database.prepare(`SELECT ${productColumns} FROM products WHERE id = ?`),
  create: database.prepare(`
    INSERT INTO products (
      id, name, category, price, stock, sku, description, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    RETURNING ${productColumns}
  `),
  update: database.prepare(`
    UPDATE products
    SET name = ?, category = ?, price = ?, stock = ?, sku = ?,
        description = ?, updated_at = ?
    WHERE id = ?
    RETURNING ${productColumns}
  `),
  delete: database.prepare('DELETE FROM products WHERE id = ?'),
}

function mapProduct(row) {
  if (!row) return null

  return {
    ...row,
    price: Number(row.price),
    stock: Number(row.stock),
    sku: row.sku ?? '',
    updatedAt: row.updatedAt ?? null,
  }
}

const initialProducts = [
  ['demo-1', 'Teclado mecánico', 'Tecnología', 1299.9, 12, 'TEC-001', 'Teclado compacto con iluminación y switches mecánicos.', '2026-01-10T10:00:00.000Z'],
  ['demo-2', 'Lámpara de escritorio', 'Oficina', 489, 4, 'OFI-014', 'Lámpara LED regulable con brazo flexible.', '2026-01-11T10:00:00.000Z'],
  ['demo-3', 'Audífonos inalámbricos', 'Accesorios', 899.5, 8, 'ACC-022', 'Audífonos Bluetooth con estuche de carga.', '2026-01-12T10:00:00.000Z'],
  ['demo-4', 'Organizador modular', 'Hogar', 349, 0, 'HOG-008', 'Organizador apilable para espacios pequeños.', '2026-01-13T10:00:00.000Z'],
]

function seedDatabase() {
  const { total } = statements.count.get()
  if (Number(total) > 0) return

  database.exec('BEGIN')
  try {
    for (const product of initialProducts) {
      statements.create.get(...product)
    }
    database.exec('COMMIT')
  } catch (error) {
    database.exec('ROLLBACK')
    throw error
  }
}

seedDatabase()

export function listProducts() {
  return statements.list.all().map(mapProduct)
}

export function findProduct(id) {
  return mapProduct(statements.find.get(id))
}

export function createProduct(product) {
  return mapProduct(
    statements.create.get(
      product.id,
      product.name,
      product.category,
      product.price,
      product.stock,
      product.sku || null,
      product.description,
      product.createdAt,
    ),
  )
}

export function updateProduct(id, product) {
  return mapProduct(
    statements.update.get(
      product.name,
      product.category,
      product.price,
      product.stock,
      product.sku || null,
      product.description,
      product.updatedAt,
      id,
    ),
  )
}

export function deleteProduct(id) {
  return Number(statements.delete.run(id).changes) > 0
}

export function closeDatabase() {
  database.close()
}
