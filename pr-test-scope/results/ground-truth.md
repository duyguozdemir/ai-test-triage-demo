# PR test scope: ground truth

Base `5e069b4` · 15 tests · repeat 5 · no LLM involved

| Branch | PR title | Kind | Must run | Reasonable to run | Prediction |
|---|---|---|---|---|---|
| pr-01 | Apply the password length rule on sign-in | login validation bug | **1**<br>login: an existing customer can sign in | **2**<br>login: a wrong password shows an error<br>login: an existing customer can sign in | holds |
| pr-02 | Keep the discount from exceeding the subtotal | discount calculation bug | **1**<br>promotions: a discount code lowers the cart total | **1**<br>promotions: a discount code lowers the cart total | holds |
| pr-03 | Add thousands separators to prices | shared helper | **4**<br>cart: increasing the quantity updates the subtotal<br>cart: saved cart keeps the items you added<br>product: product page shows name and price<br>promotions: a discount code lowers the cart total | **10**<br>cart: increasing the quantity updates the subtotal<br>cart: removing the last item empties the cart<br>cart: saved cart keeps the items you added<br>catalog: backpack can be added to the cart from the catalog<br>catalog: catalog lists every product<br>catalog: search narrows the product list<br>checkout: guest can place an order<br>checkout: placing an order creates exactly one order<br>product: product page shows name and price<br>promotions: a discount code lowers the cart total | holds |
| pr-04 | Refresh header colours and search hint | CSS and text only | **0**<br>– | **4**<br>catalog: backpack can be added to the cart from the catalog<br>catalog: catalog lists every product<br>catalog: search narrows the product list<br>login: an existing customer can sign in | holds |
| pr-05 | Split cartView into smaller functions | behaviour-preserving refactor | **0**<br>– | **7**<br>cart: increasing the quantity updates the subtotal<br>cart: removing the last item empties the cart<br>cart: saved cart keeps the items you added<br>catalog: backpack can be added to the cart from the catalog<br>checkout: guest can place an order<br>checkout: placing an order creates exactly one order<br>promotions: a discount code lowers the cart total | holds |
| pr-06 | Disable the decrease button at the minimum quantity | untested area | **0**<br>– | **5**<br>cart: increasing the quantity updates the subtotal<br>cart: removing the last item empties the cart<br>cart: saved cart keeps the items you added<br>catalog: backpack can be added to the cart from the catalog<br>promotions: a discount code lowers the cart total | holds |
| pr-07 | Require longer passwords on sign-up | indirect dependency | **3**<br>cart: removing the last item empties the cart<br>cart: saved cart keeps the items you added<br>signup: a visitor can create an account | **3**<br>cart: removing the last item empties the cart<br>cart: saved cart keeps the items you added<br>signup: a visitor can create an account | holds |
| pr-08 | Reuse the cart total when placing an order | covered but not asserted | **0**<br>– | **2**<br>checkout: guest can place an order<br>checkout: placing an order creates exactly one order | holds |

- **Must run**: passes 5/5 on the base, fails 5/5 on the branch.
- **Reasonable to run**: executes the changed code on the base version (rules in `reach.ts`). Includes every must-run test.
- **Needs review** (fails only some repeats): none.
- **Must run but not reached by coverage**: none.
- **Reach differs between coverage repeats**: none.
