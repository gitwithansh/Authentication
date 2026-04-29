import React,{useContext} from 'react'
import './Navbar.css'
import { FaLongArrowAltRight } from "react-icons/fa";
import {useNavigate}from 'react-router-dom'
import AppContent from '../context/AppContext.jsx';
import axios from 'axios';
import { toast } from 'react-toastify';

const Navbar = () => {
  const navigate=useNavigate()
  const {userData,backendUrl,setUserData,setIsLoggedin}=useContext(AppContent)
  // const click=()=>{
  //   navigate('/login')
  // }
  const logout=async()=>{
    try {
      axios.defaults.withCredentials=true
      const {data}=await axios.post(backendUrl+'/api/auth/logout')
      data.success && setIsLoggedin(false)
      data.success && setUserData(false)
      navigate('/')
    } catch (error) {
      toast.error(error.message)
    }
  }
  const sendVerificationOtp=async()=>{
    try {
      axios.defaults.withCredentials=true
      const {data}=await axios.post(backendUrl+'/api/auth/verifyotp')
      if (data.success ) {
        navigate('/email-verify')
        toast.success(data.message)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }
  return (
    <>
    <div className='nav'>
     <h1>Ansh<span>Tech</span></h1>
     {userData ? <div className='group'><span className='groupsp'>{userData.name[0].toUpperCase()}</span>
      <div className="group2">
      <ul>
        {!userData.isAccountVerified && <li onClick={sendVerificationOtp}>Verify Email</li>}
        <li onClick={logout}>LogOut</li>
      </ul>
      </div>
      </div> : <button onClick={()=>{navigate('/login')}}>Login <span><FaLongArrowAltRight /></span></button> }
      
        
        
    </div>
    </>
  )
}

export default Navbar
