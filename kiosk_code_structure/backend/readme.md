# UnionEase AI — Backend Setup Guide

## Step 1 — Install PostgreSQL
Download from: https://www.postgresql.org/download/windows/
- Remember your password during installation
- Keep port 5432

## Step 2 — Clone the Repo
git clone https://github.com/Atharv-Vispute/idea_2.0_union_ease_ai.git

## Step 3 — Install Dependencies
cd kiosk_code_structure/backend
npm install

## Step 4 — Create .env file
Create a file called .env in the backend folder and add:
PORT=5000
JWT_SECRET=unionease_secret_key_2024
DB_HOST=localhost
DB_PORT=5432
DB_NAME=unionease
DB_USER=postgres
DB_PASSWORD=your_postgres_password
GEMINI_API_KEY=your_gemini_key_here

## Step 5 — Setup Database
Open psql =
psql -U postgres 

run:
CREATE DATABASE unionease;
\c unionease

Exit psql:
\q

run this command =
psql -U postgres -d unionease -f path/to/db.sql

## Step 6 — Run the Backend
npm run dev