import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import Nav from "../components/navbar";
import { auth } from "../firebaseconfig";
import Footer from "../components/Footer";

function register() {
  let [name, setName] = useState("");
  let [email, setEmail] = useState("");
  let [password, setPassword] = useState("");
  let [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit  (e)  {
    e.preventDefault(); // 🔴 REQUIRED
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            console.log("User created:", userCredential.user);
            Swal.fire({
                title: "Sign up successfully",
                icon: "success"
            });
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: error.message,
                icon: "error"
            });
        }
    console.log("Name:", name);
    console.log("Email:", email);
    console.log("Password:", password);
    console.log("confirmPassword:",confirmPassword);
    // Firebase / API register logic here
  };

  return (
    <>
    <Nav/>
    <div className="register-page">
      <div className="register-card">
        <h2>Create Account 🐾</h2>
        <p className="subtitle">Join PetPal Care Center</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button onClick={handleSubmit} type="button" className="register-btn">
            Register
          </button>
        </form>

        <p className="bottom-text">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
    <Footer/>
    </>
  );

}

export default register;
 