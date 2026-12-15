# System development and traceability

## Scope

The prototype implements inventory management, receipt of simulated completed POS sales, and sales reports. It is a static browser application served over localhost or another static origin. The demo is not a production checkout or multi-user deployment.

Group 1 kept checkout outside the tracker. The POS simulator stands in for an external system that sends an already-completed sale, so the prototype can demonstrate stock validation, deductions, and reporting without implementing a shopping cart, payment flow, or live POS integration. The browser-only prototype uses `localStorage` so inventory and sales persist across refreshes while the app runs from a static server. This replaces the proposed shared server and database for the demo; saved data stays in one browser profile at one site address.

## Use of Artificial Intelligence in Development

Group 1 used OpenAI Codex extensively to generate prototype source code, debug problems, and refine the implementation. The tool generated substantial portions of the HTML, CSS, and JavaScript, including inventory, simulated point-of-sale (POS), and reporting features. Group 1’s functional and non-functional requirements, system design specifications, and architectural decisions guided that work, including the decision to simulate an external POS rather than build an in-app checkout.

Human involvement included directing the implementation, evaluating the prototype against the intended workflows, testing inventory and simulated sales, identifying defects, and requesting revisions. Source-file comments identify known AI-generated code and distinguish AI-assisted changes from manual edits where the development history supports that distinction. OpenAI ChatGPT also assisted with drafting and revising project documentation and preparing design artifacts, including draft UML diagrams.

## Requirements Tracability

The IDs below refer to the submitted Group 1 Planning and Requirements Specification (FR1–FR5, NFR1–NFR5) and System Design (R1–R4). They distinguish implemented behavior from unverified targets or production features.

| Requirement | Code and observable behavior |
| --- | --- |
| FR1, R1: Product CRUD | `inventory.js`: `openEditor`, `readProduct`, submit handler, `openDetails`, `deleteProduct`, `renderInventory`. Add, view, edit, and delete a product, with confirmation before deletion. |
| FR2: Size/color variants | `inventory.js`: `appendVariant`, `refreshVariantRows`, `readProduct`. Variants have separate IDs and quantities. Duplicate SKUs or size/color combinations are rejected; removing a variant and saving updates its parent product. |
| FR3, R4: Quantities | `inventory.js`: variant form and table; `sales-processing.js`: `processSale`. An inventory edit saves the entered quantity, and a completed demo sale decrements the purchased SKU without changing other SKUs. |
| FR4: Search and filtering | `inventory.js`: `renderInventory`, `normalize`, `updateFilterOptions`, `clearFilters`. Matches partial product names or exact SKUs; size and color filters combine with the search. |
| FR5: Validation | `index.html`: required and numeric field constraints; `inventory.js`: `readProduct` and save handling. Blank identifiers, invalid quantities and duplicate variants are rejected before saving. |
| R2: Completed sales | `pos-simulator.js`: `generateSimulatedSale` supplies item identifiers and quantity; `sales-processing.js`: `processSale` checks available stock, calculates the total in cents, and saves the transaction; `sales.js`: `renderSales`, `openSaleDetails`. Item selection is simulated on the POS side rather than provided as an in-app cart. |
| R3: Sales reports | `reporting.js`: `getReportRange`, `buildSalesReport`; `reports.js`: `renderReports`. Daily, weekly, monthly, and custom local-date filters drive revenue, units, and transaction details. Reports read saved transaction snapshots. |
| NFR1: Usability | `index.html`, `styles.css`, `inventory.js`: labeled controls, visible outcomes, confirmation dialogs, focus return, and responsive layouts. The project QA exercised the interface in Edge; the formal acceptance test with two unfamiliar users remains unverified. |
| NFR2: Performance | `inventory.js`: in-memory filtering and batched table replacement; `reporting.js`: single pass over sales, followed by sorting matching transactions. In an isolated localhost test in Microsoft Edge on macOS (100 synthetic products, 200 variants), five runs each measured from the search, open, or submit event through two animation frames. The longest runs were 24.6 ms to search, 26.4 ms to open product details, and 25.6 ms to save an inventory update. All were below the three-second target in this setup; other hardware and browsers were not benchmarked. |
| NFR3: Persistence and integrity | `data.js`: `readStoredData`, `persistData`, `resetStoredData`. Inventory inputs and incoming simulated sales are validated before saving. One storage write saves inventory and sale history together. `readStoredData` checks the top-level product and sales lists but does not fully validate nested saved records. `processSale` prepares changes on a copy, so a rejected sale or failed save does not partially decrement persisted stock. The stale-snapshot check avoids knowingly overwriting newer local data; it is not a multi-user concurrency guarantee. |
| NFR4: Security (prototype scope) | `data.js`, `index.html`, POS simulator. The prototype runs over localhost and stores product, variant and transaction details only. It collects no customer identity or payment details and makes no live POS request. |
| NFR5: Maintainability | Modules separate inventory UI, storage, sale simulation, sale processing, sales UI, report calculation and report UI. `README.md` documents setup and verification. Independent setup and code review by another team member remain unverified. |

## System Design and Prototype Alignment

| Submitted design artifact | Prototype fidelity and deliberate changes |
| --- | --- |
| Inventory wireframes and Module 1 specification | Uses an inventory table, search and variant filters, product editor, details and delete confirmation. The editor and details appear in modal dialogs instead of separate screens. |
| Contextual: System Context Diagram (Figure 5) | Employees use Inventory and Sales; managers use Reports. There is no account/role enforcement in the prototype. An external POS is represented by a demo generator, not a live partner system. |
| Interaction: Sales UML Sequence Diagram (Figure 6) | The Sales UI invokes the simulator and processing module; the processor then uses the storage module and returns a result for the UI. The simulated POS supplies the purchased variants instead of an in-app cart. |
| Behavioral: Sales UML Activity Diagram (Figure 8) | The processor receives a completed transaction, validates stock, calculates totals, and decrements stock on a working copy before saving stock and the transaction together. The interface refreshes after a successful save. Rejected sales do not partially change persisted stock or history. |
| Reports wireframe and Module 3 specification | The Reports page applies local date filters, totals quantities and revenue, lists the matching transactions and opens their detail view. |
| Structural: UML Component Diagram (Figure 7) and Deployment Diagram (Figure 9) | The web interface is preserved. JavaScript implements the application logic in the browser for the prototype, instead of a separate application server; a static web server only delivers files. |
| Logical/physical data models and CRUD matrix | A browser JSON record contains product and sales lists, nested variants and immutable snapshots of sale items. These preserve the product–variant and sale–item relationships but replace the proposed relational database and separate table operations for this prototype. Reports only read saved sales. |

## Verification boundaries

The prototype starts with sample inventory, accepts user-entered demo inventory, and records only simulated sales. A production design would still need a shared data store, authenticated roles, server-side validation, and an agreed interface with the actual POS. A deployed GitHub Pages copy, if used, may differ from the submitted ZIP.
