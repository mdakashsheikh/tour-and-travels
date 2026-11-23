"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const app_1 = __importDefault(require("./app"));
const env_1 = require("./app/config/env");
const seedSuperAdmin_1 = require("./app/utils/seedSuperAdmin");
const redis_config_1 = require("./app/config/redis.config");
let server;
const startServer = () => __awaiter(void 0, void 0, void 0, function* () {
    console.log(env_1.envVars.NODE_ENV);
    yield mongoose_1.default.connect(env_1.envVars.DB_URL);
    console.log("Connect to Database");
    server = app_1.default.listen(5000, () => {
        console.log('Server is listening on PORT 5000');
    });
});
// Vercel runs this file as a serverless function: it needs an exported handler
// instead of app.listen(), and connections are reused across warm invocations.
let dbReady = null;
const connectOnce = () => {
    if (!dbReady) {
        dbReady = (() => __awaiter(void 0, void 0, void 0, function* () {
            yield mongoose_1.default.connect(env_1.envVars.DB_URL);
            console.log("Connect to Database");
            yield (0, seedSuperAdmin_1.seedSuperAdmin)();
        }))().catch((err) => {
            dbReady = null;
            throw err;
        });
        // Redis is only needed for OTP; don't block or crash requests on it.
        (0, redis_config_1.connectRedis)().catch((err) => console.log('Redis connection failed', err));
    }
    return dbReady;
};
const handler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield connectOnce();
    return (0, app_1.default)(req, res);
});
exports.default = handler;
if (!process.env.VERCEL) {
    (() => __awaiter(void 0, void 0, void 0, function* () {
        yield (0, redis_config_1.connectRedis)();
        yield startServer();
        yield (0, seedSuperAdmin_1.seedSuperAdmin)();
    }))();
}
process.on('unhandledRejection', () => {
    console.log('Unhandled Rejection detected... Server shutting down.');
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    }
    process.exit(1);
});
process.on('uncaughtException', () => {
    console.log('Uncaught Exception detected... Server shutting down.');
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    }
    process.exit(1);
});
process.on('SIGTERM', () => {
    console.log('SIGTERM signal recieved... Server shutting down.');
    if (server) {
        server.close(() => {
            process.exit(1);
        });
    }
    process.exit(1);
});
