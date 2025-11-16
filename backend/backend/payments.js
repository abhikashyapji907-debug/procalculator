import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import { User } from "./db.js";

const router = express.Router();

const razor = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_SECRET
});

router.post("/create-order", async (req,res)=>{
    const { amount } = req.body;

    try {
        const order = await razor.orders.create({
            amount: amount*100,
            currency:"INR",
            receipt: "rcpt_"+Date.now()
        });

        return res.json(order);
    } catch (e){
        return res.json({ ok:false, msg:"Order creation failed" });
    }
});

router.post("/verify", async (req,res)=>{
    try{
        const { email, razorpay_order_id, razorpay_payment_id, razorpay_signature, plan, amount } = req.body;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expected = crypto
            .createHmac("sha256", process.env.RAZORPAY_SECRET)
            .update(sign)
            .digest("hex");

        if(expected !== razorpay_signature)
            return res.json({ ok:false, msg:"Signature mismatch" });

        const u = await User.findOne({ email });

        u.pro = true;
        if(!u.receipts) u.receipts = [];
        u.receipts.push({
            id: razorpay_payment_id,
            amount,
            plan,
            date: Date.now()
        });

        await u.save();

        return res.json({ ok:true });

    } catch(e){
        return res.json({ ok:false, msg:"Verification error" });
    }
});

export default router;
