// src/components/RecommendationsTable.tsx

import React from 'react';
import { Player } from '../../interfaces/Player';
import { Team } from '../../interfaces/Team';
import TableRow from '../Table/TableRow';

interface RecommendationsTableProps {
  topPlayers: Player[]; // Top players to display
  teams: Team[]; // Array of team data
}

/**
 * The RecommendationsTable component.
 */
const RecommendationsTable: React.FC<RecommendationsTableProps> = ({
  topPlayers,
  teams,
}) => {
  return (
    <table>
      <thead>
        <tr>
          <th>Image</th>
          <th>First Name</th>
          <th>Second Name</th>
          <th>Position</th> {/* Add Position Header */}
          <th>Total Points</th>
          <th>Cost Now</th>
          <th>Team</th>
        </tr>
      </thead>
      <tbody>
        {topPlayers.map((item) => (
          <TableRow key={item.id} item={item} teams={teams} />
        ))}
      </tbody>
    </table>
  );
};

export default RecommendationsTable;
