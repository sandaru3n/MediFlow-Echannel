import crypto from "crypto";
import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { normalizePhone } from "../utils/phone.js";
import { addDays, availableSlotEnd, bookedKeyFor, formatLK, todayLK } from "../utils/slots.js";

const formatAppointment = (appointment) => ({
    id: appointment.id,
    reference: appointment.reference,
    slot_start: formatLK(appointment.slotStart),
    slot_end: formatLK(appointment.slotEnd),
    status: appointment.status,
    notes: appointment.notes,
    patient_name: appointment.patientName,
    patient_phone: appointment.patientPhone,
    doctor: appointment.doctor
        ? {
            id: appointment.doctor.id,
            name: appointment.doctor.name,
            photo_url: appointment.doctor.photoUrl,
            specialty: appointment.doctor.specialty
                ? {
                    name_en: appointment.doctor.specialty.nameEn,
                    name_si: appointment.doctor.specialty.nameSi,
                    name_ta: appointment.doctor.specialty.nameTa,
                }
                : null,
            hospital: appointment.doctor.hospital
                ? {
                    name: appointment.doctor.hospital.name,
                    district: appointment.doctor.hospital.district,
                }
                : null,
        }
        : null,
})

const formatDoctorAppointment = (appointment) => ({
    id: appointment.id,
    reference: appointment.reference,
    slot_start: formatLK(appointment.slotStart),
    slot_end: formatLK(appointment.slotEnd),
    status: appointment.status,
    notes: appointment.notes,
    patient_name: appointment.patientName,
    patient_phone: appointment.patientPhone,
    patient_email: appointment.patientEmail,
})

export const CreateAppointment = async (req, res) => {
    try {
        const { doctorId, slotStart, fullName, phone, email, notes } = req.body;
        const patient = req.patient;

        const result = await prisma.$transaction(async (tx) => {
            await tx.$queryRaw`SELECT id FROM Doctor WHERE id = ${doctorId} FOR UPDATE`;

            const doctor = await tx.doctor.findUnique({
                where: {
                    id: doctorId,
                },
            })

            if (!doctor || !doctor.active) {
                return {
                    status: 404,
                    message: "Doctor not found",
                    code: "not_found",
                }
            }

            const availability = await tx.availability.findMany({
                where: {
                    doctorId: doctorId,
                },
            })

            const blockedDates = await tx.blockedDate.findMany({
                where: {
                    doctorId: doctorId,
                },
            })

            const appointments = await tx.appointment.findMany({
                where: {
                    doctorId: doctorId,
                    NOT: { status: "cancelled" },
                },
            })

            const slotEnd = availableSlotEnd(doctor, availability, blockedDates, appointments, slotStart)

            if (!slotEnd) {
                return {
                    status: 409,
                    message: "That slot was just taken. Please choose another one.",
                    code: "slot_unavailable",
                }
            }

            const upcoming = await tx.appointment.count({
                where: {
                    patientId: patient.id,
                    status: "booked",
                    slotStart: {
                        gt: new Date(),
                    },
                },
            })

            if (upcoming >= 10) {
                return {
                    status: 409,
                    message: "You already have the maximum number of upcoming bookings.",
                    code: "too_many_bookings",
                }
            }

            const id = crypto.randomUUID();
            const reference = "MF-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();

            let patientEmail = null;
            if (email) {
                patientEmail = email;
            }

            let appointmentNotes = null;
            if (notes) {
                appointmentNotes = notes;
            }

            const appointment = await tx.appointment.create({
                data: {
                    id: id,
                    reference: reference,
                    doctorId: doctorId,
                    patientId: patient.id,
                    patientName: fullName,
                    patientPhone: normalizePhone(phone),
                    patientEmail: patientEmail,
                    slotStart: new Date(slotStart),
                    slotEnd: new Date(slotEnd),
                    status: "booked",
                    notes: appointmentNotes,
                    bookedKey: bookedKeyFor(doctorId, slotStart),
                },
            })

            return {
                appointment: appointment,
            }
        })

        if (!result.appointment) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
                code: result.code,
            })
        }

        return res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            id: result.appointment.id,
            reference: result.appointment.reference,
            data: {
                id: result.appointment.id,
                reference: result.appointment.reference,
            },
        })
    } catch (error) {
        if (error.code == "P2002") {
            return res.status(409).json({
                success: false,
                message: "That slot was just taken. Please choose another one.",
                code: "slot_unavailable",
            });
        }
        return ErrorHandler(error, req, res)
    }
}

export const GetPatientAppointments = async (req, res) => {
    try {
        const appointments = await prisma.appointment.findMany({
            where: {
                patientId: req.patient.id,
            },
            orderBy: {
                slotStart: "asc",
            },
            include: {
                doctor: {
                    include: {
                        specialty: true,
                        hospital: true,
                    },
                },
            },
        })

        return res.status(200).json({
            success: true,
            message: "Appointments fetched successfully",
            data: appointments.map(formatAppointment),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const CancelAppointment = async (req, res) => {
    try {
        const { id } = req.params

        const appointment = await prisma.appointment.findFirst({
            where: {
                id: id,
                patientId: req.patient.id,
            },
        })

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found",
                code: "not_found",
            })
        }

        if (appointment.status !== "booked" || new Date(appointment.slotStart).getTime() <= Date.now()) {
            return res.status(409).json({
                success: false,
                message: "This appointment can no longer be changed.",
                code: "not_allowed",
            })
        }

        await prisma.appointment.update({
            where: {
                id: id,
            },
            data: {
                status: "cancelled",
                bookedKey: null,
            },
        })

        return res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully",
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const RescheduleAppointment = async (req, res) => {
    try {
        const { id } = req.params
        const { slotStart } = req.body

        const appointment = await prisma.appointment.findFirst({
            where: {
                id: id,
                patientId: req.patient.id,
            },
        })

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found",
                code: "not_found",
            })
        }

        if (appointment.status !== "booked" || new Date(appointment.slotStart).getTime() <= Date.now()) {
            return res.status(409).json({
                success: false,
                message: "This appointment can no longer be changed.",
                code: "not_allowed",
            })
        }

        const result = await prisma.$transaction(async (tx) => {
            await tx.$queryRaw`SELECT id FROM Doctor WHERE id = ${appointment.doctorId} FOR UPDATE`;

            const doctor = await tx.doctor.findUnique({
                where: {
                    id: appointment.doctorId,
                },
            })

            const availability = await tx.availability.findMany({
                where: {
                    doctorId: appointment.doctorId,
                },
            })

            const blockedDates = await tx.blockedDate.findMany({
                where: {
                    doctorId: appointment.doctorId,
                },
            })

            const bookedAppointments = await tx.appointment.findMany({
                where: {
                    doctorId: appointment.doctorId,
                    NOT: { status: "cancelled" },
                },
            })

            const appointments = []
            for (let i = 0; i < bookedAppointments.length; i++) {
                if (bookedAppointments[i].id !== appointment.id) {
                    appointments.push(bookedAppointments[i])
                }
            }

            const slotEnd = availableSlotEnd(doctor, availability, blockedDates, appointments, slotStart)

            if (!slotEnd) {
                return {
                    status: 409,
                    message: "That slot was just taken. Please choose another one.",
                    code: "slot_unavailable",
                }
            }

            const updated = await tx.appointment.update({
                where: {
                    id: id,
                },
                data: {
                    slotStart: new Date(slotStart),
                    slotEnd: new Date(slotEnd),
                    bookedKey: bookedKeyFor(appointment.doctorId, slotStart),
                },
                include: {
                    doctor: {
                        include: {
                            specialty: true,
                            hospital: true,
                        },
                    },
                },
            })

            return {
                appointment: updated,
            }
        })

        if (!result.appointment) {
            return res.status(result.status).json({
                success: false,
                message: result.message,
                code: result.code,
            })
        }

        return res.status(200).json({
            success: true,
            message: "Appointment rescheduled successfully",
            data: formatAppointment(result.appointment),
        })
    } catch (error) {
        if (error.code == "P2002") {
            return res.status(409).json({
                success: false,
                message: "That slot was just taken. Please choose another one.",
                code: "slot_unavailable",
            });
        }
        return ErrorHandler(error, req, res)
    }
}

export const GetDoctorAppointments = async (req, res) => {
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

        const from = new Date(addDays(todayLK(), -30) + "T00:00:00+05:30")

        const appointments = await prisma.appointment.findMany({
            where: {
                doctorId: doctor.id,
                slotStart: {
                    gte: from,
                },
            },
            orderBy: {
                slotStart: "asc",
            },
        })

        return res.status(200).json({
            success: true,
            message: "Appointments fetched successfully",
            data: appointments.map(formatDoctorAppointment),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const CompleteAppointment = async (req, res) => {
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

        const appointment = await prisma.appointment.findFirst({
            where: {
                id: id,
                doctorId: doctor.id,
            },
        })

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found",
                code: "not_found",
            })
        }

        if (appointment.status != "booked") {
            return res.status(409).json({
                success: false,
                message: "This appointment can no longer be changed.",
                code: "not_allowed",
            })
        }

        const data = await prisma.appointment.update({
            where: {
                id: id,
            },
            data: {
                status: "completed",
            },
        })

        return res.status(200).json({
            success: true,
            message: "Appointment completed successfully",
            data: formatDoctorAppointment(data),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}

export const CancelDoctorAppointment = async (req, res) => {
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

        const appointment = await prisma.appointment.findFirst({
            where: {
                id: id,
                doctorId: doctor.id,
            },
        })

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found",
                code: "not_found",
            })
        }

        if (appointment.status != "booked") {
            return res.status(409).json({
                success: false,
                message: "This appointment can no longer be changed.",
                code: "not_allowed",
            })
        }

        const data = await prisma.appointment.update({
            where: {
                id: id,
            },
            data: {
                status: "cancelled",
                bookedKey: null,
            },
        })

        return res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully",
            data: formatDoctorAppointment(data),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
