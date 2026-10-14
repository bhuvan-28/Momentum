import mongoose from "mongoose";

// Connecting to MongoDB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI); // Connected to MongoDB
        console.log(`MongoDB Connected: ${conn.connection.host}`); // Display the host
    } catch (error) {
        console.error(`Error: ${error.message}`); // Display the error
        process.exit(1); // Exit the process
    }
};

export default connectDB;