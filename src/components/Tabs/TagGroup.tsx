// src/components/Tabs/Tabs.tsx
import './Tabs.scss';

import React, { useState } from 'react';
import Tab from './Tab'; // Import the Tab component

interface TabsProps {
  tabs: { label: string; content: React.ReactNode }[]; // Array of tab data with label and content
}

/**
 * The Tabs component.
 */
const Tabs: React.FC<TabsProps> = ({ tabs }) => {
  const [activeTab, setActiveTab] = useState(0); // Default to the first tab

  const handleTabClick = (index: number) => {
    setActiveTab(index); // Set the active tab based on the index
  };

  return (
    <div className="tabs-container">
      <div className="tabs">
        {tabs.map((tab, index) => (
          <Tab
            key={index}
            label={tab.label}
            active={index === activeTab}
            onClick={() => handleTabClick(index)}
          />
        ))}
      </div>
      <div className="tab-content">
        {tabs[activeTab].content} {/* Render the content of the active tab */}
      </div>
    </div>
  );
};

export default Tabs;
