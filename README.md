# FastCart · React storefront

[Visit FastCart](https://fastcart-delta.vercel.app/) · [Production code](https://github.com/chaitanya7240/E-Commers-/tree/fastcart-production) · [Frontend guide](https://github.com/chaitanya7240/E-Commers-/blob/fastcart-production/frontend/README.md)

FastCart is a shopping demo with product search, category and price filters, ratings, sorting, a cart and order history. Search for **Sony**, clear the search, then sort **Watches** by price.

| Component | Purpose |
| --- | --- |
| React and React Scripts | Display the catalog and manage the cart and filters |
| Framer Motion and Lucide React | Animate the interface and display icons |
| Firebase Authentication and Firestore | Handle sign-in and order records |
| Express | Serve a small [sample catalog](https://fastcart-delta.vercel.app/api/products) |

The storefront reads a built-in product list. The Express endpoint returns a separate sample dataset. Editing the API response alone will not change the storefront cards.

## Run locally

Install Node.js and npm, then clone the version used by the live store.

```sh
git clone --branch fastcart-production https://github.com/chaitanya7240/E-Commers-.git
cd E-Commers-
npm install
npm start
```

Open [the storefront](http://localhost:3000). To test the API, open another terminal in the same folder, run `npm run start:backend` and visit [GET /api/products](http://localhost:5000/api/products).

## Build and deploy

Run `npm run build` from the repository root. The output is in `frontend/build`. On the shop branch, Vercel routes API requests to Express and page requests to React.

| Branch | Purpose |
| --- | --- |
| `fastcart-production` | Live store and its Vercel configuration |
| `portfolio-production` | Separate personal website |
| `main` | Default repository branch |

Keep store changes on the shop branch. For an independent deployment, use your own Firebase project and access rules. Keep private service credentials out of client code. Image recognition is disabled. Use sample data when testing the demo.
