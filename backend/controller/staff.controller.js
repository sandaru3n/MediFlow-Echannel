import { prisma } from "../lib/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { ErrorHandler } from "../middlewares/Errorhandler.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";

const formatStaff = (staff) => ({
    id: staff.id,
    firstName: staff.firstName,
    lastName: staff.lastName,
    email: staff.email,
    role: staff.role,
})

const clearRefreshCookie = (res) => {
    res.clearCookie("staffrefreshtoken", {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
    });
};

export const StaffLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const staff = await prisma.staff.findUnique({
            where: {
                email: email,
            },
        });

        if (!staff || !staff.password) {
            return res.status(401).json({
                success: false,
                message: "Email or password invalid",
                code: "invalid_credentials",
            });
        }

        const isMatch = await bcrypt.compare(password, staff.password)

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Email or password invalid",
                code: "invalid_credentials",
            });
        }

        if (staff.role != "doctor" && staff.role != "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied",
                code: "forbidden",
            });
        }

        const name = staff.firstName + " " + staff.lastName
        const accessToken = generateAccessToken(staff.id, name, staff.email, staff.role);
        const refreshToken = generateRefreshToken(staff.id, name, staff.email, staff.role);

        res.cookie("staffrefreshtoken", refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "strict",
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        })

        return res.status(200).json({
            success: true,
            message: "Login success",
            accessToken: accessToken,
            data: formatStaff(staff),
        });
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
};

export const verifyStaffRefreshToken = async (req, res) => {
    try {
        const token = req.cookies.staffrefreshtoken;
        if (!token) {
            clearRefreshCookie(res)
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const decode = jwt.verify(token, process.env.JWT_REFRESH_SECRET)
        const id = decode.id;

        if (!id || (decode.role != "doctor" && decode.role != "admin")) {
            clearRefreshCookie(res)
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        const staff = await prisma.staff.findUnique({
            where: {
                id: id,
            },
        });

        if (!staff || (staff.role != "doctor" && staff.role != "admin")) {
            clearRefreshCookie(res)
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            })
        }

        const name = staff.firstName + " " + staff.lastName
        const accessToken = generateAccessToken(staff.id, name, staff.email, staff.role);

        return res.status(200).json({
            success: true,
            accessToken: accessToken,
            data: formatStaff(staff),
        });
    } catch (error) {
        clearRefreshCookie(res)
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
}

export const StaffLogout = async (req, res) => {
    clearRefreshCookie(res)
    return res.status(200).json({
        success: true,
        message: "Logout successfully",
    });
}
