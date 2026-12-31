const express = require("express"); 
const cors = require("cors"); 
const jwt = require("jsonwebtoken"); 
const bcrypt = require("bcryptjs"); 
require("dotenv").config(); 
  
const app = express(); 
  
app.use(cors({
    origin: "https://student-app-frontend-lac.vercel.app"
})); 
app.use(express.json()); 
app.get("/", (req, res) => {
    res.send("Student Management Backend is Running Successfully!");
});
// Demo user store. In a real application, use a database. 
let users = []; 
let students = [ 
    { id: 1, name: "Ravi", course: "Java Full Stack" }, 
    { id: 2, name: "Kiran", course: "ReactJS" }, 
    { id: 3, name: "Suresh", course: "Angular" } 
]; 
  
async function initializeUser() { 
    const hashedPassword = await bcrypt.hash("admin123", 10); 
    users.push({ 
        id: 1, 
        username: "admin", 
        password: hashedPassword 
    }); 
} 
  
// POST /api/login - public login endpoint 
app.post("/api/login", async (req, res) => { 
    const { username, password } = req.body; 
  
    const user = users.find(u => u.username === username); 
  
    if (!user) { 
        return res.status(401).json({ 
            message: "Invalid username or password" 
        }); 
    } 
  
    const validPassword = await bcrypt.compare( 
        password, 
        user.password 
    ); 
  
    if (!validPassword) { 
        return res.status(401).json({ 
            message: "Invalid username or password" 
        }); 
    } 
  
    const token = jwt.sign( 
        { 
            id: user.id, 
            username: user.username 
        }, 
        process.env.JWT_SECRET, 
        { 
            expiresIn: process.env.JWT_EXPIRES_IN || "1h" 
        } 
    ); 
  
    res.json({ 
        message: "Login successful", 
        token: token, 
        username: user.username 
    }); 
}); 
  
// JWT authentication middleware 
function verifyToken(req, res, next) { 
    const authHeader = req.headers.authorization; 
  
    if (!authHeader || !authHeader.startsWith("Bearer ")) { 
        return res.status(401).json({ 
            message: "Access denied. Token missing." 
        }); 
    } 
  
    const token = authHeader.split(" ")[1]; 
  
    try { 
        const decoded = jwt.verify( 
            token, 
            process.env.JWT_SECRET 
        ); 
  
        req.user = decoded; 
        next(); 
    } catch (error) { 
        return res.status(403).json({ 
            message: "Invalid or expired token" 
        }); 
    } 
} 
  
// GET /api/students - protected endpoint 
app.get("/api/students", verifyToken, (req, res) => { 
    res.json({ 
        message: "Students retrieved successfully", 
        user: req.user.username, 
        students: students 
    }); 
}); 
  
// POST /api/students - protected endpoint 
app.post("/api/students", verifyToken, (req, res) => { 
    const { name, course } = req.body; 
    if (!name || !course) { 
        return res.status(400).json({ 
            message: "Name and course are required" 
        }); 
    } 
  
    const newStudent = { 
        id: Date.now(), 
        name, 
        course 
    }; 
  
    students.push(newStudent); 
  
    res.status(201).json({ 
        message: "Student added successfully", 
        student: newStudent 
    }); 
}); 

// PUT /api/students/:id - Edit student
app.put("/api/students/:id", verifyToken, (req, res) => {
    const id = Number(req.params.id);
    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            message: "Student not found"
        });
    }

    const name = typeof req.body.name === "string"
        ? req.body.name.trim()
        : "";

    const course = typeof req.body.course === "string"
        ? req.body.course.trim()
        : "";

    if (!name || !course) {
        return res.status(400).json({
            message: "Name and course are required"
        });
    }

    const duplicate = students.some(s =>
        s.id !== id &&
        s.name.trim().toLowerCase() === name.toLowerCase() &&
        s.course.trim().toLowerCase() === course.toLowerCase()
    );

    if (duplicate) {
        return res.status(409).json({
            message: "Another student with the same name and course already exists."
        });
    }

    student.name = name;
    student.course = course;

    res.json({
        message: "Student updated successfully",
        student
    });
});

// DELETE /api/students/:id - protected endpoint 
app.delete("/api/students/:id", verifyToken, (req, res) => { 
    const id = Number(req.params.id); 
    const initialLength = students.length; 
  
    students = students.filter(s => s.id !== id); 
  
    if (students.length === initialLength) { 
        return res.status(404).json({ 
            message: "Student not found" 
        }); 
    } 
  
    res.json({ 
        message: "Student deleted successfully" 
    }); 
}); 
  
const PORT = process.env.PORT || 5000; 
  
initializeUser().then(() => { 
    app.listen(PORT, () => { 
        console.log(`Server running on port ${PORT}`); 
    }); 
}); 