import express from "express";
import {
    CancelAppointment,
    CancelDoctorAppointment,
    CompleteAppointment,
    CreateAppointment,
    GetDoctorAppointments,
    GetPatientAppointments,
    RescheduleAppointment,
} from "../controller/appointment.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import bookingSchema from "../middlewares/validation/booking.schema.js";
import rescheduleSchema from "../middlewares/validation/reschedule.schema.js";
import { ProtectRoute } from "../middlewares/ProtectRoute.js";
import { ProtectStaff } from "../middlewares/ProtectStaff.js";

const AppointmentRoute = express.Router()

AppointmentRoute.post('/', ProtectRoute, validate(bookingSchema), CreateAppointment)
AppointmentRoute.get('/', ProtectRoute, GetPatientAppointments)
AppointmentRoute.put('/:id/cancel', ProtectRoute, CancelAppointment)
AppointmentRoute.put('/:id/reschedule', ProtectRoute, validate(rescheduleSchema), RescheduleAppointment)

AppointmentRoute.get('/doctor', ProtectStaff("doctor"), GetDoctorAppointments)
AppointmentRoute.put('/:id/complete', ProtectStaff("doctor"), CompleteAppointment)
AppointmentRoute.put('/:id/doctor-cancel', ProtectStaff("doctor"), CancelDoctorAppointment)

export default AppointmentRoute
