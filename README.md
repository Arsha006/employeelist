# Employee Management Backend

A Node.js/Express backend for managing employee records, with MongoDB Atlas persistence and in-memory fallback.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure MongoDB:
   - Copy `.env.example` to `.env`
   - Add your MongoDB Atlas connection string or leave as-is to use in-memory mode
   ```bash
   # On Windows (PowerShell)
   copy .env.example .env
   # Or on Windows (cmd)
   copy .env.example .env
   ```

3. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

- **GET /api/employeelist** - List all employees
- **GET /api/employeelist/:id** - Get single employee
- **POST /api/employeelist** - Create employee
  ```json
  {
    "name": "John Doe",
    "location": "New York",
    "position": "Developer",
    "salary": "75000"
  }
  ```
- **PUT /api/employeelist** - Update employee
  ```json
  {
    "_id": "<employee_id>",
    "name": "John Doe",
    "location": "New York",
    "position": "Senior Developer",
    "salary": "85000"
  }
  ```
- **DELETE /api/employeelist/:id** - Delete employee

## Storage Modes

The app supports two storage modes:

1. **MongoDB Atlas** (default when connection succeeds)
   - Persistent storage
   - Requires MongoDB Atlas connection string in `.env`
   - Requires IP whitelist in Atlas Network Access

2. **In-Memory Fallback** (automatic when MongoDB unavailable)
   - Data persists only during server runtime
   - No configuration needed
   - Good for local testing

## Example API Calls

Using curl:
```bash
# Create employee
curl -X POST http://localhost:3000/api/employeelist \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Alice\",\"location\":\"City\",\"position\":\"Dev\",\"salary\":\"5000\"}"

# List all
curl http://localhost:3000/api/employeelist

# Get one (replace <id>)
curl http://localhost:3000/api/employeelist/<id>

# Update (replace <id>)
curl -X PUT http://localhost:3000/api/employeelist \
  -H "Content-Type: application/json" \
  -d "{\"_id\":\"<id>\",\"name\":\"Alice B\",\"location\":\"City\",\"position\":\"Lead\",\"salary\":\"6000\"}"

# Delete (replace <id>)
curl -X DELETE http://localhost:3000/api/employeelist/<id>
```

Using PowerShell:
```powershell
# Create
Invoke-RestMethod -Uri 'http://localhost:3000/api/employeelist' `
  -Method Post -ContentType 'application/json' `
  -Body (@{name='Alice';location='City';position='Dev';salary='5000'} | ConvertTo-Json)

# List all
Invoke-RestMethod -Uri 'http://localhost:3000/api/employeelist'
```

## Troubleshooting

1. MongoDB Connection Issues
   - Verify connection string in `.env`
   - Check IP whitelist in Atlas Network Access
   - Server will use in-memory mode if connection fails

2. Port Already in Use
   - Change PORT in `.env`
   - Or stop the other process using port 3000