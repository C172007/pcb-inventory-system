# PCB Inventory Management System

## Problem Statement
Automated inventory management and consumption analytics for PCB manufacturing.

## Features
✅ Component inventory management (CRUD operations)
✅ PCB-Component mapping (BOM)
✅ Automatic stock deduction on production
✅ Low stock alerts & procurement triggers
✅ Production simulation
✅ Production history tracking

## Tech Stack
- **Frontend:** React.js
- **Backend:** Node.js + Express.js
- **Database:** PostgreSQL

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL (v13+)

### Database Setup
1. Install PostgreSQL
2. Create database: `inventory_db`
3. Run the SQL schema (in pgAdmin Query Tool):
```sql
CREATE TABLE components (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  stock INTEGER DEFAULT 0,
  minimum_stock INTEGER DEFAULT 0
);

CREATE TABLE pcb (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE pcb_components (
  id SERIAL PRIMARY KEY,
  pcb_id INTEGER REFERENCES pcb(id),
  component_id INTEGER REFERENCES components(id),
  quantity_required INTEGER NOT NULL
);

CREATE TABLE production_log (
  id SERIAL PRIMARY KEY,
  pcb_id INTEGER REFERENCES pcb(id),
  quantity INTEGER,
  produced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Backend Setup
```bash
cd backend
npm install
node server.js
```

Backend runs on: http://localhost:5000

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

Frontend runs on: http://localhost:3000

## Usage
1. Add components with stock levels
2. Create PCBs and define BOM (Bill of Materials)
3. Simulate production to check stock availability
4. Produce PCBs - stock automatically deducts
5. View low stock alerts
6. Check production history

## Team Members
- Chaitali Rane - Frontend Developer
- Isha Rane - Backend Developer
- [Name] - Documentation
- [Name] - Testing & Integration

## Hackathon
INVICTUS 2025 - ISTE-VESIT