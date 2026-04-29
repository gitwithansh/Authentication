import React, { useContext, useState } from 'react'
import './Login.css'
import { IoPersonSharp } from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import { FaLock } from "react-icons/fa6";
import {useNavigate}from 'react-router-dom';
import  AppContent  from '../context/AppContext.jsx';
import axios from 'axios'
import {toast} from 'react-toastify'

const Login = () => {
  const navigate=useNavigate()
  const{backendUrl,setIsLoggedin,getUserData}=useContext(AppContent)
  const [state,setState]=useState('Sign Up')
  const [name,setName]=useState('')
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const onSubmitHandler=async(e)=>{
    try {
      e.preventDefault();
      axios.defaults.withCredentials=true
      if(state==='Sign Up'){
        let response=await axios.post(backendUrl+'/api/auth/register',{name,email,password})
        if (response.data.success) {
          setIsLoggedin(true)
          getUserData()
          navigate('/')
          console.log(response.data);
          
        }else{
          toast.error(response.data.message)
        }
      }else{
         let response=await axios.post(backendUrl+'/api/auth/login',{email,password})
        if (response.data.success) {
          setIsLoggedin(true)
          getUserData()
          navigate('/')
          console.log(response.data);
        }else{
          toast.error(response.data.message)
        }
      }
    } catch (error) {
      toast.error(error.message)
      // console.log(error.message);
      
    }
  }
  return (
    <>
    <div className="navi" onClick={()=>navigate('/')}>
      <h1 >Ansh<span>Tech</span></h1>
    </div>
    <div className="login">
      <h1>{state==='Sign Up'?'Create Account':'Login'}</h1>
       <p>{state==='Sign Up'?'Create Account':'Login'}</p>
        <form onSubmit={onSubmitHandler}>
          {state==='Sign Up' && (<div className="name">
            <IoPersonSharp />
            <input type="text" name="name" value={name} onChange={e=>setName(e.target.value)} id="" required placeholder='Full Name' />
          </div>)}
          
          <div className="email">
            <MdEmail />
            <input type="email" name="email" value={email} onChange={e=>setEmail(e.target.value)} id="" required placeholder='Email' />
          </div>
          <div className="password">
           <FaLock />
           <input type="password" name="password" value={password} onChange={e=>setPassword(e.target.value)} id="" required placeholder='Password' />
          </div>
          <p onClick={()=>navigate('/reset-password')} className='fgt'>Forgot Password?</p>
          <button type='submit'>{state}</button>
        </form>
        {state==='Sign Up'?(
        <p>Already have an account? <span onClick={()=>setState('Login')} >Login here</span></p>):
       ( <p>Don't have an account? <span onClick={()=>setState('Sign Up')}>Sign Up</span></p>)}
        </div>
    </>
  )
}

export default Login
