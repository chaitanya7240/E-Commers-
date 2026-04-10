// src/LoginModal.js
import React, { useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth, provider } from "./firebase";
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock } from 'lucide-react';

const LoginModal = ({ show, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState("");

  const handleEmailLogin = async () => {
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    try {
      let result;
      if (isRegistering) {
        result = await createUserWithEmailAndPassword(auth, email, password);
      } else {
        result = await signInWithEmailAndPassword(auth, email, password);
      }
      onLoginSuccess(result.user);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      onLoginSuccess(result.user);
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <>
          <motion.div 
            className="overlay-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          ></motion.div>
          <motion.div 
            className="modal-content"
            style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 101, width: '90%', maxWidth: '400px' }}
            initial={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
            animate={{ opacity: 1, scale: 1, y: '-50%', x: '-50%' }}
            exit={{ opacity: 0, scale: 0.95, y: '-50%', x: '-50%' }}
          >
            <div className="modal-header">
              <h2 className="modal-title">{isRegistering ? "Register" : "Login"}</h2>
              <button className="icon-btn" onClick={onClose}><X size={24}/></button>
            </div>

            {error && (
              <div style={{ backgroundColor: 'var(--danger)', color: 'white', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <div style={{ marginBottom: '12px', position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', top: '10px', left: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="custom-input"
                style={{ paddingLeft: '40px' }}
              />
            </div>

            <div style={{ marginBottom: '20px', position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', top: '10px', left: '12px', color: 'var(--text-secondary)' }} />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="custom-input"
                style={{ paddingLeft: '40px' }}
              />
            </div>

            <button
              onClick={handleEmailLogin}
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginBottom: '12px', padding: '10px' }}
            >
              {isRegistering ? "Create Account" : "Sign In"}
            </button>

            <div style={{ textAlign: 'center', margin: '16px 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>or</div>

            <button
              onClick={handleGoogleLogin}
              className="btn-secondary"
              style={{ width: '100%', justifyContent: 'center', marginBottom: '16px', padding: '10px', border: '1px solid var(--border-color)' }}
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '16px', height: '16px', marginRight: '8px' }} />
              Sign in with Google
            </button>

            <p style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              {isRegistering ? "Already have an account?" : "New to FastCart?"}{" "}
              <span
                onClick={() => { setIsRegistering(!isRegistering); setError(""); }}
                style={{ color: 'var(--accent-color)', cursor: 'pointer', fontWeight: 600 }}
              >
                {isRegistering ? "Login here" : "Register here"}
              </span>
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LoginModal;
