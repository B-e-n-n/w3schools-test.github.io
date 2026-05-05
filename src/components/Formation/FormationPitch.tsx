// src/components/Formation/FormationPitch.tsx

import React, { useEffect, useRef } from 'react';
import { Player } from '../../interfaces/Player';
import './FormationPitch.scss';
import PlayerContextMenu from '../PlayerContextMenu/PlayerContextMenu';
import { sortPlayersByPosition } from '../../utils/playerUtils';
import useContextMenu from '../../hooks/useContextMenu';
import usePlayerTransfers from '../../hooks/usePlayerTransfers';
import useSortedPlayersByScore from '../../hooks/useSortedPlayersByScore';
import FormationRow from './FormationRow';
import SubstitutesRow from './SubstitutesRow';

interface FormationPitchProps {
  players: Player[];
  finalTeam: Player[];
  starting11: Player[];
  substitutes: Player[];
  onTransfer: (
    updatedFinalTeam: Player[],
    inwardPlayer: Player | null,
    outwardPlayer: Player | null,
  ) => void;
}

const FormationPitch: React.FC<FormationPitchProps> = ({
  players,
  finalTeam,
  starting11: initialStarting11,
  substitutes: initialSubstitutes,
  onTransfer,
}) => {
  const [starting11, setStarting11] =
    React.useState<Player[]>(initialStarting11);
  const [substitutes, setSubstitutes] =
    React.useState<Player[]>(initialSubstitutes);

  const {
    contextMenu,
    substitutionMode,
    openContextMenu,
    closeContextMenu,
    activateSubstitutionMode,
    resetSubstitutionMode,
  } = useContextMenu();
  const { handleTransferInitiation } = usePlayerTransfers(
    finalTeam,
    starting11,
  );
  const { recommendedTransfers } = useSortedPlayersByScore(
    starting11,
    substitutes,
  );

  const contextMenuRef = useRef<HTMLDivElement | null>(null);

  const saveTeamToLocalStorage = () => {
    localStorage.setItem('starting11', JSON.stringify(starting11));
    localStorage.setItem('substitutes', JSON.stringify(substitutes));
  };

  useEffect(saveTeamToLocalStorage, [starting11, substitutes]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        contextMenuRef.current &&
        !contextMenuRef.current.contains(event.target as Node)
      ) {
        closeContextMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeContextMenu]);

  const handlePlayerClick = (
    event: React.MouseEvent,
    player: Player,
    isOnField: boolean,
  ) => {
    if (substitutionMode.active) {
      performSubstitution(player, isOnField);
    } else {
      const position = { top: event.clientY, left: event.clientX };
      openContextMenu(player, isOnField, position);
    }
  };

  const handleSubstitute = () => {
    if (contextMenu.player) {
      const isOnField = starting11.some((p) => p.id === contextMenu.player!.id);

      if (isOnField && substitutes.length < 4) {
        addPlayerToSubstitutes(contextMenu.player!);
      } else if (!isOnField && starting11.length < 11) {
        addPlayerToStarting11(contextMenu.player!);
      } else {
        activateSubstitutionMode();
      }
      closeContextMenu();
    }
  };

  const addPlayerToStarting11 = (player: Player) => {
    setStarting11((prev) => {
      const updatedStarting11 = sortPlayersByPosition([...prev, player]);
      onTransfer([...updatedStarting11, ...substitutes], player, null);
      return updatedStarting11;
    });
    setSubstitutes((prev) => prev.filter((p) => p.id !== player.id));
  };

  const addPlayerToSubstitutes = (player: Player) => {
    setSubstitutes((prev) => {
      const updatedSubstitutes = sortPlayersByPosition([...prev, player]);
      onTransfer([...starting11, ...updatedSubstitutes], null, player);
      return updatedSubstitutes;
    });
    setStarting11((prev) => prev.filter((p) => p.id !== player.id));
  };

  const validateFormationConstraints = (newStarting11: Player[]): boolean => {
    const goalkeeperCount = newStarting11.filter(
      (p) => p.element_type === 1,
    ).length;
    const defenderCount = newStarting11.filter(
      (p) => p.element_type === 2,
    ).length;
    const midfielderCount = newStarting11.filter(
      (p) => p.element_type === 3,
    ).length;
    const forwardCount = newStarting11.filter(
      (p) => p.element_type === 4,
    ).length;

    return (
      goalkeeperCount === 1 &&
      defenderCount >= 3 &&
      defenderCount <= 5 &&
      midfielderCount <= 5 &&
      forwardCount <= 3
    );
  };

  const performSubstitution = (secondPlayer: Player, isOnField: boolean) => {
    if (substitutionMode.firstPlayer) {
      const { newStarting11, newSubstitutes } = substitutePlayers(
        substitutionMode.firstPlayer,
        secondPlayer,
        isOnField,
      );
      setStarting11(newStarting11);
      setSubstitutes(newSubstitutes);
      resetSubstitutionMode();
      onTransfer(
        [...newStarting11, ...newSubstitutes],
        secondPlayer,
        substitutionMode.firstPlayer,
      );
    }
  };

  const substitutePlayers = (
    firstPlayer: Player,
    secondPlayer: Player,
    isOnField: boolean,
  ) => {
    let newStarting11 = [...starting11];
    let newSubstitutes = [...substitutes];

    if (substitutionMode.isOnField && !isOnField) {
      newStarting11 = newStarting11.filter((p) => p.id !== firstPlayer.id);
      newSubstitutes = newSubstitutes.filter((p) => p.id !== secondPlayer.id);
      newStarting11.push(secondPlayer);
      newSubstitutes.push(firstPlayer);
    } else if (!substitutionMode.isOnField && isOnField) {
      newSubstitutes = newSubstitutes.filter((p) => p.id !== firstPlayer.id);
      newStarting11 = newStarting11.filter((p) => p.id !== secondPlayer.id);
      newSubstitutes.push(secondPlayer);
      newStarting11.push(firstPlayer);
    }

    if (validateFormationConstraints(newStarting11)) {
      return {
        newStarting11: sortPlayersByPosition(newStarting11),
        newSubstitutes: sortPlayersByPosition(newSubstitutes),
      };
    }

    return { newStarting11: starting11, newSubstitutes: substitutes };
  };

  const handleTransfer = (inwardPlayer: Player) => {
    const outwardPlayer = contextMenu.player;
    if (!outwardPlayer) return;

    const isOnField = starting11.some((p) => p.id === outwardPlayer.id);

    if (isOnField) {
      setStarting11((prev) =>
        prev.map((p) => (p.id === outwardPlayer.id ? inwardPlayer : p)),
      );
    } else {
      setSubstitutes((prev) =>
        prev.map((p) => (p.id === outwardPlayer.id ? inwardPlayer : p)),
      );
    }

    onTransfer([...starting11, ...substitutes], inwardPlayer, outwardPlayer);
    handleTransferInitiation(inwardPlayer);
    closeContextMenu();
  };

  const movePlayer = (
    dragIndex: number,
    hoverIndex: number,
    rowIndex: number,
    isOnField: boolean,
  ) => {
    if (isOnField) {
      const rowPlayers = starting11.filter(
        (p) => p.element_type === rowIndex + 1,
      );
      const [draggedPlayer] = rowPlayers.splice(dragIndex, 1);
      rowPlayers.splice(hoverIndex, 0, draggedPlayer);

      const updatedStarting11 = starting11
        .filter((p) => p.element_type !== rowIndex + 1)
        .concat(rowPlayers);

      if (validateFormationConstraints(updatedStarting11)) {
        setStarting11(sortPlayersByPosition(updatedStarting11));
        onTransfer(updatedStarting11, null, null);
      }
    } else {
      const updatedSubstitutes = [...substitutes];
      const [draggedPlayer] = updatedSubstitutes.splice(dragIndex, 1);
      updatedSubstitutes.splice(hoverIndex, 0, draggedPlayer);

      setSubstitutes(sortPlayersByPosition(updatedSubstitutes));
      onTransfer([...starting11, ...updatedSubstitutes], null, null);
    }
  };

  return (
    <div>
      <div className="formation-pitch">
        <br />
        <div className="formation-rows">
          {[1, 2, 3, 4].map((rowIndex) => (
            <FormationRow
              key={`row-${rowIndex}`}
              players={starting11.filter(
                (player) => player.element_type === rowIndex,
              )}
              positionClass={`position-${rowIndex}`}
              rowIndex={rowIndex - 1}
              onPlayerClick={handlePlayerClick}
              movePlayer={movePlayer}
            />
          ))}
        </div>
        <br />
        <br />
      </div>

      <div className="substitutes-section">
        {substitutes.length > 0 && (
          <SubstitutesRow
            substitutes={substitutes}
            onPlayerClick={handlePlayerClick}
            movePlayer={(dragIndex, hoverIndex) =>
              movePlayer(dragIndex, hoverIndex, 0, false)
            }
          />
        )}
      </div>

      {contextMenu.visible && contextMenu.player && (
        <div
          ref={contextMenuRef}
          style={{
            position: 'fixed',
            top: contextMenu.position.top,
            left: contextMenu.position.left,
          }}
        >
          <PlayerContextMenu
            onSubstitute={handleSubstitute}
            onTransfer={(player) => handleTransfer(player)}
            position={contextMenu.position}
            recommendedIn={recommendedTransfers[contextMenu.player!.id]}
            allPlayers={players}
          />
        </div>
      )}
    </div>
  );
};

export default FormationPitch;
