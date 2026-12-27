import readline from 'node:readline'
import { once } from 'node:events'
import { addToCart, calculateTotal, checkout, findProduct } from './cart.js'

export async function main(products, rl = null, print = console.log) {
  // Tests can supply their own input and output. Normally use the terminal.
  if (!rl) {
    rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  }
  const cart = []

  print('Shopping cart')
  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    print(`${p.id}. ${p.name} - ${p.description} | Price: ${p.price.toFixed(2)} | Stock: ${p.quantityAvailable}`)
  }

  // Commands are available at product selection, when no ID is set.
  let productId = null
  const prompt = 'Enter a product ID, checkout or quit:'
  print(prompt)

  rl.on('line', function (line) {
    if (rl.closed) return
    const input = line.trim()
    // IDs and quantities use decimal digits only.
    const num = /^[0-9]+$/.test(input) ? Number(input) : NaN

    try {
      if (productId !== null) {
        addToCart(products, cart, productId, num)
        print(`Cart total: ${calculateTotal(cart).toFixed(2)}`)
      } else if (input === 'quit') {
        rl.close()
        return
      } else if (input === 'checkout') {
        const sum = checkout(products, cart)
        print(`Final total: ${sum.toFixed(2)}`)
        rl.close()
        return
      } else {
        const product = findProduct(products, num)
        productId = product.id
        print(`Quantity for ${product.name}:`)
        return
      }
    } catch (err) {
      print(err.message)
    }

    // Return to product selection after adding an item or handling an error.
    productId = null
    print(prompt)
  })

  await once(rl, 'close')
}
