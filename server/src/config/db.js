import mongoose from "mongoose";

const connectDB = async() =>{
  if( !process.env.MONGO_URI) {
    throw new Error("Mongo_URL is not defined in env");
  }
  const connect = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB Connected`);
};


export default connectDB;



