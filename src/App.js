import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
import "./App.css";

function Todo() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const navigate = useNavigate();
  const username = localStorage.getItem("username");
  const token = localStorage.getItem("token");

  const authHeaders = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${token}`,
  };

  const loadTasks = () => {
    fetch("http://localhost:5000/tasks", { headers: authHeaders })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTasks(data);
        else { console.error("Error:", data); setTasks([]); }
      })
      .catch(err => console.error("Error loading tasks:", err));
  };

  useEffect(() => { loadTasks(); }, []);

  function addTask() {
    if (!newTask.trim()) return;
    fetch("http://localhost:5000/tasks", {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({ text: newTask }),
    })
      .then(res => res.json())
      .then(() => { setNewTask(""); loadTasks(); })
      .catch(err => console.error(err));
  }

  function startEditing(task) {
    setEditingId(task.id);
    setEditText(task.text);
  }

  function saveTask(id) {
    fetch(`http://localhost:5000/tasks/${id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ text: editText }),
    })
      .then(res => res.json())
      .then(() => { setEditingId(null); setEditText(""); loadTasks(); })
      .catch(err => console.error(err));
  }

  function deleteTask(id) {
    fetch(`http://localhost:5000/tasks/${id}`, {
      method: "DELETE",
      headers: authHeaders,
    })
      .then(() => loadTasks())
      .catch(err => console.error(err));
  }

  function toggleTask(id) {
    fetch(`http://localhost:5000/tasks/${id}/complete`, {
      method: "PUT",
      headers: authHeaders,
    })
      .then(res => res.json())
      .then(() => loadTasks())
      .catch(err => console.error(err));
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    navigate("/");
  }

  return (
    <div className="container">
      <div className="todo-header">
        <h1 className="title">My To-Do List</h1>
        <div className="user-info">
          <span className="welcome-text">Welcome, {username}!</span>
          <button className="logout-btn" onClick={handleLogout}>Log Out</button>
        </div>
      </div>

      <div className="input-container">
        <input
          className="task-input"
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === "Enter" && addTask()}
          placeholder="Add a new task..."
        />
        <button className="add-btn" onClick={addTask} disabled={!newTask.trim()}>
          Add Task
        </button>
      </div>

      <div className="task-container">
        <h2>Tasks</h2>
        <ul className="task-list">
          {tasks.length === 0 && (
            <p style={{ color: "#aaa", textAlign: "center", padding: "20px" }}>
              No tasks yet — add one above!
            </p>
          )}
          {tasks.map(task => (
            <li className="task-card" key={task.id}>
              {editingId === task.id ? (
                <>
                  <input
                    className="edit-input"
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && saveTask(task.id)}
                    autoFocus
                  />
                  <div className="button-group">
                    <button className="edit-btn" onClick={() => saveTask(task.id)}>Save</button>
                    <button className="delete-btn" onClick={() => setEditingId(null)}>Cancel</button>
                  </div>
                </>
              ) : (
                <>
                  <span
                    className="task-text"
                    onClick={() => toggleTask(task.id)}
                    style={{
                      textDecoration: task.completed ? "line-through" : "none",
                      opacity: task.completed ? 0.5 : 1,
                    }}
                  >
                    {task.text}
                  </span>
                  <div className="button-group">
                    <button className="edit-btn" onClick={() => startEditing(task)}>Edit</button>
                    <button className="delete-btn" onClick={() => deleteTask(task.id)}>Delete</button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ProtectedTodo() {
  return <Todo />;
}

function App() {
  const token = localStorage.getItem("token");
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={token ? <Navigate to="/todo" /> : <Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/todo" element={<ProtectedTodo />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;