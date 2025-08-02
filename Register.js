import React, { useState, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const Register = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:8000/register", form);
      setMessage(res.data.message || "Registration successful!");
      setForm({ email: "", password: "" });

      // Auto-login after registration: 
      // Since Flask returns only message and user_id, 
      // you need to call login endpoint now to get the token and user data

      const loginRes = await axios.post("http://localhost:8000/login", form);
      const token = loginRes.data.token;

      // Extract user info from token or call a user info endpoint if exists
      // For now, we'll just store the email as user info
      
      login({ userData: { email: form.email }, token });

      navigate("/dashboard");
    } catch (error) {
      const msg = error.response?.data?.error || "Registration or login failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>Create Account</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          style={styles.input}
        />
        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? "Registering..." : "Register"}
        </button>
      </form>

      {error && <p style={styles.error}>{error}</p>}
      {message && <p style={styles.success}>{message}</p>}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: "420px",
    margin: "3rem auto",
    padding: "2rem",
    border: "1px solid #ddd",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
    fontFamily: "Segoe UI, Roboto, sans-serif",
    backgroundColor: "#fff"
  },
  heading: {
    textAlign: "center",
    marginBottom: "1.5rem",
    fontWeight: "600",
    fontSize: "1.6rem",
    color: "#333"
  },
  form: {
    display: "flex",
    flexDirection: "column",
  },
  input: {
    height: "45px",
    padding: "10px 14px",
    marginBottom: "15px",
    fontSize: "1rem",
    borderRadius: "6px",
    border: "1px solid #ccc",
    outline: "none",
    transition: "border 0.2s ease-in-out",
  },
  button: {
    height: "45px",
    fontSize: "1rem",
    backgroundColor: "#007BFF",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background-color 0.3s ease",
  },
  error: {
    color: "#e74c3c",
    marginTop: "1rem",
    textAlign: "center",
  },
  success: {
    color: "#2ecc71",
    marginTop: "1rem",
    textAlign: "center",
  },
};

export default Register;
