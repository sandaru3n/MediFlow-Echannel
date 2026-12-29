import express from "express";
import { CreateBlockedDate, DeleteBlockedDate, GetBlockedDates } from "../controller/blockeddate.controller.js";
import validate, { validateParams } from "../middlewares/validation/validatation.schema.js";
import createBlockedDateSchema from "../middlewares/validation/createblockeddate.schema.js";
import deleteBlockedDateSchema from "../middlewares/validation/deleteblockeddate.schema.js";
import { ProtectStaff } from "../middlewares/ProtectStaff.js";

const BlockedDateRoute = express.Router()

BlockedDateRoute.get('/', ProtectStaff("doctor"), GetBlockedDates)
BlockedDateRoute.post('/', ProtectStaff("doctor"), validate(createBlockedDateSchema), CreateBlockedDate)
BlockedDateRoute.delete('/:id', ProtectStaff("doctor"), validateParams(deleteBlockedDateSchema), DeleteBlockedDate)

export default BlockedDateRoute
