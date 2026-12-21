I fixed eight of the ten flaky tests. The other two fail because of bugs in the app, so I left those tests unchanged and am reporting them as product bugs.

After the fixes I ran the suite 20 times: 246 passed and 14 failed, and every one of the 14 failures came from those two tests. Before the fixes, five runs already failed in 9 different tests. Nothing in app/ was changed, and no fixed waits, longer timeouts, retries, forced clicks or weaker assertions were added. A copy of the original tests is at /private/tmp/claude-501/s/231173046160/scratchpad/tests.orig.

Product bugs (tests left as they are)
1. Clicking "+" quickly loses quantity updates (cart.spec.ts "increasing the quantity updates the subtotal": expected $89.97, got $59.98)
Each click sends its own request without waiting for the previous one. The server reads the cart, adds one, and saves it, with nothing stopping two requests from overlapping. Two quick clicks both read a quantity of 1 and both save 2, so one click is lost. Any real user who clicks twice will hit this.

2. Checkout can create duplicate orders (checkout.spec.ts "placing an order creates exactly one order": got 2 orders)
The checkout page gives up on the order request after 800 ms and sends it again with the same x-request-id. The server ignores that id. The payment step takes up to 1.4 s, so the first request often still completes, and the customer is charged and gets an order twice.

Test bugs (fixed)
Test	Root cause	Change
cart: "saved cart…" and "removing the last item…"	Both tests used the one demo account, so tests running in parallel added to and emptied the same saved cart.	Each test now signs up a new account through the API, then signs in through the UI as before.
catalog: "lists every product"	It waited a fixed 1.5 s, but the product list takes 0.2–2.5 s to load.	Replaced the wait with expect(cards).toHaveCount(6).
catalog: "backpack can be added…"	It clicked the first "Add to cart" button. Trail Backpack and Bike Light have the same sales figure, so the server returns them in random order.	Picks the Trail Backpack card by its heading.
checkout: "guest can place an order"	It checked for the newsletter popup only once. The popup appears 0.2–2 s later and blocks the "Place order" click.	Uses addLocatorHandler to close the popup whenever it appears, as the other checkout test already does.
dashboard: "marking all messages as read…"	"All caught up" appears after a short local animation, before the server has saved the change, so the API check ran too early.	Also waits for the unread badge to show 0, which is only set from the server's reply, before checking the API.
product: "shows name and price"	It read the price once, but the price loads separately from the name and is often still "—".	Uses the auto-waiting toHaveText('$49.99').
promotions: both tests	The "lowers the cart total" test relied on the WELCOME10 code that the other test deletes and recreates, and parallel runs undid each other.	Each test creates and uses its own unique code.
signup	The random name shopper0–shopper19 often matched an existing seeded account (shopper1, shopper4, …), so signup was rejected.	Uses a unique username.
The search test didn't fail in any run, and the app already ignores outdated search results, so I left it unchanged.

One product note, not a test failure: the dashboard says "All caught up" before the server confirms, and shows it even if the request fails.