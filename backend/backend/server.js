import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./db.js";
import authRoutes from "./auth.js";
import paymentRoutes from "./payments.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get("/", (req,res)=>{
    res.send("Backend running!");
});

app.use("/auth", authRoutes);
app.use("/pay", paymentRoutes);

app.listen(8000, ()=>{
    console.log("Server running on port 8000");
});
