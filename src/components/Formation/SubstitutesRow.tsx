import React from 'react';
import { Player } from '../../interfaces/Player';
import PlayerCard from './PlayerCard';

interface SubstitutesRowProps {
  substitutes: Player[];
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

const SubstitutesRow: React.FC<SubstitutesRowProps> = ({
  substitutes,
  onPlayerClick,
  movePlayer,
}) => (
  <div className="substitute-row">
    {substitutes.map((player, index) => (
      <PlayerCard
        key={player.id}
        player={player}
        index={index}
        rowIndex={0} // Set a distinct rowIndex for the substitutes row
        isOnField={false}
        positionClass={`position-${player.element_type}`} // Set positionClass dynamically based on position type
        onClick={onPlayerClick}
        movePlayer={movePlayer}
      />
    ))}
  </div>
);

export default SubstitutesRow;
