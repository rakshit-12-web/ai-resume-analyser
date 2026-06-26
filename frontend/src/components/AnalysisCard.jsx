
const AnalysisCard = ({ title, text, list, icon }) => {
  return (
    <div className="card analysis-card">
      <h3>
        <span className="analysis-card-icon">{icon}</span> {title}
      </h3>

      {text && <p>{text}</p>}

      {list && (
        <ul>
          {list.map((item, i) => (
            <li key={i} style={{ animationDelay: `${i * 0.05}s` }}>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AnalysisCard;
