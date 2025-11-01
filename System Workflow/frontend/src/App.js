import React, { useState } from 'react';
import DashboardScreen from './screens/DashboardScreen';
import Footer from './components/Footer'; // Component for bottom navigation tabs
import { useLanguage } from './constants/translations';

function App() {
  // Use a state to manage which tab (screen) is currently active
  const [currentScreen, setCurrentScreen] = useState('status'); 
  const lang = useLanguage('hi');

  // NOTE: In a real app, this would use a library like 'react-router-dom'

  // Simple rendering logic based on the active screen
  const renderScreen = () => {
    switch (currentScreen) {
      case 'status':
        // Placeholder ID - in a real app, this comes from resolveLocation
        return <DashboardScreen districtId={101} />; 
      case 'history':
        return <div>{lang('History')} Screen Coming Soon</div>;
      case 'compare':
        return <div>{lang('Compare')} Screen Coming Soon</div>;
      default:
        return <DashboardScreen districtId={101} />;
    }
  };

  return (
    <div className="app-container">
      {/* Header component for Language Switcher and Title */}
      {/* <Header /> */}
      
      {renderScreen()}
      
      {/* Fixed bottom navigation for easy access */}
      <Footer currentScreen={currentScreen} onNavigate={setCurrentScreen} />
    </div>
  );
}

export default App;