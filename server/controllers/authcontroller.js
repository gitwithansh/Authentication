import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import transporter from '../config/nodemailer.js';

export const register = async (req, res) => {
    console.log("req headers:", req.headers);
    console.log("req body:", req.body);

    //   const {name,email,password}=req.body    
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password
    if (!name || !email || !password) {
        return res.json({ success: false, message: 'Missing Details' })
    }
    try {

        const existingUser = await userModel.findOne({ email })
        if (existingUser) {
            return res.json({ success: false, message: 'User Already exists' })
        }
        const hashedPassword = await bcrypt.hash(password, 10)

        const user = new userModel({
            name,
            email,
            password: hashedPassword
        })

        await user.save()

        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '7d' })
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        // sending mails
        const mailOptions = {
            from: process.env.SENDERS_EMAIL,
            to: user.email,
            subject: `Welcome to AnshTech`,
            text: `Dear ${user.name},

Following our insightful discussions and your impressive performance throughout the interview process, I am absolutely thrilled to formally extend an offer for the position of Fresher Mern-Stack Developer at AnshTech.

We were particularly impressed by your expertise your passion for Your Mern-Stack Skills, and how well your vision aligns with our commitment. We truly believe your contributions will be pivotal in shaping the future of our Projects.

This is an exciting time at AnshTech. We're on the cusp of launching Mern Based Projects and expanding our global reach, and we see you playing a key role in this journey.

And Your WElcome Email is : ${user.email}`
        }
        await transporter.sendMail(mailOptions).then(res => {
            console.log('email sent:', res);

        }).catch(err => {
            console.log('email not sent:', err);

        })
        // console.log(user.email)
        return res.json({ success: true })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

export const login = async (req, res) => {
    // const {email,password}=req.body
    const email = req.body.email
    const password = req.body.password
    if (!email || !password) {
        return res.json({ success: false, message: 'Email and Password are required!' })
    }

    try {
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: 'Invalid Email' })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid Password' })
        }

        const token = jwt.sign({ id: user._id }, process.env.SECRET_KEY, { expiresIn: '7d' })
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })
        return res.json({ success: true })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict'
        })
        return res.json({ success: true, message: 'Logged Out' })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

export const sendVerifyOtp = async (req, res) => {
    try {
        const userId = req.userId
        const user = await userModel.findById(userId)
        // const {email}=req.body
        // const user=await userModel.findOne({email})

        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }

        if (user.isAccountVerified) {
            return res.json({ success: false, message: 'Account Already Verified!' })
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000))

        user.verifyOtp = otp

        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000

        await user.save()

        const mailOption = {
            from: process.env.SENDERS_EMAIL,
            to: user.email,
            subject: `Account Verification OTP for : ${user.email}`,
            text: `Your Otp is ${otp}. Verify Your Account By Using This Otp`
        }
        await transporter.sendMail(mailOption)
        res.json({ success: true, message: 'Verification OTP Sent On Email ' })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

export const verifyEmail = async (req, res) => {
    const userId = req.userId
    const { otp } = req.body
    const user = await userModel.findById(userId)
    // !userId ||!otp
    if (!user.verifyOtp===otp ) {
        return res.json({ success: false, message: 'Missing Details' })
    }
    try {
        const user = await userModel.findById(userId)
        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }
        // user.verifyOtp===''||
        if (user.verifyOtp !== otp) {
            return res.json({ success: false, message: 'Invalid OTP' })
        }

        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' })
        }

        user.isAccountVerified = true
        user.verifyOtp = ''
        user.verifyOtpExpireAt = 0
        await user.save()
        return res.json({ success: true, message: 'Email Verified Successfully' })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Check if user is authenticated
export const isAuthenticated = async (req, res) => {
    try {
        res.json({ success: true })
    } catch (error) {
        res.json({ success: false, message: message.error })
    }
}

// password reset email OTP
export const sendResetOtp = async (req, res) => {
    const { email } = req.body
    if (!email) {
        return res.json({ success: false, message: 'Email is required' })
    }
    try {
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000))
        user.resetOtp = otp
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000
        user.save()
        const mailOption = {
            from: process.env.SENDERS_EMAIL,
            to: user.email,
            subject: `Account Reset OTP for : ${user.email}`,
            text: `Your Reset OTP : ${otp} to Reset Your Account. Do not share with anybody`
        }
        await transporter.sendMail(mailOption)
        res.json({ success: true, message: 'Successfully Account Reset Otp Sent to your email' })
    } catch (error) {
        res.json({ success: false, message: message.error })
    }
}
// Reset User Password
export const resetPassword = async (req, res) => {
    // const userId = req.userId
    // const user=await userModel.findById(userId)

    const {email, otp, newpassword } = req.body
    
    if (!email || !otp || !newpassword) {
        return res.json({ success: false, message: 'Email, OTP and new Password are required' })
    }
    try {
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.json({ success: false, message: 'User not found' })
        }
        if (user.resetOtp === '' || user.resetOtp !== otp) {
            return res.json({ success: false, message: 'Invalid OTP' })
        }
        if (user.resetOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'OTP Expired' })
        }
        const hashedPassword = await bcrypt.hash(newpassword, 10)

        user.password = hashedPassword
        user.resetOtp = ''
        user.resetOtpExpireAt = 0
        await user.save()

        res.json({ success: true, message: 'Password Reset Successfully' })
    } catch (error) {
        res.json({ success: false, message: message.error })
    }
}




