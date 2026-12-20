import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { normalizePhone } from "../utils/phone.js";

export const PatientRegister = async (req, res) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        const phone = normalizePhone(req.body.phone);

        const existingEmail = await prisma.patient.findUnique({
            where: {
                email,
            },
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }

        const existingPhone = await prisma.patient.findUnique({
            where: {
                phone,
            },
        });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "Phone number already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await prisma.patient.create({
            data: {
                firstName,
                lastName,
                email,
                phone,
                password: hashedPassword,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Patient registered successfully",
            firstName,
            lastName,
            email,
            phone,
        });


    } catch (error) {
        return ErrorHandler(error, req, res);
    }

};

export const PatientLogin = async (req, res) => {
    try {
        const { password } = req.body;
        const phone = normalizePhone(req.body.phone);

        const patient = await prisma.patient.findUnique({
            where: {
                phone,
            },
        });

        if (!patient) {
            return res.status(401).json({
                success: false,
                message: "Phone number is not registered",
            });
        }

        const passwordMatch = await bcrypt.compare(password, patient.password);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid phone number or password",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient logged in successfully",
            firstName: patient.firstName,
            lastName: patient.lastName,
            email: patient.email,
            phone: patient.phone,
        });


    } catch (error) {
        return ErrorHandler(error, req, res);
    }
    
};


