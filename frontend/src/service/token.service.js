let accesstoken = null

export const setAccessToken = (token) => {
    accesstoken = token
}

export const getAccessToken = () => {
    return accesstoken
}

export const clearAcessToken = () => {
    accesstoken = null
}