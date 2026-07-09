const express = require('express');
const mysql = require('mysql2');
const multer = require('multer'); // IMPORT MULTER
const path = require('path'); // IMPORT PATH
const app = express();

// Create MySQL connection 
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'RP738964$',
  database: 'c237_studentlistapp'
});

connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// Set up view engine 
app.set('view engine', 'ejs');

// Enable static files 
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true })); 

// --- MULTER CONFIGURATION ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images'); // Save files to public/images folder
  },
  filename: (req, file, cb) => {
    // Give the file a unique name using the current timestamp
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });
// ----------------------------

// ROUTE 1: Index Page (List all students)
app.get('/', (req, res) => {
  const sql = 'SELECT * FROM student';
  connection.query(sql, (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving students');
    }
    res.render('index', { students: results });
  });
});

// ROUTE 2: Individual Student Details Page
app.get('/student/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';
  
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error Retrieving student by ID');
    }
    
    if (results.length > 0) {
      res.render('students', { student: results[0] });
    } else {
      res.send('Student not found');
    }
  });
});

// ROUTE 3: Add a New Student
app.get('/addStudent', (req, res) => {
  res.render('addStudents');
});

// Add upload.single('image') middleware here
app.post('/addStudent', upload.single('image'), (req, res) => {
  const { name, dob, contact } = req.body;
  // Grab the filename that multer just generated
  const image = req.file ? req.file.filename : ''; 
  
  const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)';

  connection.query(sql, [name, dob, contact, image], (error, results) => {
    if (error) {
      console.error("Error adding student:", error);
      res.send('Error adding student');
    } else {
      res.redirect('/');
    }
  });
});

// ROUTE 4: Edit Student Information
app.get('/editStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'SELECT * FROM student WHERE studentId = ?';
  
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error('Database query error:', error.message);
      return res.send('Error retrieving student by ID');
    }
    
    if (results.length > 0) {
      const studentData = results[0];
      if (studentData.dob) {
        const d = new Date(studentData.dob);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        studentData.formattedDob = `${year}-${month}-${day}`;
      }
      res.render('editStudents', { student: studentData });
    } else {
      res.send('Student not found');
    }
  });
});

// Add upload.single('image') middleware here
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
  const studentId = req.params.id;
  const { name, dob, contact } = req.body;
  
  // If the user uploaded a new file, update everything including the image
  if (req.file) {
    const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';
    connection.query(sql, [name, dob, contact, req.file.filename, studentId], (error, results) => {
      if (error) {
        console.error("Error updating student:", error);
        res.send('Error updating student');
      } else {
        res.redirect('/');
      }
    });
  } else {
    // If no new file was uploaded, just update the text data and leave the image alone
    const sql = 'UPDATE student SET name = ?, dob = ?, contact = ? WHERE studentId = ?';
    connection.query(sql, [name, dob, contact, studentId], (error, results) => {
      if (error) {
        console.error("Error updating student:", error);
        res.send('Error updating student');
      } else {
        res.redirect('/');
      }
    });
  }
});

// ROUTE 5: Delete Student
app.get('/deleteStudent/:id', (req, res) => {
  const studentId = req.params.id;
  const sql = 'DELETE FROM student WHERE studentId = ?';
  connection.query(sql, [studentId], (error, results) => {
    if (error) {
      console.error("Error deleting student:", error);
      res.send('Error deleting student');
    } else {
      res.redirect('/');
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));