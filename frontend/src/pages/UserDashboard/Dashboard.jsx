import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./UserDashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  // SAFELY RETRIEVE USER FROM localStorage
  const storedUser = localStorage.getItem("user");
  let user = null;

  try {
    if (storedUser ) {
      user = JSON.parse(storedUser);
    }
  } catch (err) {
    console.error("Failed to parse user from localStorage:", err);
    user = null;
  }

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  console.log("Dashboard - User:", user);
  console.log("Dashboard - Token exists:", !!token);
  console.log("Dashboard - Role:", role);

  // STATE
  const [form, setForm] = useState({
    name: user?.fullName || "",
    email: user?.email || "",
    department: "",
    year: "",
    skills: ""
  });

  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [isUploading, setIsUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // AUTH CHECK
  useEffect(() => {
    if (!user || !token) {
      console.log("No user or token found. Redirecting to login...");
      navigate("/");
    }
  }, [user, token, navigate]);

  // FILE HANDLING
  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) {
      setMessage({ text: "No file selected", type: "error" });
      return;
    }
    if (selectedFile.type !== "application/pdf") {
      setMessage({ text: "Only PDF files are allowed", type: "error" });
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      setMessage({ text: "File size must be less than 10MB", type: "error" });
      return;
    }
    setFile(selectedFile);
    setMessage({ text: "", type: "" });
  };

  const handleFileSelect = (e) => validateAndSetFile(e.target.files[0]);
  const handleDragOver = useCallback((e) => { e.preventDefault(); setIsDragOver(true); }, []);
  const handleDragLeave = useCallback((e) => { e.preventDefault(); setIsDragOver(false); }, []);
  const handleDrop = useCallback((e) => { e.preventDefault(); setIsDragOver(false); validateAndSetFile(e.dataTransfer.files[0]); }, []);

  // FORM HANDLING
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // UPLOAD
  const handleUpload = async () => {
    if (!file) return setMessage({ text: "Please upload a PDF resume", type: "error" });
    if (!form.department || !form.year || !form.skills) return setMessage({ text: "Please fill all required fields", type: "error" });

    setIsUploading(true);
    setProgress(0);

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    formData.append("resume", file);

    try {
      const response = await axios.post("http://localhost:5002/api/resumes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data", "Authorization": `Bearer ${token}` },
        onUploadProgress: (e) => { if (e.total) setProgress(Math.round((e.loaded * 100) / e.total)); }
      });
      console.log("Upload response:", response.data);
      setMessage({ text: "Resume uploaded successfully!", type: "success" });
      setFile(null);
      setProgress(0);
      setForm(prev => ({ ...prev, department: "", year: "", skills: "" }));
    } catch (error) {
      console.error("Upload error:", error.response?.data || error);
      setMessage({ text: error.response?.data?.message || "Upload failed. Please try again.", type: "error" });
    } finally {
      setIsUploading(false);
    }
  };

  // SHOW LOGIN MESSAGE IF NOT AUTHENTICATED
  if (!user || !token) {
    return (
      <div className="dashboard">
        <div className="dashboard-header">
          <h2>Authentication Required</h2>
          <p>Please login to access the dashboard</p>
          <button className="upload-button" onClick={() => navigate("/")} style={{ marginTop: "20px", width: "200px" }}>Go to Login</button>
        </div>
      </div>
    );
  }

  // DASHBOARD JSX
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Welcome back, {user.fullName || "User"}!</h2>
        <p>Complete your profile and upload your resume</p>
        <p style={{ fontSize: "14px", color: "#666", marginTop: "10px" }}>
          Email: {user.email} | Role: {role || "user"}
        </p>
      </div>

      {/* Personal Info */}
      <div className="dashboard-card">
        <h3>Personal Information</h3>
        <div className="user-form">
          <div className="form-group"><label>Full Name</label><input value={form.name} disabled className="form-input" /></div>
          <div className="form-group"><label>Email</label><input value={form.email} disabled className="form-input" /></div>
          <div className="form-group"><label>Department *</label><input name="department" value={form.department} onChange={handleChange} className="form-input" placeholder="e.g., Computer Science" required /></div>
          <div className="form-group"><label>Year of Passing *</label><input name="year" value={form.year} onChange={handleChange} className="form-input" placeholder="e.g., 2024" required /></div>
          <div className="form-group"><label>Skills *</label><textarea name="skills" value={form.skills} onChange={handleChange} className="form-textarea" placeholder="e.g., JavaScript, React, Node.js" rows="4" required /></div>
        </div>
      </div>

      {/* Resume Upload */}
      <div className="dashboard-card">
        <h3>Resume Upload</h3>
        <p>Upload your resume in PDF format (max 10MB)</p>

        <div className={`dropzone ${isDragOver ? "active" : ""} ${file ? "has-file" : ""}`} 
             onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} 
             onClick={() => document.getElementById("file-input").click()}>
          <input id="file-input" type="file" accept=".pdf" hidden onChange={handleFileSelect} />
          <div className="dropzone-content">
            <div className="upload-icon">{file ? "📄" : "📁"}</div>
            <p>{file ? file.name : "Drag & drop PDF or click to browse"}</p>
            <p>{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Only PDF files accepted"}</p>
          </div>
        </div>

        {progress > 0 && (
          <div className="upload-progress">
            <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }}></div></div>
            <div className="progress-label"><span>Uploading...</span><span>{progress}%</span></div>
          </div>
        )}

        <button className={`upload-button ${isUploading ? "uploading" : ""}`} onClick={handleUpload} disabled={isUploading || !file}>
          {isUploading ? <> <div className="spinner"></div> Uploading... </> : "Upload Resume"}
        </button>

        {message.text && <div className={`status-message ${message.type}`}>{message.text}</div>}
      </div>
    </div>
  );
};

export default Dashboard;
