import express from "express";
const app = express();


app.get("/", (req, res) => {
 res.json({ message: "API is running" });
});

app.listen(9000, () => {
 console.log("server is running on port 9000");
});
