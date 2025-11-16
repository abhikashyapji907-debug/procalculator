import express from "express";
import { User } from "./db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

const router = express.Router();

const mailer = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASS
    }
});

function tokenGen(email){
    return jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

router.post("/send-otp", async (req,res)=>{
    const { email } = req.body;

    let otp = Math.floor(100000 + Math.random()*900000).toString();
    let expire = Date.now() + 5*60*1000;

    let u = await User.findOne({ email });
    if(!u) u = await User.create({ email });

    u.otp = otp;
    u.otp_expire = expire;
    await u.save();

    await mailer.sendMail({
        from: process.env.SMTP_EMAIL,
        to: email,
        subject: "Your Login OTP",
        text: `Your OTP is ${otp}`
    });

    return res.json({ ok: true });
});

router.post("/verify-otp", async (req,res)=>{
    const { email, otp } = req.body;

    let u = await User.findOne({ email });
    if(!u) return res.json({ ok:false, msg:"Account not found" });

    if(u.otp !== otp) return res.json({ ok:false, msg:"Wrong OTP" });
    if(Date.now() > u.otp_expire) return res.json({ ok:false, msg:"OTP expired" });

    let token = tokenGen(email);

    return res.json({ 
        ok:true, 
        token,
        user:{
            email,
            pro:u.pro,
            receipts:u.receipts
        }
    });
});

router.post("/password-login", async (req,res)=>{
    const { email, password } = req.body;

    let u = await User.findOne({ email });

    if(!u){
        const hash = await bcrypt.hash(password, 10);
        u = await User.create({ email, password:hash });
    } else {
        if(!u.password) return res.json({ ok:false, msg:"Use OTP login first" });
        const ok = await bcrypt.compare(password, u.password);
        if(!ok) return res.json({ ok:false, msg:"Wrong password" });
    }

    let token = tokenGen(email);

    return res.json({
        ok:true,
        token,
        user:{
            email,
            pro:u.pro,
            receipts:u.receipts
        }
    });
});

export default router;
