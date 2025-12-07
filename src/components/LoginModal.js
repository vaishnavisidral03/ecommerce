// components/LoginModal.js
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContextProvider';
import SignupModal from './SignupModal';
import '../styles/AuthModal.css';

export default function LoginModal({ isOpen, setIsOpen }) {
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [showSignup, setShowSignup] = useState(false);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }
        
        if (!formData.password) {
            newErrors.password = 'Password is required';
        }
        
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const newErrors = validateForm();
        
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        const result = await login(formData.email, formData.password);
        setLoading(false);

        if (result.success) {
            setIsOpen(false);
            setFormData({ email: '', password: '' });
        } else {
            setErrors({ general: result.message });
        }
    };

    const handleClose = () => {
        setIsOpen(false);
        setShowSignup(false);
        setFormData({ email: '', password: '' });
        setErrors({});
    };

    if (showSignup) {
        return (
            <SignupModal 
                isOpen={true} 
                setIsOpen={setIsOpen}
                onBackToLogin={() => setShowSignup(false)}
            />
        );
    }

    return (
        <div className="auth-modal-overlay" onClick={handleClose}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
                <div className="auth-modal-header">
                    <h2>Welcome Back!</h2>
                    <button className="close-btn" onClick={handleClose}>×</button>
                </div>
                
                <form onSubmit={handleSubmit} className="auth-form">
                    {errors.general && (
                        <div className="error-message general-error">{errors.general}</div>
                    )}
                    
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={errors.email ? 'error' : ''}
                            placeholder="Enter your email"
                        />
                        {errors.email && <span className="error-message">{errors.email}</span>}
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={errors.password ? 'error' : ''}
                            placeholder="Enter your password"
                        />
                        {errors.password && <span className="error-message">{errors.password}</span>}
                    </div>

                    <div className="forgot-password">
                        <a href="#" onClick={(e) => e.preventDefault()}>Forgot Password?</a>
                    </div>

                    <button 
                        type="submit" 
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                <div className="auth-divider">
                    <span>Don't have an account?</span>
                </div>

                <button 
                    className="auth-switch-btn"
                    onClick={() => setShowSignup(true)}
                >
                    Sign Up
                </button>
            </div>
        </div>
    );
}