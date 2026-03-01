# 🧠 Bitespeed Backend Task -- Identity Reconciliation

This project implements the **Identity Reconciliation API** for
Bitespeed.

The goal is to identify and consolidate customer identities based on
shared `email` and/or `phoneNumber` across multiple purchase events.

------------------------------------------------------------------------

# 🚀 Hosted Endpoint

**Base URL:**

   https://bitespeed-backend-task-3vo1.onrender.com

**Endpoint:**

    POST /identify

------------------------------------------------------------------------

# 📥 Request Format

> ⚠️ Use **JSON body** (NOT form-data)

### Headers:

    Content-Type: application/json

### Body:

``` json
{
  "email": "mcfly@hillvalley.edu",
  "phoneNumber": "123456"
}
```

Both fields are optional, but at least one must be provided.

------------------------------------------------------------------------

# 📤 Response Format

``` json
{
  "contact": {
    "primaryContatctId": 1,
    "emails": [
      "lorraine@hillvalley.edu",
      "mcfly@hillvalley.edu"
    ],
    "phoneNumbers": [
      "123456"
    ],
    "secondaryContactIds": [
      23
    ]
  }
}
```

------------------------------------------------------------------------

# 🧠 Solution Approach

This problem is modeled as a **dynamic connected components problem**.

Each contact is treated as a node in a graph.

Two contacts belong to the same identity if: - They share the same
`email`, OR - They share the same `phoneNumber`

### Key Strategy

-   Maintain exactly one primary contact per identity group
-   All other contacts become secondary
-   Use bulk updates to flatten structure
-   Ensure no multi-level linking (no chains)
-   Maintain transaction safety for merges

The implementation follows:

-   Union by oldest (createdAt)
-   Path compression (flattened linked structure)
-   Atomic operations using Prisma transactions

------------------------------------------------------------------------

# 🛠 Tech Stack

-   Node.js
-   Express.js
-   Prisma ORM
-   MySQL (Aiven Cloud)
-   Hosted on Render

------------------------------------------------------------------------

# 🗄 Database Schema

``` prisma
model Contact {
  id             Int       @id @default(autoincrement())
  phoneNumber    String?
  email          String?
  linkedId       Int?
  linkPrecedence LinkPrecedence
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  deletedAt      DateTime?
}

enum LinkPrecedence {
  primary
  secondary
}
```

------------------------------------------------------------------------

# 📦 Local Setup

## 1️⃣ Clone Repository

    https://github.com/MBrahul/Bitespeed-Backend-Task.git
    cd Bitespeed-Backend-Task

## 2️⃣ Install Dependencies

    npm install

## 3️⃣ Setup Environment Variables

Create `.env` file:

    DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE?ssl-mode=REQUIRED"
    PORT=3000

## 4️⃣ Generate Prisma Client

    npx prisma generate

## 5️⃣ Push Schema to Database

    npx prisma db push

## 6️⃣ Start Server

    npm start

------------------------------------------------------------------------

# 🌐 Deployment

Backend deployed on Render\
MySQL hosted on Aiven Cloud\
Prisma used for schema management

------------------------------------------------------------------------

# 👨‍💻 Author

Vishvjeet Kumawat\
Backend Developer \| DSA & Systems Enthusiast
