const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { v4: uuidv4 } = require('uuid');

const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── View Engine ───────────────────────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Custom Logging Middleware to output details to the terminal
app.use((req, res, next) => {
  console.log(`\n--- New Request: ${req.method} ${req.url} ---`);
  if (Object.keys(req.query).length > 0) console.log('Query Params:', JSON.stringify(req.query, null, 2));
  if (Object.keys(req.body).length > 0) console.log('Body:', JSON.stringify(req.body, null, 2));
  if (Object.keys(req.params).length > 0 && res.req.params && Object.keys(res.req.params).length > 0) {
    console.log('Params:', JSON.stringify(req.params, null, 2));
  }
  // Let the framework log the route params when matched, but here we can only log immediately available ones
  next();
});

// ─── In-Memory "Database" ─────────────────────────────────────────────────────
let students = [
  { id: "s-001", name: "Arjun Mehta",    branch: "Computer Science",    year: 2 },
  { id: "s-002", name: "Priya Sharma",   branch: "Electronics",         year: 3 },
  { id: "s-003", name: "Rohan Verma",    branch: "Mechanical",          year: 1 },
  { id: "s-004", name: "Sneha Iyer",     branch: "Civil Engineering",   year: 4 },
  { id: "s-005", name: "Karan Patel",    branch: "Information Tech",    year: 2 }
];

// ─── Helper: Response Formatter ───────────────────────────────────────────────
const success = (res, data, message = 'OK', status = 200) => {
  res.status(status).json({
    status: 'success',
    message,
    timestamp: new Date().toISOString(),
    data
  });
};

const error = (res, message, status = 400) => {
  res.status(status).json({
    status: 'error',
    message,
    timestamp: new Date().toISOString(),
    data: null
  });
};

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET / — Render Home Page
app.get('/', (req, res) => {
  res.render('index', { PORT });
});

// GET /students — Fetch all students
app.get('/students', (req, res) => {
  const { branch, year, search } = req.query;

  let result = [...students];

  if (branch) result = result.filter(s => s.branch.toLowerCase().includes(branch.toLowerCase()));
  if (year)   result = result.filter(s => s.year === parseInt(year));
  if (search) result = result.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  success(res, {
    count: result.length,
    students: result
  }, `Fetched ${result.length} student(s)`);
});

// GET /students/:id — Fetch one student
app.get('/students/:id', (req, res) => {
  const student = students.find(s => s.id === req.params.id);
  if (!student) return error(res, `Student with ID '${req.params.id}' not found`, 404);
  success(res, { student }, 'Student fetched successfully');
});

// POST /students — Create a new student
app.post('/students', (req, res) => {
  const { name, branch, year } = req.body;

  // Validation
  const missing = [];
  if (!name)   missing.push('name');
  if (!branch) missing.push('branch');
  if (!year)   missing.push('year');
  if (missing.length) return error(res, `Missing required fields: ${missing.join(', ')}`, 422);

  if (typeof name !== 'string' || name.trim().length < 2)
    return error(res, 'Name must be a string with at least 2 characters', 422);
  if (typeof branch !== 'string' || branch.trim().length < 2)
    return error(res, 'Branch must be a valid string', 422);
  if (!Number.isInteger(year) || year < 1 || year > 5)
    return error(res, 'Year must be an integer between 1 and 5', 422);

  const newStudent = {
    id: `s-${String(students.length + 1).padStart(3, '0')}`,
    name: name.trim(),
    branch: branch.trim(),
    year
  };

  students.push(newStudent);
  success(res, { student: newStudent }, 'Student created successfully', 201);
});

// PATCH /students/:id — Update student details
app.patch('/students/:id', (req, res) => {
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return error(res, `Student with ID '${req.params.id}' not found`, 404);

  const { name, branch, year } = req.body;
  const allowed = {};

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2)
      return error(res, 'Name must be a string with at least 2 characters', 422);
    allowed.name = name.trim();
  }
  if (branch !== undefined) {
    if (typeof branch !== 'string' || branch.trim().length < 2)
      return error(res, 'Branch must be a valid string', 422);
    allowed.branch = branch.trim();
  }
  if (year !== undefined) {
    if (!Number.isInteger(year) || year < 1 || year > 5)
      return error(res, 'Year must be an integer between 1 and 5', 422);
    allowed.year = year;
  }

  if (Object.keys(allowed).length === 0)
    return error(res, 'No valid fields provided for update', 422);

  students[idx] = { ...students[idx], ...allowed };
  success(res, { student: students[idx] }, 'Student updated successfully');
});

// DELETE /students/:id — Delete a student
app.delete('/students/:id', (req, res) => {
  const idx = students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return error(res, `Student with ID '${req.params.id}' not found`, 404);

  const deleted = students.splice(idx, 1)[0];
  success(res, { deleted }, 'Student deleted successfully');
});

// ─── 404 Catch-All ────────────────────────────────────────────────────────────
app.use((req, res) => {
  error(res, `Route '${req.method} ${req.path}' not found. Valid: GET|POST /students, GET|PATCH|DELETE /students/:id`, 404);
});

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n┌─────────────────────────────────────────┐`);
  console.log(`│   🎓  Student Records API  v1.0          │`);
  console.log(`│   Running on http://localhost:${PORT}       │`);
  console.log(`└─────────────────────────────────────────┘\n`);
  console.log('  Endpoints:');
  console.log('  GET    /students         → All students');
  console.log('  GET    /students/:id     → Single student');
  console.log('  POST   /students         → Create student');
  console.log('  PATCH  /students/:id     → Update student');
  console.log('  DELETE /students/:id     → Delete student\n');
});

module.exports = app;
