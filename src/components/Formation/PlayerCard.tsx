import React from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { Player } from '../../interfaces/Player';
import './FormationPitch.scss';
import { getPlayerImageUrl, getPositionName } from '../../utils/playerUtils';

interface PlayerCardProps {
  player: Player;
  index: number;
  rowIndex: number;
  isOnField: boolean;
  positionClass: string;
  onClick: (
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

const PlayerCard: React.FC<PlayerCardProps> = ({
  player,
  index,
  rowIndex,
  isOnField,
  positionClass,
  onClick,
  movePlayer,
}) => {
  const [{ isDragging }, dragRef] = useDrag({
    type: 'PLAYER',
    item: { index, rowIndex },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, dropRef] = useDrop({
    accept: 'PLAYER',
    hover: (item: { index: number; rowIndex: number }) => {
      if (item.index !== index && item.rowIndex === rowIndex) {
        movePlayer(item.index, index, rowIndex, isOnField);
        item.index = index;
      }
    },
  });

  // Render Injury Icon
  const renderInjuryIcon = () => {
    let iconClass = '';
    if (player.chance_of_playing_next_round === null) {
      return;
    }
    if (player.chance_of_playing_next_round <= 25) {
      iconClass = 'injury-icon red';
    } else if (player.chance_of_playing_next_round <= 75) {
      iconClass = 'injury-icon yellow';
    } else {
      return null;
    }

    return (
      <div
        className={iconClass}
        title={`Chance of playing: ${player.chance_of_playing_next_round}%`}
      />
    );
  };

  return (
    <div
      ref={(node) => dragRef(dropRef(node))}
      className={`player-card ${positionClass}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      onClick={(e) => onClick(e, player, isOnField)}
    >
      <div className="player-image">
        <img
          src={getPlayerImageUrl(player)}
          alt={`${player.first_name} ${player.second_name}`}
        />
      </div>
      {renderInjuryIcon()}
      <div className="player-name">
        {player.first_name} {player.second_name}
      </div>
      <div className="player-position">
        {getPositionName(player.element_type)}
      </div>
    </div>
  );
};

export default PlayerCard;
