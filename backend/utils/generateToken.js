import jwt from 'jsonwebtoken'

export const generateAccessToken = (id,name,email,role)=>{
    return jwt.sign({id:id,name:name, email:email, role:role}, process.env.JWT_SECRET, {expiresIn: '3h'});

}

export const generateRefreshToken = (id,name,email,role)=>{
    return jwt.sign({id:id, role:role}, process.env.JWT_REFRESH_SECRET, {expiresIn: '7d'});

}
