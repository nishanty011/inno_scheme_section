import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../utils/api';
import './Auth.css';

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await authAPI.login(form);
            if (res.token) {
                login(res.token, res.user);
                navigate('/schemes');
            } else {
                setError(res.message || 'Login failed');
            }
        } catch {
            setError('Network error. Please try again.');
        }
        setLoading(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-header">
                    <span className="auth-icon">🔐</span>
                    <h1>Citizen Login</h1>
                    <p>Log in to access the latest government schemes</p>
                </div>
                {error && <div className="auth-error">⚠️ {error}</div>}
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email" name="email" placeholder="Enter your email"
                            value={form.email} onChange={handleChange} required
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password" name="password" placeholder="Enter your password"
                            value={form.password} onChange={handleChange} required
                        />
                    </div>
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login & View Schemes →'}
                    </button>
                </form>
                <p className="auth-switch">
                    New citizen? <Link to="/register">Register here</Link>
                </p>
            </div>
        </div>
    );
}
