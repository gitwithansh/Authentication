import React ,{useContext} from 'react'
import './Header.css'
import { RiRobot3Line } from "react-icons/ri";
import { MdWavingHand } from "react-icons/md";
import  AppContent  from '../context/AppContext.jsx';


const Header = () => {
  const {userData}=useContext(AppContent)
  return (
    <>
      <div className="header">
        <h1><RiRobot3Line /></h1>
        <h4>Hey {userData ? userData.name : 'Developer'}  <span><MdWavingHand /></span></h4>
        <h2>Welcome to our app</h2>
        <p>Let's start with product tour and we will have you up and <br /> running in no time!</p>
        <button>Get Started</button>
      </div>
    </>
  )
}

export default Header
