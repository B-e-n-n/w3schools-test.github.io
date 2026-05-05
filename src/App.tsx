// src/App.tsx

import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Home from './pages/Home'; // Import the Home component
import useFetchPlayers from './hooks/useFetchPlayers'; // Custom hook for fetching data
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

/**
 * Main application component.
 * @returns The main application UI.
 */
const App: React.FC = () => {
  const { data, teams, loading, error } = useFetchPlayers(); // Use custom hook for fetching data

  if (loading) {
    return <div>Loading...</div>; // Loading state
  }

  if (error) {
    return <div>{error}</div>; // Display error message
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <Routes>
          <Route path="/" element={<Home players={data} teams={teams} />} />
        </Routes>
      </Router>
    </DndProvider>
  );
};

export default App;
