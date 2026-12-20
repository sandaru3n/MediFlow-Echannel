import express from "express";
import { PatientLogin, PatientRegister } from "../controller/patient.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import patientRegisterSchema from "../middlewares/validation/patientregister.schema.js";
import patientLoginSchema from "../middlewares/validation/patientlogin.schema.js";

const PatientRoute = express.Router()

PatientRoute.post("/register", validate(patientRegisterSchema), PatientRegister)
PatientRoute.post("/login", validate(patientLoginSchema), PatientLogin)

export default PatientRoute
