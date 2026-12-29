import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const ProtectRoute = async (req, res, next) => {
    try {
        const authHeader = req.headers["authorization"];

        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No Token",
            });
        }

        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : false;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized - No Token",
            });
        }

        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const id = decode.id;

        if (decode.role) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const patient = await prisma.patient.findUnique({
            where: {
                id: parseInt(id),
            },
        });

        if (!patient) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        req.patient = {
            id: patient.id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            email: patient.email,
            phone: patient.phone,
            language: patient.language,
        };

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token Expired",
                code: "TOKEN_EXPIRED",
            });
        }

        return res.status(401).json({
            success: false,
            message: "Unauthorized - Invalid Token",
        });
    }
};
