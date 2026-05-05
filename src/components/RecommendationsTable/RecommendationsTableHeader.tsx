// src/components/RecommendationsTableHeader.tsx

import React from 'react';
import { Player } from '../../interfaces/Player';

/**
 * Describes the header properties for the recommendations table.
 */
interface RecommendationsTableHeaderProps {
  onSort: (key: keyof Player) => void; // Function to handle sorting
  sortConfig: {
    key: keyof Player;
    direction: 'ascending' | 'descending';
  } | null; // Current sort configuration
}

/**
 * The recommendations table header component.
 */
const RecommendationsTableHeader: React.FC<RecommendationsTableHeaderProps> = ({
  onSort,
  sortConfig,
}) => {
  const headers = ['id', 'name', 'total_points', 'now_cost', 'team'];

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
        {headers.map((key) => (
          <th
            key={key}
            onClick={() => onSort(key as keyof Player)}
            aria-sort={sortConfig?.key === key ? sortConfig.direction : 'none'}
          >
            {key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}{' '}
            {getSortIndicator(key as keyof Player)}
          </th>
        ))}
      </tr>
    </thead>
  );
};

export default RecommendationsTableHeader;
