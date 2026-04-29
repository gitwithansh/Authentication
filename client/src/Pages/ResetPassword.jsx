import React, {useContext, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MdEmail } from "react-icons/md";
import { FaLock } from "react-icons/fa6";
import AppContent from '../context/AppContext';
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPassword = () => {
  axios.defaults.withCredentials=true
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [newpassword, setNewPassword] = useState('')
  const [isEmailSent,setIsEmailSent] = useState(false)
  const [otp,setOtp] = useState('')
  const [isOtpSubmitted,setIsOtpSubmitted] = useState(false)
  const {backendUrl}=useContext(AppContent)

  const inputRefs = React.useRef([])
  const handleInput = (e, index) => {
    if (e.target.value.length > 0 && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1].focus()
    }
  }
  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }
  const handlePaste = (e) => {
    const paste = e.clipboardData.getData('text')
    const pasteArray = paste.split('')
    pasteArray.forEach((char, index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value = char
      }
    });
  }
  const onSubmitEmail=async(e)=>{
    e.preventDefault()
    try {
      
      const {data}=await axios.post(backendUrl+'/api/auth/send-reset-otp',{email})
      data.success?toast.success(data.message):toast.error(data.message)
      data.success&&setIsEmailSent(true)
    } catch (error) {
      toast.error(error.message)
    }
  }
  const onSubmitOTP=async(e)=>{
    e.preventDefault()
    // const otpArray=inputRefs.current.map(e=>e.value)
    // setOtp(otpArray.join(''))
    const enteredOtp=inputRefs.current.map(input=>input?input.value:'').join('')
    setOtp(enteredOtp)
    setIsOtpSubmitted(true)
  }
  const onSubmitNewPassword=async(e)=>{
    e.preventDefault()
    
    try {
      // console.log('email',{email,otp,newpassword})
      const {data}=await axios.post(backendUrl+'/api/auth/reset-password',{email,otp,newpassword})
      data.success?toast.success(data.message):toast.error(data.message)
      data.success&&navigate('/')
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <>
      <div className="navi" onClick={() => navigate('/')}>
        <h1 >Ansh<span>Tech</span></h1>
      </div>
      {!isEmailSent && <div className="login" style={{ maxWidth: "350px", minHeight: "160px" }}>
        <form onClick={onSubmitEmail} >
          <h1 style={{ color: "orange" }}>Reset your Password</h1>
          <p style={{ color: "pink" }}>enter your details here to reset</p>
          <div className="email">
            <MdEmail />
            <input type="email" name="email" value={email} onChange={e => setEmail(e.target.value)} id="" required placeholder='Email' />
          </div>
          <button style={{ margin: "10px", width: "155px" }} type='submit'>Reset Password</button>
        </form>
      </div>}
      
      {/* reset otp enter */}
      { !isOtpSubmitted && isEmailSent && <div className="login" style={{ maxWidth: "350px", minHeight: "160px" }}>
          <form onSubmit={onSubmitOTP} style={{ maxWidth: "350px", minHeight: "160px" }}>
            <h1 style={{ color: "orange" }}>ResetPassword OTP</h1>
            <p style={{ color: "pink" }}>enter restet otp </p>
            <div onPaste={handlePaste} className="otp" style={{ display: "flex", color: "white", gap: "6px", marginTop: "15px", justifyContent: "space-between", padding: "5px" }}>
              {Array(6).fill(0).map((_, index) => (
                <input type="text" ref={e => inputRefs.current[index] = e} onInput={(e) => handleInput(e, index)} onKeyDown={(e) => handleKeyDown(e, index)} maxLength='1' key={index} required style={{ width: "20%", height: "12%", backgroundColor: "#333A5C", color: "white", textAlign: "center", borderRadius: "8px", padding: "8px" }} />
              ))}
            </div>
            <button style={{ margin: "10px", width: "155px" }} type='submit'>Submit</button>
          </form>
        </div>}
        
        {/* enter new password */}
        { isOtpSubmitted && isEmailSent &&
          <div className="login" style={{ maxWidth: "350px", minHeight: "160px" }}>
        <form onSubmit={onSubmitNewPassword} >
          <h1 style={{ color: "orange" }}>Reset your Password</h1>
          <p style={{ color: "pink" }}>enter your new password to reset</p>
          <div className="password">
                     <FaLock />
                     <input type="password" name="password" value={newpassword} onChange={e=>setNewPassword(e.target.value)} id="" required placeholder=' New Password' />
                    </div>
          <button style={{ margin: "10px", width: "155px" }} type='submit'>Reset Password</button>
        </form>
      </div>}
       
    </>
  )
}

export default ResetPassword
