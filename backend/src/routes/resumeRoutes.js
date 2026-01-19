const express = require("express");
const path = require("path");
const fs = require("fs");
const upload = require("../config/multer");
const { protect } = require("../middleware/authMiddleware");
const Resume = require("../models/Resume");

const router = express.Router();


router.post("/upload", protect, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const resume = await Resume.create({
      ...req.body,
      file: req.file.filename, 
      uploadedBy: req.user.id,
    });

    res.status(201).json(resume);
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Upload failed" });
  }
});


router.get("/", protect, async (req, res) => {
  try {
    const resumes = await Resume.find();

    res.json(
      resumes.map((r) => ({
        _id: r._id, 
        name: r.name,
        email: r.email,
        department: r.department,
        year: r.year,
        skills: r.skills,
        uploadedBy: r.uploadedBy || "Unknown",
        fileURL: r.file
          ? `${req.protocol}://${req.get("host")}/uploads/${r.file}`
          : null,
      }))
    );
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ message: "Failed to fetch resumes" });
  }
});


router.get("/download/:id", protect, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: "Resume not found" });

    const filePath = path.join("src/uploads", resume.file);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found" });
    }

    res.download(filePath);
  } catch (err) {
    console.error("Download error:", err);
    res.status(500).json({ message: "Download failed" });
  }
});


router.delete("/:id", protect, async (req, res) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) return res.status(404).json({ message: "Resume not found" });

    const filePath = path.join("src/uploads", resume.file);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    await resume.deleteOne();

    res.json({ message: "Resume deleted successfully" });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;
