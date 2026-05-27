import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LanguageSelector from './LanguageSelector';
import Home from './Home';
import Verification from './Verification';
import CreateAccount from './CreateAccount';
import Adminpanal from './Adminpanal';

function App() {
  // Global state to track language across all routes (default: English)
  const [lang, setLang] = useState('en');

  return (
    <Router>
      <Routes>
        {/* Route 1: The Initial Kiosk Screen */}
        <Route 
          path="/" 
          element={<LanguageSelector lang={lang} setLang={setLang} />} 
        />
        
        {/* Route 2: The Main Dashboard */}
        <Route 
          path="/home" 
          element={<Home lang={lang} />} 
        />
        <Route
          path="/adminpanal"
          element={<Adminpanal />}
        />
        <Route
        path="/verify"
        element={<Verification lang={lang } /> }
        />
      <Route
        path="/create-account"
        element={<CreateAccount lang={lang} />}
      />
      </Routes>
    </Router>
  );
}

export default App;