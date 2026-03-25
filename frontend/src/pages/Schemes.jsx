import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { schemesAPI } from '../utils/api';
import './Schemes.css';

const SECTORS = [
    {
        key: 'farming',
        label: 'Farming',
        emoji: '🌾',
        color: '#22c55e',
        bg: 'linear-gradient(135deg, #052e16, #14532d)',
        border: '#16a34a',
        desc: 'PM-KISAN, crop insurance, irrigation & farmer welfare schemes',
    },
    {
        key: 'education',
        label: 'Education',
        emoji: '📚',
        color: '#60a5fa',
        bg: 'linear-gradient(135deg, #0c1a3a, #1e3a5f)',
        border: '#3b82f6',
        desc: 'Scholarships, skill development, digital & higher education',
    },
    {
        key: 'financial',
        label: 'Financial',
        emoji: '💰',
        color: '#fbbf24',
        bg: 'linear-gradient(135deg, #1c1100, #3b2400)',
        border: '#f59e0b',
        desc: 'Jan Dhan, MUDRA loans, startup India & MSME support',
    },
    {
        key: 'development',
        label: 'Development',
        emoji: '🏗️',
        color: '#a78bfa',
        bg: 'linear-gradient(135deg, #130a2e, #2e1065)',
        border: '#8b5cf6',
        desc: 'Rural infra, smart cities, roads, housing & water supply',
    },
    {
        key: 'health',
        label: 'Health',
        emoji: '🏥',
        color: '#f87171',
        bg: 'linear-gradient(135deg, #2d0909, #450a0a)',
        border: '#ef4444',
        desc: 'Ayushman Bharat, nutrition, wellness & hospital programs',
    },
    {
        key: 'women',
        label: 'Women',
        emoji: '👩',
        color: '#f472b6',
        bg: 'linear-gradient(135deg, #2d0a1e, #4a0d2e)',
        border: '#ec4899',
        desc: 'Mahila empowerment, Beti Bachao, Ujjwala & SHG schemes',
    },
];

export default function Schemes() {
    const { token, user, isLoggedIn } = useAuth();
    const navigate = useNavigate();
    const [allData, setAllData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeSector, setActiveSector] = useState(null); // null = sector grid view

    useEffect(() => {
        if (!isLoggedIn) { navigate('/login'); return; }
        fetchSchemes();
    }, [isLoggedIn]);

    const fetchSchemes = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await schemesAPI.getAllSectors(token);
            if (res.success) {
                setAllData(res.data);
            } else {
                setError(res.message || 'Failed to load schemes');
            }
        } catch {
            setError('Could not connect to server.');
        }
        setLoading(false);
    };

    const currentSector = SECTORS.find(s => s.key === activeSector);
    const sectorSchemes = allData[activeSector] || [];

    return (
        <div className="schemes-page">
            {/* Header */}
            <div className="schemes-header">
                <div>
                    <h1>🇮🇳 Latest Government Schemes</h1>
                    <p>
                        Official announcements for <strong>{user?.state}</strong> &amp; National Schemes
                    </p>
                    <div className="pib-badge">
                        📰 Live from Press Information Bureau — pib.gov.in
                    </div>
                </div>
                <button onClick={fetchSchemes} className="refresh-btn">🔄 Refresh</button>
            </div>

            {/* Loading / Error */}
            {loading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Fetching schemes from PIB...</p>
                </div>
            ) : error ? (
                <div className="error-state">
                    <p>⚠️ {error}</p>
                    <button onClick={fetchSchemes} className="retry-btn">Try Again</button>
                </div>
            ) : activeSector === null ? (
                /* ── SECTOR CARD GRID (default view) ── */
                <div className="sector-grid-view">
                    <p className="sector-hint">👇 Click a category below to view the latest schemes</p>
                    <div className="sector-big-grid">
                        {SECTORS.map(s => (
                            <div
                                key={s.key}
                                className="sector-big-card"
                                style={{ background: s.bg, '--border': s.border, '--color': s.color }}
                                onClick={() => setActiveSector(s.key)}
                            >
                                <div className="sbc-glow" style={{ background: s.color }}></div>
                                <span className="sbc-emoji">{s.emoji}</span>
                                <h2 className="sbc-label">{s.label}</h2>
                                <p className="sbc-desc">{s.desc}</p>
                                <div className="sbc-count">
                                    {allData[s.key]?.length || 0} announcements
                                </div>
                                <div className="sbc-arrow">View Schemes →</div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                /* ── SCHEME DRILLDOWN VIEW ── */
                <div className="drilldown-view">
                    {/* Back + sector title */}
                    <div
                        className="drilldown-header"
                        style={{ borderColor: currentSector.border }}
                    >
                        <button
                            className="back-btn"
                            onClick={() => setActiveSector(null)}
                            style={{ color: currentSector.color, borderColor: currentSector.border }}
                        >
                            ← Back to Categories
                        </button>
                        <div className="drilldown-title">
                            <span className="drilldown-emoji">{currentSector.emoji}</span>
                            <div>
                                <h2 style={{ color: currentSector.color }}>{currentSector.label} Schemes</h2>
                                <p>{sectorSchemes.length} announcements from PIB</p>
                            </div>
                        </div>
                    </div>

                    {/* Scheme cards */}
                    {sectorSchemes.length === 0 ? (
                        <div className="empty-state">
                            <p>📭 No recent {currentSector.label} announcements in the latest PIB feed.</p>
                            <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
                                Check back later or try refreshing.
                            </p>
                        </div>
                    ) : (
                        <div className="scheme-cards-grid">
                            {sectorSchemes.map((scheme, idx) => (
                                <SchemeCard key={idx} scheme={scheme} sector={currentSector} />
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function SchemeCard({ scheme, sector }) {
    const [expanded, setExpanded] = useState(false);
    const date = scheme.pubDate
        ? new Date(scheme.pubDate).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        })
        : 'Recent';

    return (
        <div
            className="scheme-card"
            style={{ '--card-color': sector.color, '--card-border': sector.border }}
        >
            <div className="sc-top-bar" style={{ background: sector.color }}></div>
            <div className="sc-body">
                <div className="sc-meta">
                    <span className="sc-sector-tag" style={{ color: sector.color, background: sector.bg }}>
                        {sector.emoji} {sector.label}
                    </span>
                    <span className="sc-date">📅 {date}</span>
                </div>
                <h3 className="sc-title">{scheme.title}</h3>
                {scheme.description && scheme.description !== scheme.title && (
                    <p className={`sc-desc ${expanded ? 'expanded' : ''}`}>
                        {scheme.description}
                    </p>
                )}
                <div className="sc-actions">
                    {scheme.description && scheme.description !== scheme.title && (
                        <button className="sc-expand-btn" onClick={() => setExpanded(!expanded)}>
                            {expanded ? '▲ Show Less' : '▼ Read More'}
                        </button>
                    )}
                    <a
                        href={scheme.link}
                        target="_blank"
                        rel="noreferrer"
                        className="sc-pib-link"
                        style={{ background: `${sector.color}22`, color: sector.color, borderColor: sector.border }}
                    >
                        View on PIB →
                    </a>
                </div>
            </div>
        </div>
    );
}
