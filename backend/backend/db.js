import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB Connected");
    } catch (err) {
        console.log("DB Error:", err);
    }
};

const userSchema = new mongoose.Schema({
    email: String,
    password: String,
    otp: String,
    otp_expire: Date,
    pro: { type: Boolean, default: false },
    receipts: Array
});

export const User = mongoose.model("User", userSchema);
