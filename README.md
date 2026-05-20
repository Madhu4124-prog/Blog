# BlogHub - Blog Platform with Comments

A full-stack blogging platform built with Express, SQLite, and vanilla JavaScript.

## Features

- User registration & login with JWT authentication
- Create, edit, delete blog posts
- Rich commenting system
- Paginated post listing
- Responsive, modern UI with bright colors

## Tech Stack

- **Backend:** Node.js, Express, better-sqlite3, JWT, bcryptjs
- **Frontend:** HTML5, CSS3, Vanilla JS (ES6+)
- **Database:** SQLite

## Quick Start

```bash
cd backend
npm install
npm start
```

Open http://localhost:5000 in your browser.

The server serves the frontend static files and the REST API together on the same port.

## API Endpoints

| Method | Endpoint                   | Auth | Description          |
|--------|----------------------------|------|----------------------|
| POST   | /api/register              | No   | Register user        |
| POST   | /api/login                 | No   | Login user           |
| GET    | /api/me                    | Yes  | Get current user     |
| PUT    | /api/me                    | Yes  | Update profile       |
| GET    | /api/posts                 | No   | List posts (paginated) |
| GET    | /api/posts/:id             | No   | Get single post      |
| POST   | /api/posts                 | Yes  | Create post          |
| PUT    | /api/posts/:id             | Yes  | Update post (owner)  |
| DELETE | /api/posts/:id             | Yes  | Delete post (owner)  |
| GET    | /api/posts/user/:userId    | No   | Get user's posts     |
| GET    | /api/posts/:postId/comments | No  | Get post comments    |
| POST   | /api/posts/:postId/comments | Yes | Add comment          |
| DELETE | /api/comments/:id          | Yes  | Delete comment (owner) |
