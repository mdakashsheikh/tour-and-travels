/* eslint-disable no-console */
import { Server } from "http";
import type { Request, Response } from "express";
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

// Vercel runs this file as a serverless function: it needs an exported handler
// instead of app.listen(), and connections are reused across warm invocations.
let dbReady: Promise<void> | null = null;

const connectOnce = () => {
    if (!dbReady) {
        dbReady = (async () => {
            await mongoose.connect(envVars.DB_URL)
            console.log("Connect to Database")
            await seedSuperAdmin()
        })().catch((err) => {
            dbReady = null
            throw err
        })
        // Redis is only needed for OTP; don't block or crash requests on it.
        connectRedis().catch((err) => console.log('Redis connection failed', err))
    }
    return dbReady
}

const handler = async (req: Request, res: Response) => {
    await connectOnce()
    return app(req, res)
}

export default handler

if (!process.env.VERCEL) {
    (async () => {
        // Redis is only needed for OTP; don't block startup on it (same as the Vercel path).
        connectRedis().catch((err) => console.log('Redis connection failed', err))
        await startServer()
        await seedSuperAdmin()
    })();
}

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
