let accesstoken = null

export const setAccessToken = (token) => {
    accesstoken = token
}

export const getAccessToken = () => {
    return accesstoken
}

export const clearAccessToken = () => {
    accesstoken = null
}