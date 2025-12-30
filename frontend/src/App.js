import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Experience from './components/Experience';
import { Loader } from '@react-three/drei';
import "./index.css"; 

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Experience />} />
      </Routes>
      <Loader 
        containerStyles={{ background: '#f5f5f7' }}
        innerStyles={{ width: '40vw', height: '2px', background: '#e5e5e5' }}
        barStyles={{ background: '#1d1d1f', height: '100%' }}
        dataStyles={{ display: 'none' }}
      />
    </BrowserRouter>
  );
}

export default App;
