import jwt from 'jsonwebtoken'

export const userAuth=async(req,res,next)=>{
    const {token}=req.cookies;
    if (!token) {
        return res.json({success:false,message:'Not Authorized Login Again'})
    }
    try {
      const tokenDecode = jwt.verify(token,process.env.SECRET_KEY)
      if (tokenDecode.id) {
        //   req.body.userId=tokenDecode.id
        req.userId=tokenDecode.id
      }else{
        return res.json({success:false,message:'Not Available Token'})
      }
      next()
    } catch (error) {
        res.json({success:false,message:error.message})
    }
}