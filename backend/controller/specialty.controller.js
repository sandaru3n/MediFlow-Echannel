import { prisma } from "../lib/prisma.js";
import { ErrorHandler } from "../middlewares/Errorhandler.js";

const formatSpecialty = (specialty) => ({
    id: specialty.id,
    name_en: specialty.nameEn,
    name_si: specialty.nameSi,
    name_ta: specialty.nameTa,
})

export const GetSpecialties = async (req, res) => {
    try {
        const specialties = await prisma.specialty.findMany({
            orderBy: {
                nameEn: "asc",
            },
        })

        return res.status(200).json({
            success: true,
            message: "Specialties fetched successfully",
            data: specialties.map(formatSpecialty),
        })
    } catch (error) {
        return ErrorHandler(error, req, res)
    }
}
