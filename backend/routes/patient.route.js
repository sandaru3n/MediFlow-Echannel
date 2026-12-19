import express from "express";
import { PatientRegister } from "../controller/patient.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import patientRegisterSchema from "../middlewares/validation/patientregister.schema.js";

const PatientRoute = express.Router()

PatientRoute.post("/register", validate(patientRegisterSchema), PatientRegister)

export default PatientRoute
