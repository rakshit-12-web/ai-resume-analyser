import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const ResumeUpload = ({ onUploaded }) => {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const pickFile = (selected) => {
    setError("");
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      return;
    }
    setFile(selected);
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await api.post("/resume/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      onUploaded(); // refresh history list
      navigate(`/analysis/${res.data.resume._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-box">
      <div
        className={`dropzone ${dragActive ? "drag-active" : ""} ${file ? "has-file" : ""}`}
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          pickFile(e.dataTransfer.files[0]);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          onChange={(e) => pickFile(e.target.files[0])}
          hidden
        />

        {!file ? (
          <>
            <span className="dropzone-icon">📤</span>
            <p className="dropzone-title">Drop your resume here</p>
            <p className="dropzone-subtitle">or click to browse — PDF only</p>
          </>
        ) : (
          <>
            <span className="dropzone-icon">📄</span>
            <p className="dropzone-title">{file.name}</p>
            <p className="dropzone-subtitle">Click to choose a different file</p>
          </>
        )}
      </div>

      {error && <p className="error-text shake">{error}</p>}

      <button
        className="btn btn-primary btn-full"
        onClick={handleUpload}
        disabled={!file || loading}
      >
        {loading ? (
          <>
            <span className="btn-spinner"></span> Analyzing...
          </>
        ) : (
          "Upload & Analyze"
        )}
      </button>
    </div>
  );
};

export default ResumeUpload;
