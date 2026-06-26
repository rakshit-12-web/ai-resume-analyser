import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import ResumeUpload from "../components/ResumeUpload";

const Dashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = async () => {
    const res = await api.get("/resume/history");
    setResumes(res.data.resumes);
    setLoading(false);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    await api.delete(`/resume/${id}`);
    setResumes((prev) => prev.filter((r) => r._id !== id));
    setDeletingId(null);
  };

  const avgScore = resumes.length
    ? Math.round(resumes.reduce((sum, r) => sum + (r.atsScore || 0), 0) / resumes.length)
    : 0;

  const scoreColor = (score) => {
    if (score >= 75) return "score-good";
    if (score >= 50) return "score-mid";
    return "score-low";
  };

  return (
    <div className="page fade-in-up">
      <div className="dashboard-hero">
        <div>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">Upload a resume and get instant AI feedback</p>
        </div>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <span className="stat-icon">📄</span>
          <div>
            <p className="stat-label">Total Reports</p>
            <p className="stat-value">{resumes.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🎯</span>
          <div>
            <p className="stat-label">Average Score</p>
            <p className="stat-value">{avgScore}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2>Upload Resume</h2>
          <ResumeUpload onUploaded={fetchHistory} />
        </div>

        <div className="card">
          <h2>Analysis History</h2>

          {loading && (
            <div className="card-loading">
              <div className="spinner"></div>
            </div>
          )}

          {!loading && resumes.length === 0 && (
            <div className="empty-state">
              <span className="empty-state-icon">📭</span>
              <p>No reports yet. Upload a resume to get started.</p>
            </div>
          )}

          <ul className="history-list">
            {resumes.map((resume, index) => (
              <li
                key={resume._id}
                className={`history-item ${deletingId === resume._id ? "removing" : ""}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <Link to={`/analysis/${resume._id}`} className="history-link">
                  <span className={`history-score-badge ${scoreColor(resume.atsScore)}`}>
                    {resume.atsScore}
                  </span>
                  <span className="history-filename">{resume.fileName}</span>
                </Link>
                <button
                  className="btn btn-danger btn-icon"
                  onClick={() => handleDelete(resume._id)}
                  title="Delete report"
                >
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
