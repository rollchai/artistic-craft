const env=require("../config/env")
const jwt=require("jsonwebtoken")

const generateJwtToken=(user)=>{
    return jwt.sign(
        {
            sub:user._id.toString(),
            role:user.role
        },
        env.jwt.accessSecret,
        {
            expiresIn:env.jwt.accessExpiresIn
        }
    )
};
module.exports={
    generateJwtToken
}