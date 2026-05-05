// src/hooks/useTopPlayersByPosition.ts

import { useState, useEffect } from 'react';
import { Player } from '../interfaces/Player';

type Position = 'goalkeepers' | 'defenders' | 'midfielders' | 'forwards';

const useTopPlayersByPosition = (players: Player[]) => {
  const [topPlayers, setTopPlayers] = useState<{ [key in Position]: Player[] }>(
    {
      goalkeepers: [],
      defenders: [],
      midfielders: [],
      forwards: [],
    },
  );

  useEffect(() => {
    const calculateTopPlayers = () => {
      const valuePlayers: {
        [key in Position]: { player: Player; valueScore: number }[];
      } = {
        goalkeepers: [],
        defenders: [],
        midfielders: [],
        forwards: [],
      };

      players.forEach((player) => {
        const valueScore =
          (player.total_points +
            (parseFloat(player.expected_goals) || 0) +
            (parseFloat(player.expected_assists) || 0) +
            player.clean_sheets * 4 +
            player.bonus) /
          player.now_cost;

        let position: Position | undefined;

        // Determine the position
        if (player.element_type === 1) position = 'goalkeepers';
        else if (player.element_type === 2) position = 'defenders';
        else if (player.element_type === 3) position = 'midfielders';
        else if (player.element_type === 4) position = 'forwards';

        if (position) {
          // Push the player along with their value score to the corresponding position
          valuePlayers[position].push({ player, valueScore });
        }
      });

      // Sort players based on value score and take the top 10 for each position
      const newTopPlayers: { [key in Position]: Player[] } = {
        goalkeepers: [],
        defenders: [],
        midfielders: [],
        forwards: [],
      };

      Object.keys(valuePlayers).forEach((position) => {
        const pos = position as Position; // Cast to Position type
        valuePlayers[pos].sort((a, b) => b.valueScore - a.valueScore);

        // Get the top 10 players
        newTopPlayers[pos] = valuePlayers[pos]
          .slice(0, 10)
          .map((item) => item.player); // Map to just return the player objects
      });

      setTopPlayers(newTopPlayers); // Update state
    };

    calculateTopPlayers();
  }, [players]);

  return topPlayers;
};

export default useTopPlayersByPosition;
