import express from "express";
import { StaffLogin, StaffLogout, verifyStaffRefreshToken } from "../controller/staff.controller.js";
import validate from "../middlewares/validation/validatation.schema.js";
import staffLoginSchema from "../middlewares/validation/stafflogin.schema.js";

const StaffRoute = express.Router()

StaffRoute.post('/login', validate(staffLoginSchema), StaffLogin)
StaffRoute.post('/refresh-token', verifyStaffRefreshToken)
StaffRoute.post('/logout', StaffLogout)

export default StaffRoute
