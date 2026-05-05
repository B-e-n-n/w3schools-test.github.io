// src/components/Formation/FormationRow.tsx
import React from 'react';
import { Player } from '../../interfaces/Player';
import PlayerCard from './PlayerCard';

interface FormationRowProps {
  players: Player[];
  positionClass: string;
  rowIndex: number; // New prop for row index
  onPlayerClick: (
    event: React.MouseEvent,
    player: Player,
    isOnField: boolean,
  ) => void;
  movePlayer: (
    dragIndex: number,
    hoverIndex: number,
    rowIndex: number,
    isOnField: boolean,
  ) => void;
}

const FormationRow: React.FC<FormationRowProps> = ({
  players,
  positionClass,
  rowIndex,
  onPlayerClick,
  movePlayer,
}) => (
  <div className={`formation-row ${positionClass}`}>
    {players.map((player, index) => (
      <PlayerCard
        key={player.id}
        player={player}
        index={index}
        rowIndex={rowIndex} // Pass rowIndex to PlayerCard
        isOnField={true}
        positionClass={positionClass}
        onClick={onPlayerClick}
        movePlayer={movePlayer}
      />
    ))}
  </div>
);

export default FormationRow;
