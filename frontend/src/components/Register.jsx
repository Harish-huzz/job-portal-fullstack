import { useState } from "react";

function Register({ onSwitch }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/accounts/register/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        const details = Object.entries(data)
          .map(
            ([key, value]) =>
              `${key}: ${Array.isArray(value) ? value.join(", ") : value}`,
          )
          .join(" | ");

        throw new Error(details || "Registration failed.");
      }

      setMessage("Account created successfully! You can now login.");
      setForm({ username: "", email: "", password: "" });
    } catch (err) {
      setError(err.message || "Unable to register.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="fw-bold text-center mb-2">Create Account</h2>
        <p className="text-secondary text-center mb-4">Join JobPortal today</p>

        <form onSubmit={handleSubmit}>
          <label className="form-label">Username</label>
          <input
            className="form-control mb-3"
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Choose username"
            required
          />

          <label className="form-label">Email</label>
          <input
            className="form-control mb-3"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email"
            required
          />

          <label className="form-label">Password</label>
          <input
            className="form-control mb-3"
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create password (minimum 8 characters)"
            minLength={8}
            required
          />

          {error && <p className="text-danger">{error}</p>}
          {message && <p className="text-success">{message}</p>}

          <button
            className="btn btn-primary w-100 mt-2"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="text-center mt-4 mb-0">
          Already have an account?{" "}
          <button className="auth-link" onClick={onSwitch}>
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

export default Register;
