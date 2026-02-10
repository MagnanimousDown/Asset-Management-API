import { Router } from "express";
import prisma from "../lib/prisma.js";
import { userMiddleware } from "../middlewares/middleware.js";
import { type authRequest } from "../middlewares/middleware.js";
import * as z from "zod";

const router = Router();

const UserInput = z.object({
    couponId: z.number().int().positive()
})

router.get("/get-coupons", userMiddleware, async (req, res) => {

    const response = await prisma.coupon.findMany({
        omit: {
            totalQuantity: true
        },
        where: {
            remainingQuantity: {
                gt: 0
            }
        }
    })

    if (response.length === 0) {
        return res.status(200).json({
            message: "No coupons available"
        })
    }

    return res.status(200).json({
        response
    })
});

router.post("/buy-coupon/:couponId", userMiddleware, async (req: authRequest, res) => {
    const couponId = Number(req.params.couponId);
    const userId = req.user!.userId;
    
    const { success } = UserInput.safeParse({ couponId })

    if (!success) {
        return res.status(400).json({
            message: "Invalid Input"
        })
    }

    try {
        await prisma.$transaction(async (tx) => {
            // 1. Check if the remaining quantity is > 0
            const couponQuantity = await tx.coupon.findUnique({
                where: {
                    id: couponId
                },
                select: {
                    remainingQuantity: true
                }
            })
            
            if (!couponQuantity) {
                throw new Error("COUPON_NOT_FOUND");
            }

            if (couponQuantity.remainingQuantity === 0) {
                throw new Error("OUT_OF_STOCK");
            }

            // 2. Check if coupon already claimed earlier by the user
            const isAlreadyClaimed = await tx.couponClaim.findUnique({
                where: {
                    userId_couponId: {
                        userId: userId,
                        couponId: couponId
                    }
                }
            })

            if (isAlreadyClaimed) {
                throw new Error("ALREADY_CLAIMED")
            }

            // 3. Decrement the remaining quantity of coupon
            await tx.coupon.update({
                where: {
                    id: couponId
                },
                data: {
                    remainingQuantity: {
                        decrement: 1
                    }
                }
            })

            // 4. Add the entry to the table
            await tx.couponClaim.create({
                data: {
                    userId: userId,
                    couponId: couponId
                }
            })
        });

        return res.status(201).json({
            message: "Coupon claimed successfully"
        })

    } catch (error: any) {

        if (error.message === "OUT_OF_STOCK") {
            return res.status(409).json({
                message: "Coupon is no longer available"
            })
        }

        if (error.message === "COUPON_NOT_FOUND") {
            return res.status(404).json({
                message: "Coupon not found"
            })
        }

        if (error.message === "ALREADY_CLAIMED") {
            return res.status(409).json({
                message: "You have already claimed this coupon"
            })
        }

        return res.status(500).json({
            message: "Failed to claim coupon. Please try again."
        })
    }
})


export default router;