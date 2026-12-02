import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import { requireAuth } from "./middleware/auth.js";

dotenv.config();

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
app.use("/api/auth", authRoutes);

const roomSchema = new mongoose.Schema(
  {
    roomNumber: { type: String, required: true, unique: true, trim: true },
    floor: { type: Number, required: true, min: 1 },
    roomType: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      required: true,
      enum: ["ว่าง", "มีผู้เช่า"]
    }
  },
  { timestamps: true }
);

const Room = mongoose.model("Room", roomSchema);

app.get("/api/rooms", requireAuth, async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: "ไม่สามารถดึงข้อมูลห้องพักได้" });
  }
});

app.post("/api/rooms", requireAuth, async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (error) {
    const message =
      error.code === 11000 ? "เลขห้องนี้มีอยู่แล้ว" : "เพิ่มข้อมูลห้องพักไม่สำเร็จ";
    res.status(400).json({ message });
  }
});

app.put("/api/rooms/:id", requireAuth, async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!room) {
      return res.status(404).json({ message: "ไม่พบห้องพัก" });
    }

    res.json(room);
  } catch (error) {
    const message =
      error.code === 11000 ? "เลขห้องนี้มีอยู่แล้ว" : "แก้ไขข้อมูลห้องพักไม่สำเร็จ";
    res.status(400).json({ message });
  }
});

app.delete("/api/rooms/:id", requireAuth, async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "ไม่พบห้องพัก" });
    }

    res.json({ message: "ลบข้อมูลสำเร็จ" });
  } catch (error) {
    res.status(500).json({ message: "ลบข้อมูลไม่สำเร็จ" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({ message: "Dormitory API is running" });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dormitory_db";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Backend running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
