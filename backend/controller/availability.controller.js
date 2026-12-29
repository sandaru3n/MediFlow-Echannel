import crypto from "crypto";
import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";

const formatAvailability = (availability) => ({
    id: availability.id,
    weekday: availability.weekday,
    start_time: availability.startTime,
    end_time: availability.endTime,
    slot_minutes: availability.slotMinutes,
})

const toMinutes = (time) => {
    const parts = time.split(":")
    return Number(parts[0]) * 60 + Number(parts[1])
}

export const GetAvailability = async (req, res) => {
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

        const availability = await prisma.availability.findMany({
            where: {
                doctorId: doctor.id,
            },
            orderBy: [
                { weekday: "asc" },
                { startTime: "asc" },
            ],
        })

        return res.status(200).json({
            success: true,
            message: "Availability fetched successfully",
            data: availability.map(formatAvailability),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const CreateAvailability = async (req, res) => {
    try {
        const { weekday, startTime, endTime, slotMinutes } = req.body;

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

        const start = toMinutes(startTime)
        const end = toMinutes(endTime)

        if (end <= start) {
            return res.status(400).json({
                success: false,
                message: "End time must be after start time",
            })
        }

        if (end - start < slotMinutes) {
            return res.status(400).json({
                success: false,
                message: "Time range is shorter than one slot",
            })
        }

        const existing = await prisma.availability.findMany({
            where: {
                doctorId: doctor.id,
                weekday: weekday,
            },
        })

        for (let i = 0; i < existing.length; i++) {
            const rowStart = toMinutes(existing[i].startTime)
            const rowEnd = toMinutes(existing[i].endTime)

            if (start < rowEnd && end > rowStart) {
                return res.status(409).json({
                    success: false,
                    message: "These hours overlap with existing hours",
                })
            }
        }

        const data = await prisma.availability.create({
            data: {
                id: crypto.randomUUID(),
                doctorId: doctor.id,
                weekday: weekday,
                startTime: startTime + ":00",
                endTime: endTime + ":00",
                slotMinutes: slotMinutes,
            },
        })

        return res.status(201).json({
            success: true,
            message: "Availability created successfully",
            data: formatAvailability(data),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const DeleteAvailability = async (req, res) => {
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

        const exist = await prisma.availability.findFirst({
            where: {
                id: id,
                doctorId: doctor.id,
            },
        })

        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Availability not found",
                code: "not_found",
            })
        }

        await prisma.availability.delete({
            where: {
                id: id,
            },
        })

        return res.status(200).json({
            success: true,
            message: "Availability deleted successfully",
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
