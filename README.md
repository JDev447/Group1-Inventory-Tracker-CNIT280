# Clothing Store Management System

CNIT 280 classroom prototype for inventory, simulated point-of-sale (POS) activity, and sales reporting. It uses static HTML, CSS and JavaScript and has no build step.

## Run from the project ZIP

1. Extract the ZIP.
2. Open a terminal in the extracted folder that contains `index.html`.
3. Start the local server:

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1
   ```

   On Windows, use `py -m http.server 8000 --bind 127.0.0.1` if `python3` is unavailable.
4. Open [http://localhost:8000](http://localhost:8000) in a current browser. Press Ctrl+C in the terminal to stop the server.

If port 8000 is taken, use another unused port in both the command and URL. Use the same browser profile and port when checking that data persists. Open the server URL rather than double-clicking the HTML file.

## Try the prototype

- **Inventory:** Add a product and give its size/color variants distinct SKUs. Search by exact SKU or part of the product name, or combine the size and color filters. Edit one variant's stock and reload to check that it persists. View or delete the product from its table row.
- **Sales:** Select **Simulate POS Sale**. The prototype generates a completed demo transaction, then validates and records it. This reduces the affected SKU's stock. **View** shows the saved transaction, including the quantity and price at the time of sale. No payment is collected.
- **Reports:** Choose **All time**, **Daily**, **Weekly**, **Monthly**, or **Custom dates**. Weekly starts Monday. Custom start and end dates are inclusive and use the browser's local time. Compare the revenue, units, and transaction count with the matching sales rows.
- **Reset:** From Inventory, select **Reset demo data** and confirm only if you want to discard demo changes and clear demo sales in that browser.

## Storage and scope

Inventory and sales are stored together in `localStorage` for this browser profile and site address. A different browser or server port has its own data. The local server only serves files; it does not store data. The prototype does not implement sign-in, a shared database, a live POS connection, or payment processing. See [System development and traceability](SYSTEM-DEVELOPMENT.md) for the design-to-code mapping.

## Tests

With Node.js 18 or newer: `node tests/smoke.js`. On macOS with the system JavaScriptCore shell: `./tests/run-jsc.sh`. Both run isolated tests with a simulated storage API and leave browser data alone.
