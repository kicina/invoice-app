import express from "express";
import cors from "cors";
import multer from "multer";
import nodemailer from "nodemailer";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 4000; // 🔹 free port
const upload = multer({ dest: "uploads/" });

// ✅ CORS setup so React at localhost:3000 can talk
app.use(
  cors({
    origin: "http://localhost:3000",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

app.post("/send-email", upload.array("files"), async (req, res) => {
  const { clientName, clientEmail, invoiceTotal } = req.body;
  const files = req.files || [];

  try {
    // ⚡ Gmail transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // your Gmail
        pass: process.env.EMAIL_PASS, // your Gmail App Password
      },
    });

    // ⚡ Map attachments
    const attachments = files.map((f) => ({
      filename: f.originalname,
      path: f.path,
    }));

    // ⚡ Send the email
    await transporter.sendMail({
      from: `"Invoice App" <${process.env.EMAIL_USER}>`,
      to: clientEmail,
      subject: `Invoice from ${clientName}`,
      text: `Hello ${clientName},\n\nHere’s your invoice. Total: $${invoiceTotal}`,
      attachments,
    });

    // ⚡ Clean up uploaded files
    files.forEach((f) => fs.unlinkSync(f.path));

    res.json({ success: true, message: "Email sent successfully!" });
  } catch (err) {
    console.error("Email send error:", err);
    // Clean up files even if email failed
    files.forEach((f) => fs.unlinkSync(f.path));
    res.status(500).json({ success: false, message: err.message });
  }
});

app.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
