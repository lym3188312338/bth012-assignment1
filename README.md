# Command Line Shopping Cart

A Node.js shopping cart for BTH012 Assignment 1, based on
[Per-Olof Bengtsson's course template](https://github.com/pobengtsson/bth012-a1-part-a).

## Run locally

Run these commands in the project folder.

```bash
npm install
npm run tests
npm run start
```

On Windows, use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Try an order

Enter one value per line. At the product prompt, enter an ID, `checkout` or `quit`.

| Input | Expected result |
| --- | --- |
| `checkout` | The cart is empty. Continue shopping. |
| `1` then `3` | Three apples cost 7.50. |
| `1` then `3` | Six apples would exceed the stock of five. The first three stay in the cart. |
| `2` then `1` | One litre of milk brings the total to 11.50. |
| `checkout` | Print 11.50, deduct stock and exit. |

Use decimal digits for IDs and quantities. Quantities must be positive integers.
After an error, enter a product ID again. Use `quit` at product selection to leave
without buying anything.

Repeated additions share one entry. Checkout checks the combined quantity against
stock and calculates each subtotal using the listed price. Subtotals are rounded
to two decimal places before they are added together. Stock changes only when the
whole order is valid. Each run starts with fresh sample stock.

## Run with Docker

The course Dockerfile clones the public GitHub repository during the build.
Push the version you want to check before building.

```bash
docker build --no-cache -t assignment1 .
docker run --rm -it assignment1
```
