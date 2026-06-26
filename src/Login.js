import {useState} from "react";
import {useNavigate, Link} from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");   
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  
function handleLogin() {
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    fetch("http://localhost:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          localStorage.setItem("token", data.token);
          localStorage.setItem("username", data.username);
          navigate("/todo");
        }
        })
        .catch(() => setError("Something went wrong. Please try again."));
    }
    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1 className="auth-title">Welcome Back</h1>
                <p className="auth-subtitle">Please log in to continue</p>
                {error && <div className="auth-error">{error}</div>}
                <div className="auth-field">
                    <label>Email</label>
                <input
                    className="task-input"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
                </div>
                <div className="auth-field">
                    <label>Password</label>
                <input
                    className="task-input"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleLogin()}
                />
            </div>
            <button className="add-btn auth-button" onClick={handleLogin}>Log In</button>
            <p className="auth-switch">Don't have an account? <Link to="/register">Register</Link></p>
            </div>
            </div>
    );
}

            
export default Login;
    