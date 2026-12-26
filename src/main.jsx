import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { runEligibilityTests } from './utils/eligibility.js';
import './index.css';

runEligibilityTests();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
