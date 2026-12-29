import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { addDays, doctorSlots, todayLK } from "../utils/slots.js";

const formatDoctor = (doctor) => ({
    id: doctor.id,
    name: doctor.name,
    experience_years: doctor.experienceYears,
    fee: doctor.fee,
    bio: doctor.bio,
    photo_url: doctor.photoUrl,
    active: doctor.active,
    user_id: doctor.staffId,
    specialty: doctor.specialty
        ? {
            id: doctor.specialty.id,
            name_en: doctor.specialty.nameEn,
            name_si: doctor.specialty.nameSi,
            name_ta: doctor.specialty.nameTa,
        }
        : null,
    hospital: doctor.hospital
        ? {
            id: doctor.hospital.id,
            name: doctor.hospital.name,
            district: doctor.hospital.district,
            address: doctor.hospital.address,
        }
        : null,
})

export const GetDoctors = async (req, res) => {
    try {
        const doctors = await prisma.doctor.findMany({
            where: {
                active: true,
            },
            orderBy: {
                name: "asc",
            },
            include: {
                specialty: true,
                hospital: true,
            },
        })

        return res.status(200).json({
            success: true,
            message: "Doctors fetched successfully",
            data: doctors.map(formatDoctor),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const GetDoctorById = async (req, res) => {
    try {
        const { id } = req.params

        const doctor = await prisma.doctor.findFirst({
            where: {
                id: id,
                active: true,
            },
            include: {
                specialty: true,
                hospital: true,
            },
        })

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found",
            })
        }

        return res.status(200).json({
            success: true,
            message: "Doctor fetched successfully",
            data: formatDoctor(doctor),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const GetDoctorProfile = async (req, res) => {
    try {
        const doctor = await prisma.doctor.findUnique({
            where: {
                staffId: req.staff.id,
            },
            include: {
                specialty: true,
                hospital: true,
            },
        })

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found",
                code: "not_found",
            })
        }

        return res.status(200).json({
            success: true,
            message: "Doctor profile fetched successfully",
            data: formatDoctor(doctor),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const GetDoctorAvailability = async (req, res) => {
    try {
        const { id } = req.params

        const availability = await prisma.availability.findMany({
            where: {
                doctorId: id,
            },
        })

        const weekdays = []

        for (let i = 0; i < availability.length; i++) {
            if (!weekdays.includes(availability[i].weekday)) {
                weekdays.push(availability[i].weekday)
            }
        }

        return res.status(200).json({
            success: true,
            message: "Doctor availability fetched successfully",
            data: weekdays,
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const GetAvailableSlots = async (req, res) => {
    try {
        const { id } = req.params
        const date = req.query.date

        if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date",
            })
        }

        const doctor = await prisma.doctor.findUnique({
            where: {
                id: id,
            },
        })

        const availability = await prisma.availability.findMany({
            where: {
                doctorId: id,
            },
        })

        const blockedDates = await prisma.blockedDate.findMany({
            where: {
                doctorId: id,
            },
        })

        const appointments = await prisma.appointment.findMany({
            where: {
                doctorId: id,
                NOT: { status: "cancelled" },
            },
        })

        const slots = doctorSlots(doctor, availability, blockedDates, appointments, date)

        return res.status(200).json({
            success: true,
            message: "Slots fetched successfully",
            data: slots,
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const GetNextSlots = async (req, res) => {
    try {
        const date = req.query.date
        let from = todayLK()
        let days = 30

        if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
            from = date
            days = 0
        }

        const doctors = await prisma.doctor.findMany({
            where: {
                active: true,
            },
        })

        const availability = await prisma.availability.findMany()
        const blockedDates = await prisma.blockedDate.findMany()
        const appointments = await prisma.appointment.findMany({
            where: {
                NOT: { status: "cancelled" },
            },
        })

        const data = []

        for (let d = 0; d < doctors.length; d++) {
            const doctor = doctors[d]
            const doctorAvailability = []
            const doctorBlockedDates = []
            const doctorAppointments = []

            for (let i = 0; i < availability.length; i++) {
                if (availability[i].doctorId === doctor.id) {
                    doctorAvailability.push(availability[i])
                }
            }

            for (let i = 0; i < blockedDates.length; i++) {
                if (blockedDates[i].doctorId === doctor.id) {
                    doctorBlockedDates.push(blockedDates[i])
                }
            }

            for (let i = 0; i < appointments.length; i++) {
                if (appointments[i].doctorId === doctor.id) {
                    doctorAppointments.push(appointments[i])
                }
            }

            let next = null

            for (let i = 0; i <= days && !next; i++) {
                const slots = doctorSlots(
                    doctor,
                    doctorAvailability,
                    doctorBlockedDates,
                    doctorAppointments,
                    addDays(from, i)
                )

                for (let j = 0; j < slots.length; j++) {
                    if (slots[j].status === "available") {
                        next = slots[j].slot_start
                        break
                    }
                }
            }

            data.push({
                doctor_id: doctor.id,
                next_slot: next,
            })
        }

        return res.status(200).json({
            success: true,
            message: "Next slots fetched successfully",
            data: data,
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
