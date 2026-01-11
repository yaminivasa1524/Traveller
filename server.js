const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const nodemailer = require("nodemailer");
const QRCode = require("qrcode");


const app = express();
const PORT = 3000;

// ================= MIDDLEWARE =================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ================= FILE STORAGE =================
const USERS_FILE = path.join(__dirname, "users.json");

if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, JSON.stringify([]));
}

const getUsers = () => JSON.parse(fs.readFileSync(USERS_FILE));
const saveUsers = (users) =>
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));

// ================= EMAIL SETUP =================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "yaminivasa1524@gmail.com",
    pass: "cjpbxytbrosyelfz" // App Password
  }
});

// ================= REGISTER =================
app.post("/register", (req, res) => {
    const { name, email, password } = req.body;

    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));

    // Check if email already exists
    const userExists = users.find(u => u.email === email);
    if (userExists) {
        return res.json({ success: false, message: "User already exists" });
    }

    users.push({ name, email, password });
    fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

    res.json({ success: true, message: "Registration successful" });
});


// ================= QR CODE =================
app.get("/qr", async (req, res) => {
  try {
const url = "http://192.168.0.6:3000";
    const qr = await QRCode.toDataURL(url);
    res.send(`
      <h2>Scan to Open Website ✈️</h2>
      <img src="${qr}" />
    `);
  } catch (err) {
    res.status(500).send("QR generation failed");
  }
});


// ================= LOGIN =================
app.post("/login", (req, res) => {
    const { email, password } = req.body;

    const users = JSON.parse(fs.readFileSync("users.json", "utf-8"));

    const validUser = users.find(
        u => u.email === email && u.password === password
    );

    if (!validUser) {
        return res.json({ success: false, message: "Invalid email or password" });
    }

    res.json({
        success: true,
        message: "Login successful",
        user: validUser.name
    });
});

// ================= CONTACT / SEND MAIL =================
app.post("/send", async (req, res) => {
  const { name, email, address, message } = req.body;

  try {
    await transporter.sendMail({
      from: "yaminivasa1524@gmail.com",
      to: "owneremail@gmail.com",
      replyTo: email,
      subject: "✈️ Travel Website Message",
      text: `
New Contact Message ✈️

Name: ${name}
Email: ${email}
Address: ${address}

Message:
${message}
      `
    });

    res.json({ success: true, message: "Mail sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Mail failed" });
  }
});

// ================= SERVER =================
app.listen(PORT, () => {
  console.log(`✈️ Server running at http://localhost:${PORT}`);
});
