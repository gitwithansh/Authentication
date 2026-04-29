import axios from 'axios'
import React from 'react'
import { useContext,useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AppContent from '../context/AppContext'
import { toast } from 'react-toastify'

const EmailVerify = () => {
  axios.defaults.withCredentials=true
  const {backendUrl,isLoggedin,userData,getUserData}=useContext(AppContent)
  const navigate = useNavigate()
  const inputRefs = React.useRef([])
  const handleInput = (e,index)=>{
    if (e.target.value.length>0 && index<inputRefs.current.length-1) {
      inputRefs.current[index+1].focus()
    }
  }
  const handleKeyDown = (e,index)=>{
    if (e.key==='Backspace' && e.target.value==='' && index>0) {
      inputRefs.current[index-1].focus()
    }
  }
  const handlePaste=(e)=>{
    const paste=e.clipboardData.getData('text')
    const pasteArray=paste.split('')
    pasteArray.forEach((char,index) => {
      if (inputRefs.current[index]) {
        inputRefs.current[index].value=char
      }
    });
  }
  const onSubmitHandler=async(e)=>{
    try {
      e.preventDefault()
      
      const otpArray=inputRefs.current.map(e=>e.value)
      const otp=otpArray.join('')
      const {data}=await axios.post(backendUrl+'/api/auth/verify-account',{otp})
      if(data.success){
        toast.success(data.message)
        getUserData()
        navigate('/')
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }
  // agar user email already verified h
  useEffect(()=>{
    isLoggedin && userData && userData.isAccountVerified && navigate('/')
  },[isLoggedin,userData])
  return (
    <>
      <div className="navi" onClick={() => navigate('/')}>
        <h1 >Ansh<span>Tech</span></h1>
      </div>
      <div className="login" style={{ maxWidth : "350px", minHeight : "160px"}}>
        <form onSubmit={onSubmitHandler}>
          <h1 style={{color:"orange"}}>Verify your Account</h1>
          <p style={{color:"pink"}}>enter otp here sent on your gmail</p>
          <div onPaste={handlePaste} className="otp" style={{display:"flex",color:"white",gap:"6px",marginTop:"15px",justifyContent:"space-between",padding:"10px"}}>
            {Array(6).fill(0).map((_,index)=>(
              <input type="text" ref={e =>inputRefs.current[index] = e} onInput={(e)=>handleInput(e,index)} onKeyDown={(e)=>handleKeyDown(e,index)} maxLength='1' key={index} required style={{width:"12%",height:"12%",backgroundColor:"#333A5C", color:"white",textAlign:"center",borderRadius:"8px",padding:"8px"}} />
            ))}
          </div>
          <button style={{margin:"10px",width:"155px"}} type='submit'>Verify Email</button>
        </form>
      </div>
    </>
  )
}

export default EmailVerify
