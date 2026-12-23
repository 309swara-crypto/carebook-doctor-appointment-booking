require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  specialization: { type: String, required: true },
  fees: { type: Number, required: true }
});

const Doctor = mongoose.model("Doctor", doctorSchema);
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true }
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },
    patientName: { type: String, required: true },
    phone: { type: String, required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    reason: { type: String, default: "" },
    status: { type: String, default: "Booked" }
  },
  { timestamps: true }
);

const Appointment = mongoose.model("Appointment", appointmentSchema);

async function seedDoctors() {
  const count = await Doctor.countDocuments();

  if (count === 0) {
    await Doctor.insertMany([
      { name: "Dr. Asha Naik", specialization: "Cardiologist", fees: 800 },
      { name: "Dr. Rahul Sharma", specialization: "Dermatologist", fees: 600 },
      { name: "Dr. Sneha Desai", specialization: "Pediatrician", fees: 500 }
    ]);

    console.log("Sample doctors added to MongoDB");
  }
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/auth.html"));
});

app.get("/api/doctors", async (req, res) => {
  try {
    const { search = "", specialization = "" } = req.query;
    const filter = {};

    if (specialization) {
      filter.specialization = specialization;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } }
      ];
    }

    const doctors = await Doctor.find(filter).sort({ name: 1 });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Could not load doctors" });
  }
});
app.post("/api/appointments", async (req, res) => {
  try {
    const { doctorId, patientName, phone, date, timeSlot, reason } = req.body;

    if (!doctorId || !patientName || !phone || !date || !timeSlot) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: "Booked"
    });

    if (existingAppointment) {
      return res.status(409).json({
        message: "This time slot is already booked. Please choose another slot."
      });
    }

    const appointment = await Appointment.create({
      doctorId,
      patientName,
      phone,
      date,
      timeSlot,
      reason
    });

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: "Could not book appointment" });
  }
});
app.get("/api/appointments", async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    const appointments = await Appointment.find({ phone })
      .populate("doctorId", "name specialization fees")
      .sort({ date: 1, timeSlot: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: "Could not load appointments" });
  }
});
app.patch("/api/appointments/:id/cancel", async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    appointment.status = "Cancelled";
    await appointment.save();

    res.json({
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (error) {
    res.status(500).json({ message: "Could not cancel appointment" });
  }
});
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Registration failed"
    });
  }
});
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed"
    });
  }
});       
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    await seedDoctors();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();