const pdfParse = require("pdf-parse");
const Resume = require("../models/Resume");
const imagekit = require("../config/imagekit");
const groq = require("../config/groq"); // 


const buildPrompt = (resumeText) => `
You are an ATS (Applicant Tracking System) resume analyzer.

Analyze this resume text and return ONLY a JSON object (no markdown, no extra text) in this exact format:

{
  "atsScore": <number between 0 and 100>,
  "summary": "<2-3 sentence summary of the candidate>",
  "strengths": ["...", "...", "..."],
  "weaknesses": ["...", "...", "..."],
  "missingSkills": ["...", "...", "..."],
  "improvements": ["...", "...", "..."],
  "recommendedRoles": ["...", "...", "..."]
}

Resume Text:
"""
${resumeText}
"""
`;


exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

   
    const uploaded = await imagekit.upload({
      file: req.file.buffer.toString("base64"),
      fileName: `resume_${Date.now()}.pdf`,
      folder: "/resumes"
    });

    
    const pdfData = await pdfParse(req.file.buffer);
    const resumeText = pdfData.text;

    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ message: "Could not read text from this PDF" });
    }

    
    const prompt = buildPrompt(resumeText);

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", 
      temperature: 0.3
    });

    let responseText = completion.choices[0].message.content;

   
    responseText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();

    const analysis = JSON.parse(responseText);

   
    const resume = await Resume.create({
      userId: req.userId,
      fileName: req.file.originalname,
      fileUrl: uploaded.url,
      fileId: uploaded.fileId,
      atsScore: analysis.atsScore,
      summary: analysis.summary,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      missingSkills: analysis.missingSkills,
      improvements: analysis.improvements,
      recommendedRoles: analysis.recommendedRoles
    });

    res.status(201).json({ message: "Resume analyzed", resume });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Something went wrong while analyzing resume" });
  }
};


exports.getHistory = async (req, res) => {
  const resumes = await Resume.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ resumes });
};


exports.getResumeById = async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.userId });

  if (!resume) {
    return res.status(404).json({ message: "Resume not found" });
  }

  res.json({ resume });
};

exports.deleteResume = async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, userId: req.userId });

  if (!resume) {
    return res.status(404).json({ message: "Resume not found" });
  }


  if (resume.fileId) {
    try {
      await imagekit.deleteFile(resume.fileId);
    } catch (err) {
      console.log("ImageKit delete failed:", err.message);
    }
  }

  await resume.deleteOne();

  res.json({ message: "Resume deleted" });
};
