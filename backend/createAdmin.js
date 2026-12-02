import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/dormitory_db";

try {
  await mongoose.connect(uri);
  const password = await bcrypt.hash("admin123", 12);
  await User.findOneAndUpdate(
    { username: "admin" },
    { username: "admin", password, name: "ผู้ดูแลระบบ", role: "admin" },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  console.log("สร้าง/อัปเดต Admin สำเร็จ: admin / admin123");
} catch (error) {
  console.error("สร้าง Admin ไม่สำเร็จ:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
