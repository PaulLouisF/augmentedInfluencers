import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { InfluencerDetail } from './pages/InfluencerDetail';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/influencer/:id" element={<InfluencerDetail />} />
      </Routes>
    </Router>
  );
}

export default App;
