import { main } from './main.js'

const products = [
  { id: 1, name: 'Apple', description: 'One red apple', price: 2.5, quantityAvailable: 5 },
  { id: 2, name: 'Milk', description: '1 litre', price: 4, quantityAvailable: 3 },
  { id: 3, name: 'Bread', description: 'Whole wheat loaf', price: 3.75, quantityAvailable: 8 },
  { id: 4, name: 'Juice', description: 'Orange juice, 500 ml', price: 5.9, quantityAvailable: 0 }
]

await main(products)

// On Windows, a pipe can keep the program running after readline closes.
if (!process.stdin.isTTY) process.stdin.destroy()
