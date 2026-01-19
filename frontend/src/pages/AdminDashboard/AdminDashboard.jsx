import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }

    if (role !== "admin") {
      navigate("/dashboard");
      return;
    }

    fetchResumes();
  }, [token, role]);

  const fetchResumes = async () => {
    try {
      const res = await axios.get("http://localhost:5002/api/resumes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log(res.data)
      setResumes(res.data);
    } catch (error) {
      console.error("Fetch resumes error:", error);
      if (error.response?.status === 401) {
        localStorage.clear();
        navigate("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this resume?")) return;

    try {
      await axios.delete(`http://localhost:5002/api/resumes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchResumes();
    } catch (error) {
      console.error("Delete failed:", error);
    }
  };

  // ✅ Download using direct fileURL
  const handleDownload = (fileURL, name) => {
    const link = document.createElement("a");
    link.href = fileURL;
    link.download = name || "resume.pdf"; // optional: save as original name
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!token || role !== "admin") {
    return (
      <div className="admin-dashboard">
        <div className="admin-header">
          <h1>Access Denied</h1>
          <p className="subtitle">Admin access required</p>
          <button
            className="btn-download"
            onClick={() => navigate("/")}
            style={{ marginTop: "20px", width: "200px" }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p className="subtitle">Manage all uploaded resumes</p>
        <p className="admin-role">Logged in as: {role}</p>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <div className="spinner" />
          <p>Loading resumes...</p>
        </div>
      ) : resumes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <h3>No resumes found</h3>
          <p>Uploaded resumes will appear here.</p>
        </div>
      ) : (
        <div className="resumes-grid">
          {resumes.map((resume) => (
            <div className="resume-card" key={resume.id}>
              <h3 style={{color:"black"}}>{resume.name}</h3>
{/* 
              <p style={{color:"black"}}>
                <b>Uploaded By:</b> {resume.uploadedBy || "Unknown"}
              </p> */}

              <p style={{color:"black"}}>{resume.email || "No email provided"}</p>

              <p style={{color:"black"}}>
                <b>Department:</b> {resume.department || "N/A"}
              </p>

              <p style={{color:"black"}}>
                <b>Year:</b> {resume.year || "N/A"}
              </p>

              <p style={{color:"black"}}>
                <b>Skills:</b> {resume.skills || "N/A"}
              </p>

              <div className="resume-actions">
                {resume.fileURL && (
                  <button
                    className="btn-download"
                    onClick={() => handleDownload(resume.fileURL, resume.name)}
                  >
                    Download PDF
                  </button>
                )}
                <button
                  className="btn-delete"
                  onClick={() => handleDelete(resume.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
