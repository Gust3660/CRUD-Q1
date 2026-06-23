export function normalizeText(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function formatMoney(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(value)
}

export function getStockState(stock) {
  if (stock === 0) {
    return {
      label: 'Agotado',
      className: 'bg-rose-50 text-rose-700 before:bg-rose-500',
    }
  }

  if (stock <= 5) {
    return {
      label: 'Stock bajo',
      className: 'bg-orange-50 text-orange-700 before:bg-orange-500',
    }
  }

  return {
    label: 'Disponible',
    className: 'bg-emerald-50 text-emerald-700 before:bg-emerald-500',
  }
}

export function getProductInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase()
}

export function getAvatarGradient(category) {
  const gradients = {
    Tecnología: 'linear-gradient(145deg, #557ce7, #3f5fc2)',
    Oficina: 'linear-gradient(145deg, #9a68df, #7047bd)',
    Hogar: 'linear-gradient(145deg, #e38d51, #c46d31)',
    Accesorios: 'linear-gradient(145deg, #3ab493, #21876b)',
    Otros: 'linear-gradient(145deg, #7b879c, #596477)',
  }

  return gradients[category] ?? gradients.Otros
}
