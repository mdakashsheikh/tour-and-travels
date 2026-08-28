/* eslint-disable no-console */
import { Server } from "http";
import mongoose from "mongoose";
import app from "./app";
import { envVars } from "./app/config/env";
import { seedSuperAdmin } from "./app/utils/seedSuperAdmin";
import { connectRedis } from "./app/config/redis.config";

let server: Server;

const startServer = async() => {
    console.log(envVars.NODE_ENV)
    await mongoose.connect(envVars.DB_URL)
    
    console.log("Connect to Database")
    
    server = app.listen(5000, () => {
        console.log('Server is listening on PORT 5000')
    })
}

(async () => {
    await connectRedis()
    await startServer()
    await seedSuperAdmin()
})();

process.on('unhandledRejection', () => {
    console.log('Unhandled Rejection detected... Server shutting down.');
    
    if(server) {
        server.close(() => {
            process.exit(1)
        })
    }
    
    process.exit(1)
})

process.on('uncaughtException', () => {
    console.log('Uncaught Exception detected... Server shutting down.');
    
    if(server) {
        server.close(() => {
            process.exit(1)
        })
    }
    
    process.exit(1)
})

process.on('SIGTERM', () => {
    console.log('SIGTERM signal recieved... Server shutting down.');
    
    if(server) {
        server.close(() => {
            process.exit(1)
        })
    }
    
    process.exit(1)
})
