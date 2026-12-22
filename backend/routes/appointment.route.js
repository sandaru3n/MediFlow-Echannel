import express from "express";
import {
    CancelAppointment,
    CreateAppointment,
    GetPatientAppointments,
    RescheduleAppointment,
} from "../controller/appointment.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import bookingSchema from "../middlewares/validation/booking.schema.js";
import rescheduleSchema from "../middlewares/validation/reschedule.schema.js";
import { ProtectRoute } from "../middlewares/ProtectRoute.js";

const AppointmentRoute = express.Router()

AppointmentRoute.post('/', ProtectRoute, validate(bookingSchema), CreateAppointment)
AppointmentRoute.get('/', ProtectRoute, GetPatientAppointments)
AppointmentRoute.put('/:id/cancel', ProtectRoute, CancelAppointment)
AppointmentRoute.put('/:id/reschedule', ProtectRoute, validate(rescheduleSchema), RescheduleAppointment)

export default AppointmentRoute
