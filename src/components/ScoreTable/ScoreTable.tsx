// src/components/RecommendationsTable.tsx

import React, { useState } from 'react';
import { Player } from '../../interfaces/Player';
import { Team } from '../../interfaces/Team';
import TableRow from '../Table/TableRow';
import ScoreTableHeader from './ScoreTableHeader';

interface ScoreTableProps {
  topPlayers: Player[]; // Top players to display
  teams: Team[]; // Array of team data
}

/**
 * The RecommendationsTable component.
 */
const ScoreTable: React.FC<ScoreTableProps> = ({ topPlayers, teams }) => {
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Player;
    direction: 'ascending' | 'descending';
  } | null>(null);

  // Sorting handler
  const onSort = (key: keyof Player) => {
    let direction: 'ascending' | 'descending' = 'ascending';
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === 'ascending'
    ) {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  // Sorting logic
  const sortedPlayers = React.useMemo(() => {
    if (!sortConfig) return topPlayers;

    return [...topPlayers].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'ascending' ? 1 : -1;
      }
      return 0;
    });
  }, [topPlayers, sortConfig]);

  return (
    <table>
      <ScoreTableHeader onSort={onSort} sortConfig={sortConfig} />
      <tbody>
        {sortedPlayers.map((item) => (
          <TableRow key={item.id} item={item} teams={teams} />
        ))}
      </tbody>
    </table>
  );
};

export default ScoreTable;
