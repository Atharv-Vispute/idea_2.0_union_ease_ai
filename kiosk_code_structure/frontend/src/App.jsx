import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// New folder paths
import LanguageSelector from './components/common/LanguageSelector';
import Home from './pages/Home';
import Verification from './pages/Verification';
import CreateAccount from './components/features/auth/CreateAccount';
import Adminpanal from './pages/Adminpanal';

function App() {
  const [lang, setLang] = useState('en');

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LanguageSelector lang={lang} setLang={setLang} />} />
        <Route path="/home" element={<Home lang={lang} />} />
        <Route path="/adminpanal" element={<Adminpanal />} />
        <Route path="/verify" element={<Verification lang={lang} />} />
        <Route path="/create-account" element={<CreateAccount lang={lang} />} />
      </Routes>
    </Router>
  );
}

export default App;