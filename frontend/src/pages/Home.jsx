import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

export default function Home() {
    const { isLoggedIn, user } = useAuth();

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-badge">🇮🇳 Official Government Schemes Portal</div>
                <h1 className="hero-title">
                    Know Your <span className="highlight">Rights & Benefits</span>
                </h1>
                <p className="hero-subtitle">
                    Stay updated with the latest government schemes, announcements, and initiatives
                    released by the Press Information Bureau of India — tailored for your state.
                </p>
                <div className="hero-actions">
                    {isLoggedIn ? (
                        <Link to="/schemes" className="cta-btn primary">
                            📋 View Schemes for {user?.state} →
                        </Link>
                    ) : (
                        <>
                            <Link to="/register" className="cta-btn primary">Register as Citizen →</Link>
                            <Link to="/login" className="cta-btn secondary">Already Registered</Link>
                        </>
                    )}
                </div>
                <div className="hero-stats">
                    <div className="stat"><span>1000+</span><p>Active Schemes</p></div>
                    <div className="stat"><span>28</span><p>States Covered</p></div>
                    <div className="stat"><span>Live</span><p>PIB Updates</p></div>
                </div>
            </section>

            {/* Sectors */}
            <section className="sectors-section">
                <h2>Explore Scheme Categories</h2>
                <p className="section-sub">Real-time updates from Press Information Bureau, Government of India</p>
                <div className="sectors-grid">
                    {[
                        { icon: '🌾', name: 'Farming', desc: 'PM-KISAN, crop insurance, irrigation schemes', color: '#22c55e' },
                        { icon: '📚', name: 'Education', desc: 'Scholarships, skill development, digital education', color: '#3b82f6' },
                        { icon: '💰', name: 'Financial', desc: 'Jan Dhan, MUDRA, startup & MSME loans', color: '#f59e0b' },
                        { icon: '🏗️', name: 'Development', desc: 'Rural infra, housing, smart cities, water supply', color: '#8b5cf6' },
                        { icon: '🏥', name: 'Health', desc: 'Ayushman Bharat, nutrition, wellness programs', color: '#ef4444' },
                        { icon: '👩', name: 'Women', desc: 'Mahila schemes, Beti Bachao, Ujjwala Yojana', color: '#ec4899' },
                    ].map((s) => (
                        <div className="sector-card" key={s.name} style={{ '--accent': s.color }}>
                            <span className="sector-icon">{s.icon}</span>
                            <h3>{s.name}</h3>
                            <p>{s.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Source Banner */}
            <section className="source-banner">
                <div className="source-content">
                    <span className="source-icon">📰</span>
                    <div>
                        <h3>100% Official Government Source</h3>
                        <p>All scheme data is sourced directly from the <strong>Press Information Bureau (PIB)</strong> — the official media wing of the Government of India</p>
                    </div>
                    <a href="https://pib.gov.in" target="_blank" rel="noreferrer" className="source-link">
                        Visit PIB →
                    </a>
                </div>
            </section>
        </div>
    );
}
