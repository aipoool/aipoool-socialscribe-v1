import React, {useEffect, useState} from 'react';
import Generator from './components/Generator';
import Profile from './components/Profile';
import { ROUTES } from './utils/routes';
import { loadData } from './utils/localStorage';
import axios from 'axios';

function App() {
    const [page, setPage] = useState(); 
    //const [resume, setResume] = useState("test");
    const [openAIKey , setOpenAIKey] = useState("test-key");

    // Load data from local storage on component mount
    useEffect(() => {
      const fetchLocalData = async () => {
        //const localResume = await loadData("resume");
        const localOpenAIKey = await loadData("openAIKey");

        //setResume(localResume);
        setOpenAIKey(localOpenAIKey);
      };

      fetchLocalData();
    }, []);

  switch(page){
    case ROUTES.GENERATOR:
      return <Generator setPage={setPage}/>; 
    case ROUTES.PROFILE: 
      return <Profile 
              setPage={setPage} 
              openAIKey={openAIKey}
              setOpenAIKey={setOpenAIKey}
              />;

    default: 
      return <Generator setPage={setPage}/>;
  }

}

export default App;
