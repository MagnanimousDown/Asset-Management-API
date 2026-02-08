import "dotenv/config";
import express from "express";
import userRoutes from "./routes/user.js"

const app = express();

app.use(express.json());

app.use("/api", userRoutes);

app.get("/", (req, res) => {
    res.send("Hello world!");
})

app.listen(3000, () => {
    console.log("Listening on Port 3000");
    
})