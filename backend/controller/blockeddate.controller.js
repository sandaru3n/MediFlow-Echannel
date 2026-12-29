import crypto from "crypto";
import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { todayLK } from "../utils/slots.js";

const formatBlockedDate = (blockedDate) => ({
    id: blockedDate.id,
    blocked_on: blockedDate.blockedOn,
    reason: blockedDate.reason,
})

export const GetBlockedDates = async (req, res) => {
    try {
        const doctor = await prisma.doctor.findUnique({
            where: {
                staffId: req.staff.id,
            },
        })

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found",
                code: "not_found",
            })
        }

        const blockedDates = await prisma.blockedDate.findMany({
            where: {
                doctorId: doctor.id,
                blockedOn: {
                    gte: todayLK(),
                },
            },
            orderBy: {
                blockedOn: "asc",
            },
        })

        return res.status(200).json({
            success: true,
            message: "Blocked dates fetched successfully",
            data: blockedDates.map(formatBlockedDate),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const CreateBlockedDate = async (req, res) => {
    try {
        const { blockedOn, reason } = req.body;

        const doctor = await prisma.doctor.findUnique({
            where: {
                staffId: req.staff.id,
            },
        })

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found",
                code: "not_found",
            })
        }

        const date = new Date(blockedOn + "T00:00:00Z")

        if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) != blockedOn) {
            return res.status(400).json({
                success: false,
                message: "Invalid date",
            })
        }

        if (blockedOn < todayLK()) {
            return res.status(400).json({
                success: false,
                message: "Cannot block a past date",
            })
        }

        const exist = await prisma.blockedDate.findFirst({
            where: {
                doctorId: doctor.id,
                blockedOn: blockedOn,
            },
        })

        if (exist) {
            return res.status(409).json({
                success: false,
                message: "This date is already blocked",
            })
        }

        const data = await prisma.blockedDate.create({
            data: {
                id: crypto.randomUUID(),
                doctorId: doctor.id,
                blockedOn: blockedOn,
                reason: reason || null,
            },
        })

        return res.status(201).json({
            success: true,
            message: "Blocked date created successfully",
            data: formatBlockedDate(data),
        })
    } catch (error) {
        if (error.code == "P2002") {
            return res.status(409).json({
                success: false,
                message: "This date is already blocked",
            })
        }
        return ErrorHandler(error, req, res)
    }
}

export const DeleteBlockedDate = async (req, res) => {
    try {
        const { id } = req.params

        const doctor = await prisma.doctor.findUnique({
            where: {
                staffId: req.staff.id,
            },
        })

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found",
                code: "not_found",
            })
        }

        const exist = await prisma.blockedDate.findFirst({
            where: {
                id: id,
                doctorId: doctor.id,
            },
        })

        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Blocked date not found",
                code: "not_found",
            })
        }

        await prisma.blockedDate.delete({
            where: {
                id: id,
            },
        })

        return res.status(200).json({
            success: true,
            message: "Blocked date deleted successfully",
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
