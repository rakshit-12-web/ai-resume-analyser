import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";
import AnalysisCard from "../components/AnalysisCard";

const Analysis = () => {
  const { id } = useParams();
  const [resume, setResume] = useState(null);

  useEffect(() => {
    api.get(`/resume/${id}`).then((res) => setResume(res.data.resume));
  }, [id]);

  if (!resume) {
    return (
      <div className="page-loader">
        <div className="spinner"></div>
      </div>
    );
  }

  const score = resume.atsScore;
  const radius = 65;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const scoreClass = score >= 75 ? "score-good" : score >= 50 ? "score-mid" : "score-low";

  const sections = [
    { title: "Summary", text: resume.summary, icon: "📝" },
    { title: "Strengths", list: resume.strengths, icon: "✅" },
    { title: "Weaknesses", list: resume.weaknesses, icon: "⚠️" },
    { title: "Missing Skills", list: resume.missingSkills, icon: "🔍" },
    { title: "Suggested Improvements", list: resume.improvements, icon: "💡" },
    { title: "Recommended Job Roles", list: resume.recommendedRoles, icon: "💼" }
  ];

  return (
    <div className="page fade-in-up">
      <Link to="/dashboard" className="back-link">
        ← Back to Dashboard
      </Link>

      <h1>{resume.fileName}</h1>

      <div className="card ats-score-card">
        <div className="score-circle">
          <svg viewBox="0 0 150 150">
            <circle className="score-circle-bg" cx="75" cy="75" r={radius} />
            <circle
              className={`score-circle-fill ${scoreClass}`}
              cx="75"
              cy="75"
              r={radius}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="score-circle-label">
            <span className="score-number">{score}</span>
            <span className="score-out-of">/ 100</span>
          </div>
        </div>
        <p className="ats-score-text">ATS Compatibility Score</p>
      </div>

      <div className="analysis-sections">
        {sections.map((section, index) => (
          <div key={section.title} style={{ animationDelay: `${index * 0.08}s` }} className="fade-in-up">
            <AnalysisCard title={section.title} text={section.text} list={section.list} icon={section.icon} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Analysis;
