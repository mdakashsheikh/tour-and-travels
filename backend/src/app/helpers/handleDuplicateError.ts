/* eslint-disable @typescript-eslint/no-explicit-any */
export const handlerDupliateError = (err: any) => {
    const matchedArray = err.message.match(/"([^"]*)"/)
    
    return {
        statusCode: 400,
        message: `${matchedArray[1]} already exists!!`
    }
}