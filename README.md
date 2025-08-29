## Product Dashboard (React + React Query)

Small product dashboard built with React, plain CSS, Axios and TanStack Query, using the DummyJSON API.

### Features
- Products table with Title, Price, Category, Stock
- Search, pagination, and category filter
- Add, Edit, Delete products with auto refetch
- Loading, error, and empty states

### Getting Started
```bash
npm install
npm run dev
```

### Tech
- React + Vite
- Axios for HTTP
- TanStack Query for caching/mutations
- Plain CSS

### API
DummyJSON Products: https://dummyjson.com/docs/products

### Notes
- Some categories are provided statically to avoid an extra API call.
- Adds a small artificial delay to demonstrate loading states.
