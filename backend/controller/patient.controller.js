import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import { ErrorHandler } from "../middlewares/Errorhandler.js";

export const PatientRegister = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, password } = req.body;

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
        });


    } catch (error) {
        return ErrorHandler(error, req, res);
    }

};

export const PatientLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const patient = await prisma.patient.findUnique({
            where: {
                email,
            },
        });

        if (!patient) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const passwordMatch = await bcrypt.compare(password, patient.password);

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient logged in successfully",
        });


    } catch (error) {
        return ErrorHandler(error, req, res);
    }
    
};


