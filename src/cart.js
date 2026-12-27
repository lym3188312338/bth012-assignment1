// Each product has a unique numeric ID. IDs need not match array positions.
export function findProduct(products, productId) {
  for (let i = 0; i < products.length; i++) {
    if (products[i].id === productId) return products[i]
  }
  throw new Error('Product not found.')
}

export function addToCart(products, cart, productId, quantity) {
  const product = findProduct(products, productId)
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Quantity must be a positive integer.')
  }

  // A new product goes at the end. Repeated additions share one entry.
  let pos = cart.length
  let cnt = quantity
  for (let i = 0; i < cart.length; i++) {
    if (cart[i].productId === productId) {
      pos = i
      cnt += cart[i].quantity
      break
    }
  }
  if (cnt > product.quantityAvailable) throw new Error('Not enough stock.')

  // Remove floating-point noise (1007.4999999999999 cents should be 1007.5).
  const cents = product.price * cnt * 100
  const cleanCents = Number(cents.toFixed(8))
  const totalPrice = Math.round(cleanCents) / 100
  cart[pos] = { productId, quantity: cnt, totalPrice }
}

export function calculateTotal(cart) {
  // Each subtotal has already been rounded. Add in cents to avoid floating-point errors.
  let sum = 0
  for (let i = 0; i < cart.length; i++) {
    sum += Math.round(cart[i].totalPrice * 100)
  }
  return sum / 100
}

export function checkout(products, cart) {
  if (cart.length === 0) throw new Error('Cart is empty.')

  // Recheck quantities and merge duplicates at the listed price before changing stock.
  const order = []
  for (let i = 0; i < cart.length; i++) {
    addToCart(products, order, cart[i].productId, cart[i].quantity)
  }

  for (let i = 0; i < order.length; i++) {
    const product = findProduct(products, order[i].productId)
    product.quantityAvailable -= order[i].quantity
  }
  return calculateTotal(order)
}
