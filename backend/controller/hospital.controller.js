import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";

const formatHospital = (hospital) => ({
    id: hospital.id,
    name: hospital.name,
    district: hospital.district,
    address: hospital.address,
})

export const GetHospitals = async (req, res) => {
    try {
        const hospitals = await prisma.hospital.findMany({
            orderBy: {
                name: "asc",
            },
        })

        return res.status(200).json({
            success: true,
            message: "Hospitals fetched successfully",
            data: hospitals.map(formatHospital),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
