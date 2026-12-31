const express = require("express");
const db = require('./db');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Root route - confirms the server is running.
app.get('/', (req, res) => {
    res.send('Backend is running with MySQL.');
});

// GET /students - returns all students from MySQL.
app.get('/students', (req, res) => {
    const sql = 'SELECT * FROM students';
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting students: ', error);
            return res.status(500).json({ error: 'Failed to get students.' });
        }
        res.json(results);
    });
});

// POST /students - receives new student data and inserts into MySQL.
app.post('/students', (req, res) => {
    const { first_name, last_name, grade_level } = req.body;

    // Validation - reject if any field is missing.
    if (!first_name || !last_name || !grade_level) {
        return res.status(400).json({
            error: 'first_name, last_name, and grade_level are required.'
        });
    }

    const sql = 'INSERT INTO students (first_name, last_name, grade_level) VALUES (?, ?, ?)';

    db.query(sql, [first_name, last_name, grade_level], (error, results) => {
        if (error) {
            console.error('Error adding student: ', error);
            return res.status(500).json({ error: 'Failed to add student.' });
        }

        res.status(201).json({
            message: 'Student added successfully.',
            studentId: results.insertId
        });
    });
});

// POST /users - create a new user account
app.post('/users', (req, res) => {
    const { first_name, last_name, email, password } = req.body;
    if (!first_name || !last_name || !email || !password) {
        return res.status(400).json({error: 'first_name, last_name, email, and password are required.'});
    }
    if (password.length < 8 ) {
        return res.status(400).json({ error: 'Your password must be at least eight characters long.' });
    }
    const specialChar = /[!@#$%]/;
    if (!specialChar.test(password)) {
        return res.status(400).json({ error: 'Password must include at least one special character: ! @ # $ %' });
    }
    const sql = 'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)';
    db.query(sql, [first_name, last_name, email, password], (error, results) => {
        if (error) {
            console.error('Error adding user: ', error);
            return res.status(500).json({ error: 'Failed to create user.' });
        }
        res.status(201).json({
            message: 'User created successfully.',
            userId: results.insertId
        });
    });
});

// GET /users - returns all users (password intentionally excluded).
app.get('/users', (req, res) => {
    const sql = 'SELECT id, first_name, last_name, email FROM users';
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting users: ', error);
            return res.status(500).json({ error: 'Failed to get users.' });
        }
        res.json(results);
    });
});

// POST /login — verifies email & password and returns name for navbar
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  const sql = 'SELECT * FROM users WHERE email = ?';
  db.query(sql, [email], (error, results) => {
    if (error) {
      console.error('Login query error:', error);
      return res.status(500).json({ error: 'Something went wrong' });
    }
    if (results.length === 0 || results[0].password !== password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const user = results[0];
    res.status(200).json({
      message:    'Login successful',
      first_name: user.first_name,
      last_name:  user.last_name
    });
  });
});

// GET /classes - returns all classes from MySQL.
app.get('/classes', (req, res) => {
    const sql = 'SELECT * FROM classes';
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting classes: ', error);
            return res.status(500).json({ error: 'Failed to get students.' });
        }
        res.json(results);
    });
});

// GET /enrollments - returns JOINED data (student.name + class.name)
app.get('/enrollments', (req, res) => {
    const sql = `
        SELECT
            s.first_name,
            s.last_name,
            c.class_name,
            c.teacher_name
        FROM enrollments e
        JOIN students s ON e.student_id = s.id
        JOIN classes c ON e.class_id = c.id
    `;
    db.query(sql, (error, results) => {
        if (error) {
            console.error('Error getting enrollments: ', error);
            return res.status(500).json({ error: 'Failed to get enrollments.' });
        }
        res.json(results);
    });
});



app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});