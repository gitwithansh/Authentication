import userModel from "../models/userModel.js";

export const getUserData=async(req,res)=>{
   
    
    try {
        // const {userId} = req.body
        const userId=req.userId
        
        if (!userId) {
             return res.json({success:false,message:'UserId not found'})
        }
        const user=await userModel.findById(userId)
        
        if (!user) {
            return res.json({success:false,message:'User not found'})
        }
        
        res.json({
            success:true,
            userData:{
                name:user.name,
                isAccountVerified:user.isAccountVerified
            }
        })
    } catch (error) {
        // console.log(user);
        console.error('Error fetching user data',error);
        res.json({success:false,message:error.message})
    }
}