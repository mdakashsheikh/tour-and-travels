import { Server } from "http";
import mongoose from "mongoose";
import app from "./app";

let server: Server;

const startServer = async() => {
    await mongoose.connect('mongodb+srv://akash123:akash123@cluster0.esohypq.mongodb.net/jobayer-tour?appName=Cluster0')
    
    console.log("Connect to Database")
    
    server = app.listen(5000, () => {
        console.log('Server is listening on PORT 5000')
    })
}

startServer()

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
