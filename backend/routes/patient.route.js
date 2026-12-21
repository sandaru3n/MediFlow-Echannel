import express from "express";
import {
    ChangePatientPassword,
    GetPatientProfile,
    PatientLogin,
    PatientLogout,
    PatientRegister,
    UpdatePatientProfile,
    verifyRefreshToken,
} from "../controller/patient.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import patientRegisterSchema from "../middlewares/validation/patientregister.schema.js";
import patientLoginSchema from "../middlewares/validation/patientlogin.schema.js";
import updatePatientSchema from "../middlewares/validation/updatepatient.schema.js";
import changePasswordSchema from "../middlewares/validation/changepassword.schema.js";
import { ProtectRoute } from "../middlewares/ProtectRoute.js";

const PatientRoute = express.Router()

PatientRoute.post("/register", validate(patientRegisterSchema), PatientRegister)
PatientRoute.post("/login", validate(patientLoginSchema), PatientLogin)
PatientRoute.post("/refresh-token", verifyRefreshToken)
PatientRoute.post("/logout", PatientLogout)

PatientRoute.get("/profile", ProtectRoute, GetPatientProfile)
PatientRoute.put("/profile", ProtectRoute, validate(updatePatientSchema), UpdatePatientProfile)
PatientRoute.put("/password", ProtectRoute, validate(changePasswordSchema), ChangePatientPassword)

export default PatientRoute
