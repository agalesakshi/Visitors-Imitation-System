import React, { useState } from "react";
import "./Login.css"; 
import { useNavigate } from "react-router-dom";

import axios from "axios";

const LoginPage = ({ role }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await axios.post("http://localhost:8000/api/auth/login", {
      email,
      password,
    });

    const { token, user } = res.data;

    localStorage.setItem("token", token);
    localStorage.setItem("role", user.role);

    switch (user.role) {
      case 'admin':
        navigate('/admin');
        break;
      case 'employee':
        navigate('/employee');
        break;
      case 'supervisor':
        navigate('/supervisor');
        break;
      default:
        navigate('/');
    }
  } catch (err) {
    setMessage(err.response?.data?.msg || "Login failed ❌");
  }
};


  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h2>Welcome again</h2>
        <form onSubmit={handleLogin}>
          <h4>Log in</h4>
          <input
            type="text"
            placeholder="user name"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="forgot">Forgot your <b>password?</b></p>
          <button type="submit">Log in</button>
        </form>
        {message && <p className="message">{message}</p>}
        <p className="signup">Don't have an account? <b>Sign Up</b></p>
      </div>
    </div>
  );
};

export default LoginPage;
