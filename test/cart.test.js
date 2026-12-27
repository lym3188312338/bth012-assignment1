import { beforeEach, describe, it, expect } from 'vitest'
import { addToCart, calculateTotal, checkout, findProduct } from '../src/cart.js'

const invalidQuantities = [0, -1, 1.5, NaN, Infinity, -Infinity, '2']
let products, cart

beforeEach(() => {
  products = [
    { id: 1, name: 'Apple', description: 'Red apple', price: 2.5, quantityAvailable: 5 },
    { id: 3, name: 'Milk', description: '1 litre', price: 4, quantityAvailable: 3 },
    { id: 5, name: 'Bread', description: 'Whole wheat', price: 3, quantityAvailable: 0 }
  ]
  cart = []
})

describe('findProduct', () => {
  it('looks up the ID even when IDs are not consecutive', () => {
    expect(findProduct(products, 3)).toBe(products[1])
    expect(() => findProduct(products, 2)).toThrow('Product not found')
  })
})

describe('addToCart', () => {
  it('adds a product without changing its stock', () => {
    addToCart(products, cart, 1, 2)

    expect(cart).toEqual([{ productId: 1, quantity: 2, totalPrice: 5 }])
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('merges repeated additions and keeps different products separate', () => {
    addToCart(products, cart, 1, 2)
    addToCart(products, cart, 3, 1)
    addToCart(products, cart, 1, 1)

    expect(cart).toEqual([
      { productId: 1, quantity: 3, totalPrice: 7.5 },
      { productId: 3, quantity: 1, totalPrice: 4 }
    ])
  })

  it('rejects an unknown ID without changing the cart', () => {
    expect(() => addToCart(products, cart, 2, 1)).toThrow('Product not found')
    expect(cart).toEqual([])
  })

  it.each(invalidQuantities)('rejects quantity %o', quantity => {
    expect(() => addToCart(products, cart, 1, quantity)).toThrow('positive integer')
    expect(cart).toEqual([])
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('rejects a product that is out of stock', () => {
    expect(() => addToCart(products, cart, 5, 1)).toThrow('Not enough stock')
    expect(cart).toEqual([])
  })

  it('rejects a single order larger than the available stock', () => {
    expect(() => addToCart(products, cart, 1, 6)).toThrow('Not enough stock')
    expect(cart).toEqual([])
  })

  it('keeps the original entry if the combined quantity exceeds stock', () => {
    addToCart(products, cart, 1, 3)
    expect(() => addToCart(products, cart, 1, 3)).toThrow('Not enough stock')
    expect(cart).toEqual([{ productId: 1, quantity: 3, totalPrice: 7.5 }])
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('accepts a combined quantity equal to the stock', () => {
    addToCart(products, cart, 1, 3)
    addToCart(products, cart, 1, 2)
    expect(cart[0]).toEqual({ productId: 1, quantity: 5, totalPrice: 12.5 })
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('rounds the subtotal after multiplying by the combined quantity', () => {
    products[0].price = 1.235
    addToCart(products, cart, 1, 1)
    expect(cart[0].totalPrice).toBe(1.24)
    addToCart(products, cart, 1, 1)
    expect(cart[0].totalPrice).toBe(2.47)
  })

  it('rounds a half cent up', () => {
    products[0].price = 10.075
    addToCart(products, cart, 1, 1)
    expect(cart[0].totalPrice).toBe(10.08)
  })

  it('keeps the full unit price until the subtotal is calculated', () => {
    products[0].price = 1.2349
    addToCart(products, cart, 1, 1)
    expect(cart[0].totalPrice).toBe(1.23)
    addToCart(products, cart, 1, 2)
    expect(cart[0].totalPrice).toBe(3.70)
  })
})

describe('calculateTotal', () => {
  it('returns zero for an empty cart', () => {
    expect(calculateTotal(cart)).toBe(0)
  })

  it('returns the subtotal for one entry', () => {
    cart.push({ productId: 1, quantity: 2, totalPrice: 5 })
    expect(calculateTotal(cart)).toBe(5)
  })

  it('adds subtotals to two decimal places without changing the cart', () => {
    cart.push({ productId: 1, quantity: 1, totalPrice: 0.1 })
    cart.push({ productId: 3, quantity: 2, totalPrice: 0.2 })
    const before = cart.map(item => ({ ...item }))

    expect(calculateTotal(cart)).toBe(0.3)
    expect(cart).toEqual(before)
  })
})

describe('checkout', () => {
  it('rejects an empty cart without changing stock', () => {
    const before = products.map(product => ({ ...product }))
    expect(() => checkout(products, cart)).toThrow('Cart is empty')
    expect(products).toEqual(before)
  })

  it.each(invalidQuantities)('rejects quantity %o before deducting any stock', quantity => {
    cart.push({ productId: 1, quantity: 2, totalPrice: 5 })
    cart.push({ productId: 3, quantity, totalPrice: 4 })

    expect(() => checkout(products, cart)).toThrow('positive integer')
    expect(products[0].quantityAvailable).toBe(5)
    expect(products[1].quantityAvailable).toBe(3)
  })

  it('rejects duplicate entries that together exceed stock', () => {
    cart.push({ productId: 1, quantity: 3, totalPrice: 7.5 })
    cart.push({ productId: 1, quantity: 3, totalPrice: 7.5 })

    expect(() => checkout(products, cart)).toThrow('Not enough stock')
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('combines duplicate entries and uses the product price at checkout', () => {
    cart.push({ productId: 1, quantity: 3, totalPrice: 7.5 })
    cart.push({ productId: 1, quantity: 2, totalPrice: 0 })

    expect(checkout(products, cart)).toBe(12.5)
    expect(products[0].quantityAvailable).toBe(0)
  })

  it('leaves stock unchanged if a later product is missing', () => {
    cart.push({ productId: 1, quantity: 1, totalPrice: 2.5 })
    cart.push({ productId: 99, quantity: 1, totalPrice: 2 })

    expect(() => checkout(products, cart)).toThrow('Product not found')
    expect(products[0].quantityAvailable).toBe(5)
  })

  it('does not deduct the first product if the second one is no longer available', () => {
    addToCart(products, cart, 1, 2)
    addToCart(products, cart, 3, 2)
    products[1].quantityAvailable = 1

    expect(() => checkout(products, cart)).toThrow('Not enough stock')
    expect(products[0].quantityAvailable).toBe(5)
    expect(products[1].quantityAvailable).toBe(1)
  })

  it('can sell the last units without changing other products', () => {
    addToCart(products, cart, 1, 5)
    expect(checkout(products, cart)).toBe(12.5)
    expect(products[0].quantityAvailable).toBe(0)
    expect(products[1].quantityAvailable).toBe(3)
  })

  it('deducts each purchased quantity and returns the final total', () => {
    addToCart(products, cart, 1, 2)
    addToCart(products, cart, 3, 1)
    addToCart(products, cart, 1, 1)

    expect(checkout(products, cart)).toBe(11.5)
    expect(products[0].quantityAvailable).toBe(2)
    expect(products[1].quantityAvailable).toBe(2)
  })
})
