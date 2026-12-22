import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ErrorHandler } from "./middlewares/Errorhandler.js";
import PatientRoute from "./routes/patient.route.js";
import DoctorRoute from "./routes/doctor.route.js";
import SpecialtyRoute from "./routes/specialty.route.js";
import HospitalRoute from "./routes/hospital.route.js";
import AppointmentRoute from "./routes/appointment.route.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
}));

app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

app.use("/api/v1/patient", PatientRoute);
app.use("/api/v1/doctor", DoctorRoute);
app.use("/api/v1/specialty", SpecialtyRoute);
app.use("/api/v1/hospital", HospitalRoute);
app.use("/api/v1/appointment", AppointmentRoute);

app.use(ErrorHandler);

app.listen(9000, () => {
  console.log("server is running on port 9000");
});
