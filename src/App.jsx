import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Donations from './pages/Donations';

function App() {
  return (
    <Router>
      <div className="bg-slate-50 min-h-screen">
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-slate-900">Donation Management</h1>
          </div>
        </header>
        <main>
          <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/donations" element={<Donations />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;