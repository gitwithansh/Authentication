import mongoose from "mongoose";

const conectDb=async()=>{
   try {
    if ( await mongoose.connect(process.env.MONGO)) {
        console.log('Database Connected!');
        
    } else {
        console.log('Database not connected!');
        
    }
   } catch (error) {
    console.log(error);
    
   }
}

export default conectDb