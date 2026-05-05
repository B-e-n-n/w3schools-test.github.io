// src/components/Tabs/Tab.tsx
import './Tabs.scss';

import React from 'react';

interface TabProps {
  label: string; // The label for the tab
  active: boolean; // Indicates if this tab is active
  onClick: () => void; // Click handler
}

/**
 * The Tab component.
 */
const Tab: React.FC<TabProps> = ({ label, active, onClick }) => {
  return (
    <div className={`tab ${active ? 'active' : ''}`} onClick={onClick}>
      {label}
    </div>
  );
};

export default Tab;
