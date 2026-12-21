# FastCart frontend

[Live storefront](https://fastcart-delta.vercel.app/) · [Full setup](https://github.com/chaitanya7240/E-Commers-/blob/fastcart-production/README.md) · [Production source](https://github.com/chaitanya7240/E-Commers-/tree/fastcart-production/frontend)

The React client displays products and manages search, filters, the cart and account interactions. Use the `fastcart-production` branch for the working storefront.

## Development

From the repository root, run `npm install`, then `npm start`. Visit [localhost:3000](http://localhost:3000). Run `npm run build` for a production build in `frontend/build`.

| File | Responsibility |
| --- | --- |
| [src/index.js](src/index.js) | Mount the React application |
| [src/App.js](src/App.js) | Sample products, filtering, recommendations, cart and account workflows |
| [src/App.css](src/App.css) | Responsive layouts, colors and themes |
| [package.json](package.json) | Dependencies, scripts and development proxy |

The storefront reads sample data from `App.js`. The development proxy points to port 5000. To run the separate Express sample API, use `npm run start:backend` in another terminal at the repository root. Firebase handles authentication and order records. Use test accounts and keep private credentials out of browser code.

## Manual checks

1. Search for **Sony**. A matching product should appear without an empty-state warning.
2. Search for a nonexistent product and check the empty state.
3. Clear the search, choose **Watches** and sort by ascending price. Check the whole list.
4. Clear filters, add an item and check its quantity and total in the cart.
5. Repeat at phone width and check that all filters are accessible.

If the build cannot resolve `framer-motion` or `lucide-react`, verify the branch and reinstall dependencies from the repository root.
