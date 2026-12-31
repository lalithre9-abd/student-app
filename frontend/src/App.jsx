import React, { useState } from "react"; 
import axios from "axios"; 
import "./App.css";
import Swal from "sweetalert2"; 
  
const API = "https://student-app-2dgo.onrender.com/api"; 
  
function App() { 
    const [username, setUsername] = useState(""); 
    const [password, setPassword] = useState(""); 
    const [token, setToken] = useState( 
        localStorage.getItem("token") || "" 
    ); 
    const [students, setStudents] = useState([]); 
    const [name, setName] = useState(""); 
    const [course, setCourse] = useState(""); 
    const [message, setMessage] = useState(""); 
    const [editingStudentId, setEditingStudentId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editCourse, setEditCourse] = useState("");
  
    // Login and receive the JWT from Express 
    const handleLogin = async (e) => { 
        e.preventDefault(); 
  
        try { 
            const response = await axios.post( 
                `${API}/login`, 
                { username, password } 
            ); 
  
            const receivedToken = response.data.token; 
  
            localStorage.setItem("token", receivedToken); 
            setToken(receivedToken); 
            setMessage("Login successful!"); 
  
            await fetchStudents(receivedToken); 
        } catch (error) { 
            setMessage( 
                error.response?.data?.message || "Login failed" 
            );  
        } 
    }; 
  
    // Call a protected API with the Bearer token 
    const fetchStudents = async (jwtToken = token) => { 
        try { 
            const response = await axios.get( 
                `${API}/students`, 
                { 
                    headers: { 
                        Authorization: `Bearer ${jwtToken}` 
                    } 
                } 
            ); 
  
            setStudents(response.data.students); 
        } catch (error) { 
            setMessage( 
                error.response?.data?.message || 
                "Unable to fetch students" 
            ); 
        } 
    }; 
  
    // Add a student 
    
const addStudent = async (e) => {
    e.preventDefault();

    const cleanName = name.trim();
    const cleanCourse = course.trim();

    const duplicate = students.some(
        student =>
            student.name.trim().toLowerCase() === cleanName.toLowerCase() &&
            student.course.trim().toLowerCase() === cleanCourse.toLowerCase()
    );

    if (duplicate) {
        Swal.fire({
            icon: "warning",
            title: "Duplicate Student!",
            text: "This student with the same name and course already exists.",
            confirmButtonText: "OK"
        });
        return;
    }

    try {
        await axios.post(
            `${API}/students`,
            {
                name: cleanName,
                course: cleanCourse
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setName("");
        setCourse("");
        setMessage("Student added successfully!");

        Swal.fire({
            icon: "success",
            title: "Student Added!",
            text: "New student added successfully."
        });

        await fetchStudents();

    } catch (error) {
        setMessage(
            error.response?.data?.message ||
            "Unable to add student"
        );
    }
};
 
  
const startEdit = (student) => {
    setEditingStudentId(student.id);
    setEditName(student.name);
    setEditCourse(student.course);
};

const cancelEdit = () => {
    setEditingStudentId(null);
    setEditName("");
    setEditCourse("");
};

const updateStudent = async (id) => {
    const cleanName = editName.trim();
    const cleanCourse = editCourse.trim();

    if (!cleanName || !cleanCourse) {
        Swal.fire("Error", "Name and course are required.", "warning");
        return;
    }

    const duplicate = students.some(student =>
        student.id !== id &&
        student.name.trim().toLowerCase() === cleanName.toLowerCase() &&
        student.course.trim().toLowerCase() === cleanCourse.toLowerCase()
    );

    if (duplicate) {
        Swal.fire(
            "Duplicate Student!",
            "Another student with the same name and course already exists.",
            "warning"
        );
        return;
    }

    try {
        await axios.put(
            `${API}/students/${id}`,
            {
                name: cleanName,
                course: cleanCourse
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        await fetchStudents();
        cancelEdit();

        Swal.fire(
            "Updated!",
            "Student details updated successfully.",
            "success"
        );

    } catch (error) {
        Swal.fire(
            "Update Failed",
            error.response?.data?.message || "Unable to update student.",
            "error"
        );
    }
};

    // Delete a student 
    const deleteStudent = async (id) => { 
        try { 
            await axios.delete( 
                `${API}/students/${id}`, 
                { 
                    headers: { 
                        Authorization: `Bearer ${token}` 
                    } 
                } 
            ); 
  
            await fetchStudents(); 
            setMessage("Student deleted successfully!"); 
        } catch (error) { 
            setMessage( 
                error.response?.data?.message || "Delete failed" 
            ); 
        } 
    }; 
  
    // Logout 
    const logout = () => { 
        localStorage.removeItem("token"); 
        setToken(""); 
        setStudents([]); 
        setMessage("Logged out successfully"); 
    }; 
  
    return ( 
        <div className="container"> 
            <h1>Secure Student Management</h1> 
            <p className="message">{message}</p> 
  
            {!token ? ( 
                <form onSubmit={handleLogin} className="login"> 
                    <h2>User Login</h2> 
  
                    <input 
                        type="text" 
                        placeholder="Username" 
                        value={username} 
                        onChange={e => setUsername(e.target.value)} 
                        required 
                    /> 
  
                    <input 
                        type="password" 
                        placeholder="Password" 
                        value={password} 
                        onChange={e => setPassword(e.target.value)} 
                        required 
                    /> 
  
                    <button type="submit">Login</button> 
                </form> 
            ) : ( 
                <div> 
                    <h2>Student Dashboard</h2> 
                    <p>JWT Authentication Successful!</p> 
  
                    <button onClick={logout}>Logout</button> 
                    <button onClick={() => fetchStudents()}> 
                        Get Students 
                    </button> 
  
                    <form onSubmit={addStudent} className="add-form"> 
                        <h3>Add New Student</h3> 
  
                        <input 
                            placeholder="Student Name" 
                            value={name} 
                            onChange={e => setName(e.target.value)} 
                            required 
                        /> 
  
                        <input 
                            placeholder="Course" 
                            value={course} 
                            onChange={e => setCourse(e.target.value)} 
                            required 
                        /> 
  
                        <button type="submit">Add Student</button> 
                    </form> 
  
                    <h3>Student List</h3> 
  
                    <table> 
                        <thead> 
                            <tr> 
                                <th>ID</th> 
                                <th>Name</th> 
                                <th>Course</th> 
                                <th>Action</th> 
                            </tr> 
                        </thead> 
  
                        
<tbody>
    {students.map(student => (
        <tr key={student.id}>
            <td>{student.id}</td>

            {editingStudentId === student.id ? (
                <>
                    <td>
                        <input
                            value={editName}
                            onChange={e => setEditName(e.target.value)}
                            placeholder="Student Name"
                        />
                    </td>

                    <td>
                        <input
                            value={editCourse}
                            onChange={e => setEditCourse(e.target.value)}
                            placeholder="Course"
                        />
                    </td>

                    <td>
                        <button onClick={() => updateStudent(student.id)}>
                            Save
                        </button>

                        <button onClick={cancelEdit}>
                            Cancel
                        </button>
                    </td>
                </>
            ) : (
                <>
                    <td>{student.name}</td>
                    <td>{student.course}</td>

                    <td>
                        <button onClick={() => startEdit(student)}>
                            Edit
                        </button>

                        <button onClick={() => deleteStudent(student.id)}>
                            Delete
                        </button>
                    </td>
                </>
            )}
        </tr>
    ))}
</tbody>
 
                    </table> 
                </div> 
            )} 
        </div> 
    ); 
} 
 
{/*
  import { useState } from 'react'
  import heroImg from './assets/hero.png'
  import reactLogo from './assets/react.svg'
  import viteLogo from './assets/vite.svg'
  import './App.css'
  function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}
*/}
export default App
