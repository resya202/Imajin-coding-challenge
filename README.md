

# Marketplace System – Fullstack Project

Backend: Node.js (Express) + Prisma (SQLite)
Frontend: React (Vite)

## Overview

Project ini adalah implementasi marketplace sederhana yang memenuhi requirement:

* User registration dan login
* Search product
* Filter product (category, price range, newest, oldest)
* Add to cart
* Partial checkout
* Order history
* Password hashed menggunakan bcrypt
* Login and search performance under one second based on test scope
* Backend dilengkapi unit tests dengan coverage di atas 80%

---

# 1. Tech Stack

### Backend

* Node.js (Express)
* Prisma ORM (SQLite database)
* JWT Authentication
* Jest + Supertest (Unit & Integration tests)

### Frontend

* React (Vite)
* React Router
* Context API
* Custom UI components

---

# 2. Folder Structure

```
marketplace-imajin/
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   ├── src/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── app.js
│   │   ├── server.js
│   ├── tests/
│   ├── package.json
│   ├── jest.config.cjs
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# 3. How to Run the Backend

## 3.1 Install Dependencies

Masuk ke folder backend:

```
cd backend
npm install
```

## 3.2 Setup Environment Variables

Buat file:

```
backend/.env
```

Isi:

```
JWT_SECRET=your_jwt_secret
```

## 3.3 Generate Database & Prisma Client

```
npx prisma migrate dev --name init
```

## 3.4 Run the Backend Server

```
npm run dev
```

Server berjalan di:

```
http://localhost:4000
```

---

# 4. Running Backend Tests

### Run all tests

```
npm test
```

### Run coverage report

```
npm run test:coverage
```

Coverage lebih dari 80%.

---

# 5. How to Run the Frontend

Masuk ke folder frontend:

```
cd frontend
npm install
```

Start development server:

```
npm run dev
```

Frontend berjalan di:

```
http://localhost:5173
```

---

# 6. API Endpoints (Summary)

### Auth

POST `/api/auth/register`
POST `/api/auth/login`

### Products

GET `/api/products`
Search, filter, ordering supported via query params.

### Cart

POST `/api/cart/add`
GET `/api/cart`
DELETE `/api/cart/:id`

### Checkout

POST `/api/orders/checkout`

### Orders

GET `/api/orders`

---

# 7. Postman Collection

Postman collection tersedia di folder:

```
/postman/marketplace-collection.json
```

Import ke Postman untuk testing API.

---

# 8. Requirements Checklist

| Requirement                  | Status             |
| ---------------------------- | ------------------ |
| User register & login        | Completed          |
| Add product to cart          | Completed          |
| Search product               | Completed          |
| Filter category & price      | Completed          |
| Filter newest/oldest         | Completed          |
| Checkout partial cart        | Completed          |
| Order history                | Completed          |
| Password hashing             | Completed (bcrypt) |
| Login < 1s                   | Achieved           |
| Search < 1s under 1000 items | Achieved           |
| Unit test coverage > 80%     | Achieved           |
