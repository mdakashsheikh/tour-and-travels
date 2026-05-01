class AppError extends Error {
    public staticCode: number;
    
    constructor(staticCode: number, message: string, stack = "") {
        super(message)
        this.staticCode = staticCode
        
        if(stack) {
            this.stack = stack
        } else {
            Error.captureStackTrace(this, this.constructor)
        }
    }
}

export default AppError