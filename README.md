# Blog Application

A full-stack blog application built with the MERN stack (MongoDB, Express.js, React, Node.js).

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Frontend Documentation](#frontend-documentation)

## Features

- User authentication (register, login, profile)
- Create, read, update, and delete blog posts
- Image support in blog posts
- Search functionality
- Pagination
- Author-based permissions
- Real-time validation
- Responsive design

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React (Vite)
- React Router for navigation
- Tailwind CSS for styling
- React Hot Toast for notifications
- Context API for state management
- Form validation
- Responsive design with Tailwind CSS

## Prerequisites

- Node.js >= 16
- MongoDB running locally or a MongoDB Atlas connection string
- npm or yarn package manager

## Setup Instructions

### Backend Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file:
   ```bash
   cp .env.example .env
   ```
   Update the environment variables in `.env` with your values.

4. Start the development server:
   ```bash
   npm run dev
   ```

The server will run on http://localhost:5000

### Frontend Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

The client will run on http://localhost:3000

## API Documentation

### Authentication Endpoints

\`\`\`
POST /api/auth/register
Body: { username: string, email: string, password: string }
Response: { token: string, user: { id, username, email } }

POST /api/auth/login
Body: { emailOrUsername: string, password: string }
Response: { token: string, user: { id, username, email } }
\`\`\`

### Post Endpoints

\`\`\`
GET /api/posts
Query: { search?: string, page?: number, limit?: number }
Response: { posts: [], total: number, page: number, limit: number }

GET /api/posts/:id
Response: { post }

POST /api/posts (requires auth)
Body: { title: string, imageURL?: string, content: string }
Response: { post }

PUT /api/posts/:id (requires auth)
Body: { title?: string, imageURL?: string, content?: string }
Response: { post }

DELETE /api/posts/:id (requires auth)
Response: { message: 'Deleted' }
\`\`\`

## Environment Variables

### Backend (.env)
\`\`\`
PORT=5000
MONGO_URI=mongodb://localhost:27017/blog-app
JWT_SECRET=your_jwt_secret
CLIENT_ORIGIN=http://localhost:3000
\`\`\`

### Frontend (.env)
\`\`\`
VITE_API_URL=http://localhost:5000/api
\`\`\`

## Seed Data

To create demo data:

```bash
cd server
npm run seed
```

This will create a demo user and sample posts.

## License

MIT