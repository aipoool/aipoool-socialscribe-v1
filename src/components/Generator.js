/* global chrome */ 

import React, {useState, useEffect} from 'react'
import { BsGear } from "react-icons/bs";
import { ROUTES } from '../utils/routes';
//import { loadData } from '../utils/localStorage';
import axios from 'axios';
var data;

function Generator ({ setPage }) {

  const [user , setUser] = React.useState([]); 

  // const fetchSessionData = async() => {
  //   try{
  //     const response = await axios.get("http://localhost:6005/auth/user");
  //     console.log(response); 
  //     // const userData = response.data.user; 
  //     // console.log(typeof userData);
  //     // setUser(userData);
      
  //   }catch(error){
  //     console.log("error", error); 
  //   }
  // }

  // useEffect(() => {
  //   fetchSessionData()
  // }, [])
  

  return (
    <div class="flex flex-col">
      <div className="flex flex-row justify-between mx-5 my-3 items-center"> 
        <h2 className="text-2xl font-bold">ReplAI Test</h2>
        <button 
          onClick={() => {
            setPage(ROUTES.PROFILE);
          }}  
          className="border mr-[1px] p-2 border-solid border-gray-600 rounded-[100%] hover:bg-gray-200 hover:border-2 hover:mr-0 transition duration-300 ease-in-out">
            <BsGear />
        </button>
      </div>
    </div>
  )
}

export default Generator
