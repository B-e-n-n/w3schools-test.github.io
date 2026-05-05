// src/components/RecommendationsTableHeader.tsx

import React from 'react';
import { Player } from '../../interfaces/Player';

interface ScoreTableHeaderProps {
  onSort: (key: keyof Player) => void; // Function to handle sorting
  sortConfig: {
    key: keyof Player;
    direction: 'ascending' | 'descending';
  } | null; // Current sort configuration
}

/**
 * The score table header component.
 */
const ScoreTableHeader: React.FC<ScoreTableHeaderProps> = ({
  onSort,
  sortConfig,
}) => {
  // Define headers and respective keys
  const headers: { label: string; key: keyof Player }[] = [
    { label: 'Image', key: 'id' },
    { label: 'First Name', key: 'first_name' },
    { label: 'Second Name', key: 'second_name' },
    { label: 'Position', key: 'element_type' },
    { label: 'Total Points', key: 'total_points' },
    { label: 'Cost Now', key: 'now_cost' },
    { label: 'Team', key: 'team' },
  ];

  const getSortIndicator = (key: keyof Player) => {
    if (!sortConfig) return null;
    return sortConfig.key === key
      ? sortConfig.direction === 'ascending'
        ? ' 🔼'
        : ' 🔽'
      : null;
  };

  return (
    <thead>
      <tr>
        {headers.map(({ label, key }) => (
          <th
            key={key}
            onClick={() => onSort(key)}
            aria-sort={sortConfig?.key === key ? sortConfig.direction : 'none'}
          >
            {label} {getSortIndicator(key)}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default ScoreTableHeader;
