import express from "express";
import { PatientLogin, PatientLogout, PatientRegister, verifyRefreshToken } from "../controller/patient.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import patientRegisterSchema from "../middlewares/validation/patientregister.schema.js";
import patientLoginSchema from "../middlewares/validation/patientlogin.schema.js";

const PatientRoute = express.Router()

PatientRoute.post("/register", validate(patientRegisterSchema), PatientRegister)
PatientRoute.post("/login", validate(patientLoginSchema), PatientLogin)
PatientRoute.post("/refresh-token", verifyRefreshToken)
PatientRoute.post("/logout", PatientLogout)

export default PatientRoute
