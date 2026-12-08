# Velora Library — MERN starter

A fresh React + Express + MongoDB library management application.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas URI

## Setup
1. Open this folder in VS Code.
2. In a terminal run:
   ```bash
   npm install
   npm run install:all
   ```
3. Copy `server/.env.example` to `server/.env` and set your MongoDB URI and a long random JWT secret.
4. Start both apps from the project root:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173

## Admin and Member login
The login page has two tabs: **Member Login** and **Admin / Staff Login**. The role stored in the database decides which tab an account may use.
- Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` in `server/.env`. The Admin account is created automatically when the server starts.
- Public registration always creates a **Member**. Nobody can become Admin by registering.
- Admin can promote a Member to Staff from the Members page.

## Included
- JWT registration/login and role-aware views
- Book, DVD and member CRUD
- Google Books search (no API key required for basic use)
- TVmaze search for film/TV titles (no API key required)
- Issue/return workflow with availability updates
- Overdue and fine calculations
- Member self-service portal
- Borrowing history and basic reports
- JazzCash/Easypaisa payment instructions + transaction-reference submission and admin verification screen

## Payment integration warning
The payment section is a **manual/demo verification workflow**, not a live payment gateway. Real JazzCash or Easypaisa checkout requires merchant onboarding, credentials, signed server-side requests, callback/IPN verification and production testing. Never mark a payment successful based only on a user-entered reference.

## Notes
- Google Books and TVmaze searches need an internet connection.
- Set `CLIENT_URL` if your frontend runs on another origin.
- Do not commit `server/.env`.


## Search and member tracking updates
- Book search tries Google Books first and automatically falls back to Open Library.
- Typing at least two characters in Books or DVDs starts live online suggestions after a short pause.
- DVD/show suggestions use TVMaze, with a Wikipedia title-search fallback if TVMaze is unavailable. Wikipedia fallback titles are labelled for format verification before adding.
- Member accounts have a **My Member Portal** with their profile, current loans, overdue count, returned items, due dates and borrowing history.
- Staff borrowing history shows the member name, email, member ID, item, issue date/time, due date, return date and status.
- A member account with borrowing history cannot be deleted, preserving the identity attached to historical loan records.

Search providers require an active internet connection on the server. The app must be running with MongoDB connected for search and member records to work.
