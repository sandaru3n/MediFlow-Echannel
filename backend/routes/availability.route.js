import express from "express";
import { CreateAvailability, DeleteAvailability, GetAvailability } from "../controller/availability.controller.js";
import validate, { validateParams } from "../middlewares/validation/validatation.schema.js";
import createAvailabilitySchema from "../middlewares/validation/createavailability.schema.js";
import deleteAvailabilitySchema from "../middlewares/validation/deleteavailability.schema.js";
import { ProtectStaff } from "../middlewares/ProtectStaff.js";

const AvailabilityRoute = express.Router()

AvailabilityRoute.get('/', ProtectStaff("doctor"), GetAvailability)
AvailabilityRoute.post('/', ProtectStaff("doctor"), validate(createAvailabilitySchema), CreateAvailability)
AvailabilityRoute.delete('/:id', ProtectStaff("doctor"), validateParams(deleteAvailabilitySchema), DeleteAvailability)

export default AvailabilityRoute
