import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export const ProtectStaff = (role) => async (req, res, next) => {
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

        if (decode.role != "doctor" && decode.role != "admin") {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const staff = await prisma.staff.findUnique({
            where: {
                id: parseInt(id),
            },
        });

        if (!staff) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        if (staff.role != "doctor" && staff.role != "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied",
                code: "forbidden",
            });
        }

        if (role && staff.role != role) {
            return res.status(403).json({
                success: false,
                message: "Access denied",
                code: "forbidden",
            });
        }

        req.staff = {
            id: staff.id,
            firstName: staff.firstName,
            lastName: staff.lastName,
            email: staff.email,
            role: staff.role,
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
