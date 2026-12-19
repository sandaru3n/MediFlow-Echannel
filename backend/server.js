import express from "express";
import cors from "cors";
import { ErrorHandler } from "./middlewares/Errorhandler.js";

const app = express();

app.use(express.json());

app.use(cors({
  origin: ["http://localhost:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
}));

app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

app.use(ErrorHandler);

app.listen(9000, () => {
  console.log("server is running on port 9000");
});