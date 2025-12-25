import React from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Experience from './components/Experience';
import "./index.css"; // Ensure Tailwind is applied

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Experience />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
