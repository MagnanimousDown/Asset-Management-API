import "dotenv/config";
import express from "express";
import userRoutes from "./routes/user.js"
import couponRoutes from "./routes/coupon.js"
import type { Request, Response, NextFunction } from "express";
const app = express();

app.use(express.json());

app.use("/api", userRoutes);
app.use("/api", couponRoutes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    res.status(500).send("Something went wrong!")
})

app.listen(3000, () => {
    console.log("Listening on Port 3000");
    
})