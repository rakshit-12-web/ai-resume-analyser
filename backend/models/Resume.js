const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    fileName: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileId: { type: String }, 

    atsScore: { type: Number },
    summary: { type: String },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    missingSkills: { type: [String], default: [] },
    improvements: { type: [String], default: [] },
    recommendedRoles: { type: [String], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Resume", resumeSchema);
