import {useState} from "react";
import {useNavigate, Link} from "react-router-dom";  


function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

    function handleRegister() {
        if (!username || !email || !password) {
            setError("Please fill in all fields");
            return;
        }
        fetch("http://localhost:5000/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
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
                <h1 className="auth-title">Create an account</h1>
                <p className="auth-subtitle">Sign up to get started</p>
                {error && <div className="auth-error">{error}</div>}
                <div className="auth-field">
                    <label>Username</label>
                    <input
                    className="task-input"
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                />
                </div>
                <div className="auth-field">
                    <label>Email</label>
                <input
                    className="task-input"
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                />
                </div>
                <div className="auth-field">
                    <label>Password</label>
                <input
                    className="task-input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleRegister()}  
                />
            </div>
            <button className="add-btn auth-button" onClick={handleRegister}>Register</button>
            <p className="auth-switch">
                Already have an account? <Link to="/">Log in here</Link>
            </p>
        </div>
        </div>
    );
}

export default Register;
