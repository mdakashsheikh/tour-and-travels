"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handlerDupliateError = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const handlerDupliateError = (err) => {
    const matchedArray = err.message.match(/"([^"]*)"/);
    return {
        statusCode: 400,
        message: `${matchedArray[1]} already exists!!`
    };
};
exports.handlerDupliateError = handlerDupliateError;
