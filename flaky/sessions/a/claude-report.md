I've fixed all 10 flaky tests. Before the changes, the suite failed intermittently in 10 of its 13 tests over 5 runs. After them, it passed 780 times in a row (20 runs, then 40 more). Three of the failures were real bugs in the app, so I fixed the app code for those rather than the tests.

Bugs in the app

Test	What was wrong	What I changed
cart: increasing the quantity	Two quick "+" clicks raced each other on the server, so one increase was lost.	Cart updates now run one at a time per cart (app/server.js).
checkout: exactly one order	Checkout gives up on a slow request after 800ms and sends it again. The server ignored the request ID it already sends, so it made two orders.	The server now returns the first order when the same request ID comes again (app/server.js).
dashboard: mark all as read	"All caught up" appeared before the server had saved the change.	The message now appears only after the server confirms; if the request fails, the inbox reloads (app/public/dashboard.html).
Bugs in the tests

Test	What was wrong	What I changed
cart: saved cart / removing last item	Both signed in as demo and ran in parallel on one shared cart.	Each test signs up its own new account.
promotions: both tests	The "discount lowers total" test only passed if the other test had already created WELCOME10, and that test turned the code off before re-creating it.	Each test creates its own code.
signup	Random shopper0–19 names often matched accounts that already exist.	Names are now unique.
catalog: lists every product	It waited a fixed 1.5s, but products can take up to 2.5s to load.	It now waits until all 6 appear.
catalog: backpack added	It clicked the first "Add to cart", but Trail Backpack and Bike Light have the same sales count, so their order is random.	It clicks the button on the Trail Backpack card by name.
product page	It read the price once, before it had loaded.	It waits for the price to show.
checkout: guest order	It checked for the newsletter popup once, but the popup can appear later and block the form.	It closes the popup whenever it shows up.
The catalog's random order for products with equal sales still shows up in the app itself. I didn't change that because I'm not sure which order you'd want. If you want a fixed order, adding a second sort on the product name in GET /api/products would do it.