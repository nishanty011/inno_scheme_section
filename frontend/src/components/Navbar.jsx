import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
    const { user, logout, isLoggedIn } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <span className="brand-icon">🇮🇳</span>
                <Link to="/" className="brand-text">India Schemes</Link>
            </div>
            <div className="navbar-links">
                <Link to="/" className="nav-link">Home</Link>
                {isLoggedIn && (
                    <Link to="/schemes" className="nav-link schemes-link">
                        <span className="schemes-badge">New</span>
                        📋 Schemes
                    </Link>
                )}
                {isLoggedIn ? (
                    <div className="user-section">
                        <span className="user-greeting">👤 {user?.name}</span>
                        <span className="user-state">📍 {user?.state}</span>
                        <button onClick={handleLogout} className="logout-btn">Logout</button>
                    </div>
                ) : (
                    <div className="auth-links">
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="nav-link register-btn">Register</Link>
                    </div>
                )}
            </div>
        </nav>
    );
}
