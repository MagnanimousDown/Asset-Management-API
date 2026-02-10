# Asset Management API

A backend API that allows users to authenticate, view the available coupons, and claim the coupons using transactional logic to prevent race conditions and duplicate claims.

## Tech Stack
- Node.js
- TypeScript
- Express
- Prisma ORM
- PostgreSQL
- JWT Authentication
- Zod (for input validation)

## Features
- User Signup and Signin with JWT-based authentication
- View the available coupons
- Claim a coupon
- Use of Database Transaction
- Input validation using Zod
- Proper error handling and status codes

## API Endpoints

### Auth

`POST /api/signup` – Register a new user

`POST /api/signin` – Login and receive JWT

### Coupons

`GET /api/get-coupons` - 
Returns all coupons with remaining quantity > 0 (protected route)

`POST /api/buy-coupon/:couponId` - 
Allows an authenticated user to claim a coupon (protected route)

`GET /api/my-coupons` -
Returns list of all the coupons bought my a specific user

## Business Rules

- A user can claim a specific coupon only once

- A coupon cannot be claimed if remainingQuantity = 0

- Coupon claims are handled inside a database transaction

- Database-level unique constraint ensures data integrity


## Database Design

- `Coupon`
- `User`
- `CouponClaim`

A composite unique constraint is enforced on:
`@@unique([userId, couponId])`

This guarantees that a user cannot claim the same coupon more than once, even under concurrent requests.

## Transactions & Concurrency Handling

The buy-coupon endpoint uses a Prisma transaction to ensure:
- Coupon availability is checked
- Duplicate claims are prevented
- Quantity is decremented atomically

Both application-level checks and database constraints are used to ensure correctness.

## Environment Variables
*Create a .env file:*

`DATABASE_URL="postgresql://postgres:postgres@localhost:5432/assetdb"`

`JWT_SECRET="your_jwt_secret"`

## Install & Run
```bash
npm install
npx prisma migrate deploy
npx prisma generate
npm run dev
```
