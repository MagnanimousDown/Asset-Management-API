import { Router } from "express";
import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";
import * as z from "zod";
import bcrypt from 'bcrypt';
import { userMiddleware, type authRequest } from "../middlewares/middleware.js";

const router = Router();

const User = z.object({
    email: z.email(),
    password: z.string()
})

router.post("/signup", async (req, res) => {
    const { email, password } = req.body;

    const { success } = User.safeParse({ email, password });

    if (!success) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const response = await prisma.user.findUnique({
        where: {
            email: email
        }
    });

    if (response) {
        return res.status(409).json({
            message: "An account with this email address already exists. Please try logging in."
        })
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            email: email,
            password: hashedPassword
        }
    })

    const payload = {
        userId: user.id
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET!)

    res.status(201).json({
        message: 'Signup successful',
        token: token
    });

})

router.post("/signin", async (req, res) => {
    const { email, password } = req.body;

    const { success } = User.safeParse({ email, password });

    if (!success) {
        return res.status(400).json({
            message: "Invalid credentials"
        })
    }

    const response = await prisma.user.findUnique({
        where: {
            email: email
        }
    })

    if (!response) {
        return res.status(401).json({
            message: "Invalid email or password"
        })
    }

    const passwordResponse = await bcrypt.compare(password, response.password);

    if (!passwordResponse) {
        return res.status(401).json({
            message: "Invalid credentials"
        })
    }

    const payload = {
        userId: response.id
    }

    const token = jwt.sign(payload, process.env.JWT_SECRET!);

    res.status(201).json({
        message: 'Signin successful',
        token: token
    });
})

router.get("/my-coupons", userMiddleware, async (req: authRequest, res) => {
    const userId = req.user!.userId;

    const response = await prisma.couponClaim.findMany({
        where: {
            userId: userId
        },
        select: {
            coupon: {
                select: {
                    code: true
                }
            }
        }
    })

    return res.status(200).json({
        response
    })

})

export default router;