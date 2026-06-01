# Inventory & Order Management System

A full-stack inventory and order management system built with FastAPI, React, and PostgreSQL.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, FastAPI, SQLAlchemy 2, Alembic |
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Database | PostgreSQL 15 |
| Infrastructure | Docker, Docker Compose, Nginx |

## Quick Start

### Prerequisites
- Docker Desktop ≥ 4.x
- Docker Compose ≥ 2.x

### 1. Clone & configure
```bash
git clone <repo-url>
cd inventory-system
cp .env.example .env
# Edit .env and set a strong SECRET_KEY for production
```

### 2. Start all services
```bash
docker compose up --build
```

This will:
- Start PostgreSQL and wait for it to be healthy
- Run Alembic migrations automatically
- Start the FastAPI backend on http://localhost:8000
- Build the React frontend and serve via Nginx on http://localhost:3000

### 3. Access the application
| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| API Docs (Redoc) | http://localhost:8000/redoc |

## Development (without Docker)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# Set DATABASE_URL in your shell or a local .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
# Set VITE_API_URL=http://localhost:8000 in frontend/.env
npm run dev   # Vite dev server on http://localhost:5173
```

## API Endpoints

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | /products | List all products |
| POST | /products | Create product |
| GET | /products/{id} | Get product |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| GET | /customers | List all customers |
| POST | /customers | Create customer |
| GET | /customers/{id} | Get customer |
| PUT | /customers/{id} | Update customer |
| DELETE | /customers/{id} | Delete customer |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | /orders | List all orders |
| POST | /orders | Create order (auto-reduces stock) |
| GET | /orders/{id} | Get order with items |
| DELETE | /orders/{id} | Delete order (auto-restores stock) |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard/stats | Summary statistics |

## Business Rules
- Product SKUs are globally unique
- Customer emails are globally unique
- Product quantity can never go below 0
- Order total price is always calculated server-side
- Creating an order reduces product stock atomically
- Deleting an order restores product stock atomically
- Orders with insufficient stock are rejected with HTTP 400
- Low stock threshold: ≤ 10 units
