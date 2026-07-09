import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Dashboard.css';

function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-kicker">HumLife360</p>
          <h1>Welcome, {user?.fullName || user?.firstName || 'User'}</h1>
        </div>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="profile-card">
          <div className="avatar">
            {user?.photo ? (
              <img src={user.photo} alt={user.fullName} />
            ) : (
              <span>{user?.firstName?.[0] || 'U'}</span>
            )}
          </div>
          <div className="profile-details">
            <h2>{user?.fullName}</h2>
            <p>{user?.email}</p>
            <div className="profile-tags">
              <span>{user?.userType}</span>
              {user?.userRole && user.userRole !== 'None' && <span>{user.userRole}</span>}
              {user?.gender && <span>{user.gender}</span>}
            </div>
          </div>
        </section>

        <section className="info-grid">
          <article className="info-card">
            <h3>Login ID</h3>
            <p>{user?.loginId}</p>
          </article>
          <article className="info-card">
            <h3>User ID</h3>
            <p>{user?.userId}</p>
          </article>
          <article className="info-card">
            <h3>Account Type</h3>
            <p>{user?.userType}</p>
          </article>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
