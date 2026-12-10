const mongoose = require("mongoose");

const connectDB = async () => {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }
    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI environment variable is missing");
    }
    if (!global._arpiaresMongoosePromise) {
        global._arpiaresMongoosePromise = mongoose.connect(process.env.MONGO_URI).then((m) => {
            console.log("MongoDB Connected Successfully!");
            return m;
        }).catch((error) => {
            global._arpiaresMongoosePromise = null;
            console.error("MongoDB Connection Failed:", error.message);
            throw error;
        });
    }
    return global._arpiaresMongoosePromise;
};

module.exports = connectDB;
