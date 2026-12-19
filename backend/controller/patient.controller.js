import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";

export const PatientRegister = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, password } = req.body;

        if (
            typeof firstName !== "string" ||
            typeof lastName !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "invalid type",
            })
        }

        if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            })
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Invalid email format",
            })
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters",
            })
        }

        const existingEmail = await prisma.patient.findUnique({
            where: {
                email: email,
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
                phone: phone,
            },
        });

        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "Phone number already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const patient = await prisma.patient.create({
            data: {
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim(),
                phone: phone.trim(),
                password: hashedPassword,
            },
        });

        return res.status(201).json({
            success: true,
            message: "Patient registered successfully",
            data: {
                id: patient.id,
                firstName: patient.firstName,
                lastName: patient.lastName,
                email: patient.email,
                phone: patient.phone,
            },
        });
    } catch (error) {
        console.error(error);

        if (error.code == "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email or phone number already exists",
            });
        }

        return res.status(500).json({
            success: false,
            error: "Internal Server Error!",
        });
    }
};
