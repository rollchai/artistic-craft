const env=require('../config/env')
const refreshCookieOption={
    httpOnly:true,
    secure:env.NODE_ENV=== "production",
    sameSite:"lax",
    path:"/api/v1/auth"
}
const setRefreshCookie=(res,token,expiresIn)=>{
    res.cookie("refreshToken",token,{
        ...refreshCookieOption,
        maxAge:(expiresIn ?? env.refreshTokenTtlSeconds)*1000
    })
}
const clearrefreshCookie=(res)=>{
    res.clearCookie("refreshToken",refreshCookieOption)
}
module.exports={
    setRefreshCookie,
    clearrefreshCookie
}