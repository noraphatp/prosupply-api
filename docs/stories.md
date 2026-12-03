# User stories

## Story 1: A buyer orders less than the minimum

As a supplier, I want a minimum order per product, so small orders don't cost me money to deliver.

- Given drinking water has a minimum order of 5
- When Corner Cafe orders 3
- Then they get a 400 with "Minimum order is 5"
- And the stock does not change

## Story 2: Loyal customers pay less

As a supplier, I want gold customers to get a better price, so they keep ordering from me.

- Given Corner Cafe is bronze and Grand Hotel is gold
- When both order 10 cases of water
- Then Corner Cafe pays 845.50 and Grand Hotel pays 803.23

## Story 3: An order is all or nothing

As a buyer, I don't want half an order, because a kitchen with rice but no oil can't cook.

- Given cooking oil has 40 in stock
- When Corner Cafe orders 10 waters and 41 oil
- Then they get a 409 (out of stock)
- And neither the water nor the oil stock changes
