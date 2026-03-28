import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebaseconfig";
import { signInWithEmailAndPassword, sendPasswordResetEmail, setPersistence, browserSessionPersistence } from "firebase/auth";
import Nav from "../components/navbar";
import Footer from "../components/footer";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email || !password) {
      Swal.fire({
        title: "All fields are required!",
        icon: "warning"
      });
      return;
    }

    if (password.length < 6) {
      Swal.fire({
        title: "Password must be at least 6 characters",
        icon: "warning"
      });
      return;
    }

    try {
      // Set persistence to browser session (logged out when tab/window is closed)
      await setPersistence(auth, browserSessionPersistence);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      console.log("Login successful:", userCredential.user);

      Swal.fire({
        title: "Login Successfully!",
        icon: "success"
      });

      navigate("/");

    } catch (error) {
      console.error(error);

      Swal.fire({
        title: "Login Failed",
        text: error.message,
        icon: "error"
      });
    }
  }

  // Forgot Password Function
  const forgotPassword = async () => {

    if (!email) {
      Swal.fire({
        title: "Enter your email first",
        icon: "warning"
      });
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);

      Swal.fire({
        title: "Password Reset Email Sent",
        text: "Check your email to reset password",
        icon: "success"
      });

    } catch (error) {
      Swal.fire({
        title: "Error",
        text: error.message,
        icon: "error"
      });
    }
  };

  return (
    <>
      <Nav />
      <div className="login-page">
        <div className="login-card">
          <h2>Welcome Back 🐾</h2>
          <p className="subtitle">Login to PetPal Care Center</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div style={{ textAlign: "right", marginBottom: "10px" }}>
              <button
                type="button"
                onClick={forgotPassword}
                style={{
                  background: "none",
                  border: "none",
                  color: "#007bff",
                  cursor: "pointer",
                  padding: 0
                }}
              >
                Forgot Password?
              </button>
            </div>

            <button type="submit" className="btn">
              Login
            </button>
          </form>

          <p className="bottom-text">
            Don’t have an account? <Link to="/register">Register</Link>
          </p>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default Login;