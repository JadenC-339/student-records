# 🎓 Student Records API — Documentation

Base URL: `http://localhost:3000`

---

## Endpoints

### GET /students
Fetch all students. Supports optional query filters.

**Query Params:**
| Param    | Type   | Description              |
|----------|--------|--------------------------|
| `branch` | string | Filter by branch name    |
| `year`   | int    | Filter by year           |
| `search` | string | Search by student name   |

```bash
# All students
curl http://localhost:3000/students

# Filter by branch
curl "http://localhost:3000/students?branch=Computer%20Science"

# Filter by year
curl "http://localhost:3000/students?year=2"

# Search by name
curl "http://localhost:3000/students?search=arjun"
```

---

### GET /students/:id
Fetch a single student by ID.

```bash
curl http://localhost:3000/students/s-001
```

---

### POST /students
Create a new student.

**Body (JSON):**
| Field    | Type   | Required | Constraints         |
|----------|--------|----------|---------------------|
| `name`   | string | ✅       | Min 2 characters    |
| `branch` | string | ✅       | Min 2 characters    |
| `year`   | int    | ✅       | Between 1 and 5     |

```bash
curl -X POST http://localhost:3000/students \
  -H "Content-Type: application/json" \
  -d '{"name": "Ananya Rao", "branch": "Computer Science", "year": 1}'
```

---

### PATCH /students/:id
Update one or more fields of an existing student.

```bash
curl -X PATCH http://localhost:3000/students/s-001 \
  -H "Content-Type: application/json" \
  -d '{"year": 3}'
```

---

### DELETE /students/:id
Delete a student by ID.

```bash
curl -X DELETE http://localhost:3000/students/s-001
```

---

## Response Format

All responses follow this structure:

```json
{
  "status": "success" | "error",
  "message": "Human-readable message",
  "timestamp": "2025-01-01T00:00:00.000Z",
  "data": { ... }
}
```

## HTTP Status Codes

| Code | Meaning                        |
|------|--------------------------------|
| 200  | OK — Successful GET/PATCH/DELETE |
| 201  | Created — POST successful      |
| 400  | Bad Request                    |
| 404  | Not Found                      |
| 422  | Unprocessable Entity (validation) |
