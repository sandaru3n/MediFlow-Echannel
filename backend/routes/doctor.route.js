import express from "express";
import {
    GetAvailableSlots,
    GetDoctorAvailability,
    GetDoctorById,
    GetDoctorProfile,
    GetDoctors,
    GetNextSlots,
} from "../controller/doctor.controller.js";
import { ProtectStaff } from "../middlewares/ProtectStaff.js";

const DoctorRoute = express.Router()

DoctorRoute.get('/', GetDoctors)
DoctorRoute.get('/profile', ProtectStaff("doctor"), GetDoctorProfile)
DoctorRoute.get('/next-slots', GetNextSlots)
DoctorRoute.get('/:id', GetDoctorById)
DoctorRoute.get('/:id/slots', GetAvailableSlots)
DoctorRoute.get('/:id/availability', GetDoctorAvailability)

export default DoctorRoute
