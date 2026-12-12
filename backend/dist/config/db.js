import mongoose from "mongoose";
/**
 * Establishes a connection to MongoDB using the MONGODB_URI environment variable.
 */
const connectDB = async () => {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        console.error("MONGODB_URI is not defined in environment variables.");
        process.exit(1);
    }
    try {
        const conn = await mongoose.connect(mongoUri);
        console.log(`MongoDB connected: ${conn.connection.host}`);
    }
    catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
};
export default connectDB;
//# sourceMappingURL=db.js.map