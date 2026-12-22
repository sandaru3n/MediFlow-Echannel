import express from "express";
import { GetSpecialties } from "../controller/specialty.controller.js";

const SpecialtyRoute = express.Router()

SpecialtyRoute.get('/', GetSpecialties)

export default SpecialtyRoute
