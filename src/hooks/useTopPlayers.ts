// src/hooks/useTopPlayers.ts

import { useState, useCallback } from 'react';
import { Player } from '../interfaces/Player';

/**
 * Custom hook to calculate top players based on value score.
 * @param players - Array of player data.
 * @returns An object containing top players and functions to set and calculate them.
 */
const useTopPlayers = (players: Player[]) => {
  const [topPlayers, setTopPlayers] = useState<Player[]>([]); // State to hold top players

  const calculateTopPlayers = useCallback(() => {
    const valuePlayers = players.map((player) => {
      const valueScore =
        (player.total_points +
          (parseFloat(player.expected_goals) || 0) +
          (parseFloat(player.expected_assists) || 0) +
          player.clean_sheets * 4 +
          player.bonus) /
        player.now_cost;

      return { player, valueScore };
    });

    // Sort players based on value score
    valuePlayers.sort((a, b) => b.valueScore - a.valueScore);

    // Take the top 10 players
    const top10Players = valuePlayers.slice(0, 10).map((item) => item.player);
    setTopPlayers(top10Players); // Set the top players in state
  }, [players]);

  return { topPlayers, setTopPlayers, calculateTopPlayers }; // Return top players, setter, and calculate function
};

export default useTopPlayers;
