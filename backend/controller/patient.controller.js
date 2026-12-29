import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { normalizePhone } from "../utils/phone.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";

const refreshCookieOptions = {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
};

const patientDetails = (patient) => ({
    id: patient.id,
    firstName: patient.firstName,
    lastName: patient.lastName,
    email: patient.email,
    phone: patient.phone,
    language: patient.language,
});

const clearRefreshCookie = (res) => {
    res.clearCookie("refreshtoken", refreshCookieOptions);
};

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

        const accessToken = generateAccessToken(
            patient.id,
            `${patient.firstName} ${patient.lastName}`,
            patient.email
        );
        const refreshToken = generateRefreshToken(patient.id);

        res.cookie("refreshtoken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });

        return res.status(200).json({
            success: true,
            message: "Patient logged in successfully",
            accessToken: accessToken,
            data: patientDetails(patient),
        });


    } catch (error) {
        return ErrorHandler(error, req, res);
    }
    
};

export const verifyRefreshToken = async (req, res) => {
    try {
        const token = req.cookies?.refreshtoken;
        if (!token) {
            clearRefreshCookie(res);
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const decode = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
        const id = decode.id;

        if (!id || decode.role) {
            clearRefreshCookie(res);
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const patient = await prisma.patient.findUnique({
            where: {
                id: id,
            },
        });

        if (!patient) {
            clearRefreshCookie(res);
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const accessToken = generateAccessToken(
            patient.id,
            `${patient.firstName} ${patient.lastName}`,
            patient.email
        );

        return res.status(200).json({
            success: true,
            accessToken: accessToken,
            data: patientDetails(patient),
        });
    } catch (error) {
        clearRefreshCookie(res);
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
};

export const GetPatientProfile = async (req, res) => {
    try {
        const patient = await prisma.patient.findUnique({
            where: {
                id: req.patient.id,
            },
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Patient profile fetched successfully",
            data: patientDetails(patient),
        });
    } catch (error) {
        return ErrorHandler(error, req, res);
    }
};

export const UpdatePatientProfile = async (req, res) => {
    try {
        const { firstName, lastName, email, language } = req.body;
        const id = req.patient.id;

        if (email) {
            const existingEmail = await prisma.patient.findFirst({
                where: {
                    email,
                    NOT: { id },
                },
            });

            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        let phone;
        if (req.body.phone !== undefined) {
            phone = normalizePhone(req.body.phone);

            const existingPhone = await prisma.patient.findFirst({
                where: {
                    phone,
                    NOT: { id },
                },
            });

            if (existingPhone) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number already exists",
                });
            }
        }

        const patient = await prisma.patient.update({
            where: { id: id },
            data: {
                firstName,
                lastName,
                email,
                phone,
                language,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Patient profile updated successfully",
            data: patientDetails(patient),
        });
    } catch (error) {
        return ErrorHandler(error, req, res);
    }
};

export const ChangePatientPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        const patient = await prisma.patient.findUnique({
            where: {
                id: req.patient.id,
            },
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient not found",
            });
        }

        const passwordMatch = await bcrypt.compare(currentPassword, patient.password);

        if (!passwordMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect",
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.patient.update({
            where: {
                id: patient.id,
            },
            data: {
                password: hashedPassword,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully",
        });
    } catch (error) {
        return ErrorHandler(error, req, res);
    }
};

export const PatientLogout = async (req, res) => {
    clearRefreshCookie(res);
    return res.status(200).json({
        success: true,
        message: "Logout successfully",
    });
};


