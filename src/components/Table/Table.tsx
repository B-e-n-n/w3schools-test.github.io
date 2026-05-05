// src/components/Table/Table.tsx

import React, { useMemo } from 'react';
import { Player } from '../../interfaces/Player';
import { Team } from '../../interfaces/Team';
import TableHeader from './TableHeader';
import TableRow from './TableRow';
import './Table.scss';

/**
 * Describes the table properties.
 */
interface TableProps {
  data: Player[]; // Array of player data
  teams: Team[]; // Array of team data
}

/**
 * The table component.
 */
const Table: React.FC<TableProps> = ({ data, teams }) => {
  const sortedData = useMemo(() => data, [data]); // Memoize the data if sorting is not required

  return (
    <div className="table-container">
      <table>
        <TableHeader onSort={() => {}} sortConfig={null} />
        <tbody>
          {sortedData.map((item) => (
            <TableRow key={item.id} item={item} teams={teams} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
