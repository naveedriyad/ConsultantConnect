import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import Questionnaire from './components/Questionnaire';
import Directory from './components/Directory'; // <-- 1. Directory is safely imported here
import Checkout from './components/Checkout';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Auth />} />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/questionnaire" 
          element={
            <ProtectedRoute>
              <Questionnaire />
            </ProtectedRoute>
          } 
        />

        {/* --- 2. THE DIRECTORY ROUTE IS SECURELY INSIDE THE ROUTES BLOCK --- */}
        <Route 
          path="/directory" 
          element={
            <ProtectedRoute>
              <Directory />
            </ProtectedRoute>
            
          } 
        />
        <Route 
       path="/checkout" 
       element={
         <ProtectedRoute>
           <Checkout />
         </ProtectedRoute>
       } 
     />

        {/* 3. The Catch-All safety net remains at the very bottom */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
    
  );
}

export default App;