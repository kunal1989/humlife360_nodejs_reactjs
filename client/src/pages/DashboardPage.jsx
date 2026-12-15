import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BloodGlucoseForm from '../components/BloodGlucoseForm';
import ActivityForm from '../components/ActivityForm';
import BloodGlucoseTrends from '../components/BloodGlucoseTrends';
import DashboardHome from '../components/DashboardHome';
import { fetchFastingAverage } from '../api/bloodGlucose';
import { NAV_ITEMS, TODAY_SUBMENU } from '../constants/navigation';
import { useAuth } from '../context/AuthContext';
import { periodToDays } from '../utils/bloodGlucoseFormat';
import '../styles/Dashboard.css';

const BASE_STATS_ROWS = [
  [
    { label: 'Weight', value: '100kg' },
    { label: 'BMI', value: '--.-' },
    { label: 'HbA1c', value: '10.0' },
  ],
  [
    { label: 'Fasting', value: '---', key: 'fasting' },
    { label: 'Food Cals', value: '----' },
    { label: 'Activity Cals', value: '----' },
  ],
  [
    { label: 'BBP followed', value: '--%' },
    { label: 'Data Entered', value: '0%' },
    { label: 'Meds. Taken', value: '--%' },
  ],
];

const PERIOD_OPTIONS = ['7 days', '15 days', '30 days'];

function DashboardPage() {
  console.log('DashboardPage component rendered');
  const navigate = useNavigate();
  const { user, logout, token } = useAuth();
  const [activePeriod, setActivePeriod] = useState('7 days');
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [todaySubView, setTodaySubView] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [fastingAverage, setFastingAverage] = useState(null);
  const [loadingFastingAverage, setLoadingFastingAverage] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  const displayName = user?.fullName || user?.firstName || 'User';
  const firstName = user?.firstName || displayName.split(' ')[0];
  const profilePhoto = user?.photo || '/images/profile-male.png';

  useEffect(() => {
    console.log('DashboardPage component userEffect');
    if (!token) {
      return undefined;
    }

    let cancelled = false;

    const loadFastingAverage = async () => {
      setLoadingFastingAverage(true);
      try {
        const days = periodToDays(activePeriod);
        const response = await fetchFastingAverage(token, days);
        if (!cancelled) {
          setFastingAverage(response.data.stats?.average ?? null);
        }
      } catch {
        if (!cancelled) {
          setFastingAverage(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingFastingAverage(false);
        }
      }
    };

    loadFastingAverage();

    return () => {
      console.log('DashboardPage component cleanup');
      cancelled = true;
    };
  }, [token, activePeriod]);

  const statsRows = useMemo(() => {
    const fastingDisplay = loadingFastingAverage
      ? '...'
      : fastingAverage !== null
        ? `${fastingAverage} mg/dL`
        : '---';

    return BASE_STATS_ROWS.map((row) =>
      row.map((stat) => (stat.key === 'fasting' ? { ...stat, value: fastingDisplay } : stat))
    );
  }, [fastingAverage, loadingFastingAverage]);

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  useEffect(() => {
    if (!profileMenuOpen) {
      return undefined;
    }

    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileMenuOpen]);

  const handleNavClick = (navId) => {
    setActiveNav(navId);
    setTodaySubView(navId === 'Today' ? 'blood-glucose' : null);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const handleTodaySubClick = (subId) => {
    setActiveNav('Today');
    setTodaySubView(subId);
    setMobileMenuOpen(false);
  };

  const showBloodGlucose = activeNav === 'Today' && todaySubView === 'blood-glucose';
  const showActivity = activeNav === 'Today' && todaySubView === 'activity';
  const showTrends = activeNav === 'Trends';

  const renderMainContent = () => {
    if (showBloodGlucose) {
      return <BloodGlucoseForm />;
    }
    if(showActivity){
      return <ActivityForm />;
    }
    if (showTrends) {
      return <BloodGlucoseTrends />;
    }
    return <DashboardHome firstName={firstName} />;
  };

  return (
    <div className="hl360-dashboard">
      <header className="hl360-topnav">
        <div className="hl360-topnav__left">
          <button
            type="button"
            className="hl360-menu-toggle"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>

          <button
            type="button"
            className={`hl360-nav-brand ${activeNav === 'Dashboard' ? 'is-active' : ''}`}
            onClick={() => handleNavClick('Dashboard')}
          >
            <img src="/images/app.png" alt="HumLife360" className="hl360-nav-brand__logo" />
            <span>Dashboard</span>
          </button>

          <nav className={`hl360-nav ${mobileMenuOpen ? 'is-open' : ''}`}>
            {NAV_ITEMS.slice(1).map((item) => (
              <div key={item.id} className="hl360-nav__group">
                <button
                  type="button"
                  className={`hl360-nav__item ${activeNav === item.id ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  {item.label}
                </button>

                {item.id === 'Today' && activeNav === 'Today' && (
                  <div className="hl360-submenu">
                    {TODAY_SUBMENU.map((subItem) => (
                      <button
                        key={subItem.id}
                        type="button"
                        className={`hl360-submenu__item ${
                          todaySubView === subItem.id ? 'is-active' : ''
                        }`}
                        onClick={() => handleTodaySubClick(subItem.id)}
                      >
                        {subItem.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="hl360-profile-wrap" ref={profileMenuRef}>
          <button
            type="button"
            className={`hl360-user-chip ${profileMenuOpen ? 'is-open' : ''}`}
            onClick={() => setProfileMenuOpen((open) => !open)}
            aria-expanded={profileMenuOpen}
            aria-haspopup="true"
            title="Profile"
          >
            <span className="hl360-user-chip__avatar">
              <img src={profilePhoto} alt={displayName} />
            </span>
            <span className="hl360-user-chip__name">{displayName}</span>
          </button>

          {profileMenuOpen && (
            <div className="hl360-profile-menu">
              <button type="button" className="hl360-profile-menu__item" onClick={handleLogout}>
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {mobileMenuOpen && (
        <button
          type="button"
          className="hl360-nav-overlay"
          aria-label="Close menu overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className={`hl360-subnav ${activeNav === 'Today' ? 'is-visible' : ''}`}>
        {activeNav === 'Today' &&
          TODAY_SUBMENU.map((subItem) => (
            <button
              key={subItem.id}
              type="button"
              className={`hl360-subnav__item ${todaySubView === subItem.id ? 'is-active' : ''}`}
              onClick={() => handleTodaySubClick(subItem.id)}
            >
              {subItem.label}
            </button>
          ))}
      </div>

      <main className="hl360-main">
        <aside className="hl360-sidebar">
          <section className="hl360-profile-card">
            <div className="hl360-profile-card__avatar-wrap">
              <div className="hl360-profile-card__avatar">
                <img src={profilePhoto} alt={displayName} />
              </div>
            </div>

            <div className="hl360-profile-card__body">
              <h2>{displayName}</h2>
              <p className="hl360-profile-card__meta">63 years, Jersey City</p>

              <div className="hl360-plan-banner">
                Take 10 minutes in the morning to plan your day.
              </div>

              <div className="hl360-period-toggle">
                {PERIOD_OPTIONS.map((period) => (
                  <button
                    key={period}
                    type="button"
                    className={activePeriod === period ? 'is-active' : ''}
                    onClick={() => setActivePeriod(period)}
                  >
                    {period}
                  </button>
                ))}
              </div>

              <div className="hl360-stats-panel">
                {statsRows.map((row, rowIndex) => (
                  <div key={row.map((cell) => cell.label).join('-')} className="hl360-stats-row-wrap">
                    <ul className="hl360-stats-row">
                      {row.map((stat) => (
                        <li key={stat.label} className="hl360-stat-cell">
                          <span className="hl360-stat-cell__label">{stat.label}</span>
                          <strong className="hl360-stat-cell__value">{stat.value}</strong>
                        </li>
                      ))}
                    </ul>
                    {rowIndex < statsRows.length - 1 && <hr className="hl360-stats-divider" />}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </aside>

        <section className="hl360-content">{renderMainContent()}</section>
      </main>

      <footer className="hl360-footer">
        <div className="hl360-footer__links">
          <button type="button">Terms of Use</button>
          <button type="button">Contact us</button>
        </div>
        <p>
          Copyright 2020 <span>HumLife360</span> All Rights Reserved
        </p>
      </footer>
    </div>
  );
}

export default DashboardPage;
