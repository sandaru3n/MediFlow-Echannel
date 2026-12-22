import express from "express";
import { GetHospitals } from "../controller/hospital.controller.js";

const HospitalRoute = express.Router()

HospitalRoute.get('/', GetHospitals)

export default HospitalRoute
