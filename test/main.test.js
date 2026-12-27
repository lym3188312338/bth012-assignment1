import { beforeEach, describe, it, expect } from 'vitest'
import readline from 'node:readline'
import { Readable } from 'node:stream'
import { main } from '../src/main.js'

let products, rl, output

beforeEach(() => {
  products = [
    { id: 1, name: 'Apple', description: 'Red apple', price: 2.5, quantityAvailable: 5 },
    { id: 3, name: 'Milk', description: '1 litre', price: 4, quantityAvailable: 3 }
  ]

  output = []
})

function print(line) {
  output.push(line)
}

async function run(lines) {
  // Each string is one line the user would type.
  const input = Readable.from([lines.join('\n') + '\n'])
  rl = readline.createInterface({ input })
  await main(products, rl, print)
}

describe('main', () => {
  it('lists products, adds several items and ends after checkout', async () => {
    await run(['1', '2', '3', '1', 'checkout', 'checkout'])

    expect(output.join('\n')).toContain('Red apple')
    expect(output.join('\n')).toContain('Milk')
    expect(output).toContain('Cart total: 5.00')
    expect(output).toContain('Cart total: 9.00')
    expect(output.at(-1)).toBe('Final total: 9.00')
    expect(products[0].quantityAvailable).toBe(3)
    expect(products[1].quantityAvailable).toBe(2)
    expect(rl.closed).toBe(true)
  })

  it('continues after empty checkout, invalid input and insufficient stock', async () => {
    await run(['checkout', 'abc', '99', '1', '2.5', '1', '6', '1', '2', 'checkout'])

    expect(output).toContain('Cart is empty.')
    expect(output).toContain('Product not found.')
    expect(output).toContain('Quantity must be a positive integer.')
    expect(output).toContain('Not enough stock.')
    expect(output.at(-1)).toBe('Final total: 5.00')
    expect(products[0].quantityAvailable).toBe(3)
  })

  it('rejects empty and partially numeric input, then accepts a valid order', async () => {
    await run(['', '1x', '1', '', '1', '2x', ' 1 ', ' 2 ', 'checkout'])

    expect(output.filter(line => line === 'Product not found.')).toHaveLength(2)
    expect(output.filter(line => line === 'Quantity must be a positive integer.')).toHaveLength(2)
    expect(output.at(-1)).toBe('Final total: 5.00')
  })

  it('quits without buying the items or reading another command', async () => {
    await run(['1', '2', 'quit', 'checkout'])

    expect(output).toContain('Cart total: 5.00')
    expect(output.join('\n')).not.toContain('Final total')
    expect(products[0].quantityAvailable).toBe(5)
    expect(rl.closed).toBe(true)
  })

  it('accepts only decimal digits for IDs and quantities', async () => {
    await run(['0x1', '1e0', '1.0', '1', '0x2', '1', '2e0', '1', '2.0', '1', '2', 'checkout'])

    expect(output.filter(line => line === 'Product not found.')).toHaveLength(3)
    expect(output.filter(line => line === 'Quantity must be a positive integer.')).toHaveLength(3)
    expect(output.at(-1)).toBe('Final total: 5.00')
    expect(products[0].quantityAvailable).toBe(3)
  })

  it('leaves stock alone when input ends before checkout', async () => {
    await run(['1', '2', '3'])
    expect(output).toContain('Cart total: 5.00')
    expect(output.join('\n')).not.toContain('Final total')
    expect(products[0].quantityAvailable).toBe(5)
    expect(rl.closed).toBe(true)
  })
})
