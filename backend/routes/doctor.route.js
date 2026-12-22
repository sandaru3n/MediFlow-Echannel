import express from "express";
import {
    GetAvailableSlots,
    GetDoctorAvailability,
    GetDoctorById,
    GetDoctors,
    GetNextSlots,
} from "../controller/doctor.controller.js";

const DoctorRoute = express.Router()

DoctorRoute.get('/', GetDoctors)
DoctorRoute.get('/next-slots', GetNextSlots)
DoctorRoute.get('/:id', GetDoctorById)
DoctorRoute.get('/:id/slots', GetAvailableSlots)
DoctorRoute.get('/:id/availability', GetDoctorAvailability)

export default DoctorRoute
