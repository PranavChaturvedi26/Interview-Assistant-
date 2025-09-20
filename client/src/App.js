import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { InterviewProvider } from './context/InterviewContext';
import ErrorBoundary from './components/ErrorBoundary';
import HomePage from './pages/HomePage';
import InterviewPage from './pages/InterviewPage';
import ReportPage from './pages/ReportPage';

function App() {
  return (
    <ErrorBoundary>
      <InterviewProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <ErrorBoundary>
              <Routes>
                <Route path="/" element={<ErrorBoundary><HomePage /></ErrorBoundary>} />
                <Route path="/interview" element={<ErrorBoundary><InterviewPage /></ErrorBoundary>} />
                <Route path="/report" element={<ErrorBoundary><ReportPage /></ErrorBoundary>} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </ErrorBoundary>
          </div>
        </Router>
      </InterviewProvider>
    </ErrorBoundary>
  );
}

export default App;