const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app=express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => {
    console.log("MongoDB Connected");
    console.log("Connected DB:", mongoose.connection.name);
})
.catch(err => {
    console.error("Connection Error:", err);
});

const UserSchema = new mongoose.Schema({
  name: String,
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  phoneNumber: String,
  contacts: [String]
});
const User = mongoose.model('User', UserSchema);

const AlertSchema = new mongoose.Schema({
  username: String,
  status: String,
  location: { lat: Number, lng: Number },
  timestamp: { type: Date, default: Date.now }
});
const Alert = mongoose.model('Alert', AlertSchema);



app.post('/api/register', async (req, res) => {
  try {
    const { name, username, password, phoneNumber, contacts } = req.body;
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      username,
      password: hashedPassword,
      phoneNumber,
      contacts
    });
    await newUser.save();
    res.status(201).json({ message: "Account created successfully!" });
  } catch (err) {
    res.status(400).json({ error: "Username already exists or invalid data." });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ error: "Incorrect password" });

    res.json({ 
      message: "Login successful!", 
      user: { name: user.name, username: user.username, contacts: user.contacts } 
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

app.post('/api/sos', async (req, res) => {
  const { username, location } = req.body;

  try {
    const user = await User.findOne({ username });

    if (!user) {
      return res.status(404).json({
        error: "User profile not found"
      });
    }

    const newAlert = new Alert({
      username,
      status: "EMERGENCY",
      location
    });

    await newAlert.save();

    res.json({
      message: `SOS alert sent successfully to ${user.contacts.filter(Boolean).length} emergency contacts!`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to process SOS request"
    });
  }
});

app.listen(5000,()=>console.log("Server started on port 5000"));