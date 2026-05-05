// src/hooks/useContextMenu.ts
import { useState } from 'react';
import { Player } from '../interfaces/Player';

interface ContextMenuState {
  visible: boolean;
  player: Player | null;
  position: { top: number; left: number };
  isOnField: boolean;
}

interface SubstitutionMode {
  active: boolean;
  firstPlayer: Player | null;
  isOnField: boolean;
}

const useContextMenu = () => {
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    player: null,
    position: { top: 0, left: 0 },
    isOnField: false,
  });

  const [substitutionMode, setSubstitutionMode] = useState<SubstitutionMode>({
    active: false,
    firstPlayer: null,
    isOnField: false,
  });

  const openContextMenu = (
    player: Player,
    isOnField: boolean,
    position: { top: number; left: number },
  ) => {
    setContextMenu({
      visible: true,
      player,
      position,
      isOnField,
    });
  };

  const closeContextMenu = () => {
    setContextMenu({
      visible: false,
      player: null,
      position: { top: 0, left: 0 },
      isOnField: false,
    });
  };

  const activateSubstitutionMode = () => {
    if (contextMenu.player) {
      setSubstitutionMode({
        active: true,
        firstPlayer: contextMenu.player,
        isOnField: contextMenu.isOnField,
      });
      closeContextMenu();
    }
  };

  const resetSubstitutionMode = () => {
    setSubstitutionMode({ active: false, firstPlayer: null, isOnField: false });
  };

  return {
    contextMenu,
    substitutionMode,
    openContextMenu,
    closeContextMenu,
    activateSubstitutionMode,
    resetSubstitutionMode,
  };
};

export default useContextMenu;
