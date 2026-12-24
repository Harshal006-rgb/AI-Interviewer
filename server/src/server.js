import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";

dotenv.config();


const PORT = process.env.PORT || 5000;

connectDB()
    .then(()=>{
        app.listen(PORT , () =>{
            console.log(`Server running on port ${PORT} `);
        });
    })
    .catch((err)=>{
        console.error("Failed to connect to MongoDB", err.message);
        
        process.exit(1);
    });   


// process.exit(0) = "Program finished successfull
// process.exit(1) = "Program stopped because something failer).


