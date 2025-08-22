E-commerce Basic (Node.js + Express + MongoDB)

Quick start:
1) Prereqs: Node.js 18+, MongoDB running locally.
2) Copy .env.example to .env and adjust values.
3) Install deps: npm install
4) Seed sample products: npm run seed
5) Start server: npm run dev (or npm start)
6) Open http://localhost:3000 in browser.

API:
- POST /api/auth/register {name,email,password}
- POST /api/auth/login {email,password} -> {token}
- GET /api/products -> list of products
- POST /api/orders (auth) {items:[{productId,qty}], shipping:{name,address}} -> create order
- GET /api/orders/me (auth) -> your orders

Frontend:
- / loads a minimal shop UI (public/index.html). Add products to cart (localStorage). Login/register to place order.

Notes:
- This is a basic starter: no payment integration, no admin panel, no stock management.
- Extend models/routes as needed.
