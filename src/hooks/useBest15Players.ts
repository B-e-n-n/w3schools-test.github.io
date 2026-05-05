import { useState, useEffect } from 'react';
import { Player } from '../interfaces/Player';
import useSortedPlayersByScore from './useSortedPlayersByScore';

interface ScoredPlayer extends Player {
  score: number;
}

const useBest15Players = () => {
  const [best15Players, setBest15Players] = useState<ScoredPlayer[]>([]);
  const { sortedPlayers } = useSortedPlayersByScore(); // Use the algorithmic hook for scoring

  useEffect(() => {
    const maxBudget = 1002; // Budget constraint

    const selectBest15Players = () => {
      // Step 1: Filter out players who are not 'available'
      const availablePlayers = (sortedPlayers as ScoredPlayer[]).filter(
        (player) => player.status === 'a', // Include only available players
      );

      const positions = {
        1: availablePlayers.filter((p) => p.element_type === 1), // Goalkeepers
        2: availablePlayers.filter((p) => p.element_type === 2), // Defenders
        3: availablePlayers.filter((p) => p.element_type === 3), // Midfielders
        4: availablePlayers.filter((p) => p.element_type === 4), // Forwards
      } as const;

      // Define position requirements
      const positionRequirements = { 1: 2, 2: 5, 3: 5, 4: 3 };
      const selectedPlayers: ScoredPlayer[] = [];
      let totalCost = 0;
      const selectedIds = new Set<number>();
      const teamCounts: { [teamId: number]: number } = {};

      // Step 2: Fill positions according to requirements
      for (const [position] of Object.entries(positionRequirements)) {
        const positionKey = Number(position) as keyof typeof positions;
        const positionList = positions[positionKey];

        for (const player of positionList) {
          if (selectedPlayers.length >= 15) break;
          if (
            selectedIds.has(player.id) ||
            teamCounts[player.team] >= 3 ||
            totalCost + player.now_cost > maxBudget
          )
            continue;

          selectedPlayers.push(player);
          selectedIds.add(player.id);
          totalCost += player.now_cost;
          teamCounts[player.team] = (teamCounts[player.team] || 0) + 1;
          positionRequirements[positionKey] -= 1;

          if (positionRequirements[positionKey] <= 0) break;
        }
      }

      // Step 3: Fill any remaining slots based on highest scores
      const remainingPlayers = availablePlayers.filter(
        (player) => !selectedIds.has(player.id),
      );

      for (const player of remainingPlayers) {
        if (selectedPlayers.length >= 15) break;
        if (
          totalCost + player.now_cost > maxBudget ||
          teamCounts[player.team] >= 3
        )
          continue;

        selectedPlayers.push(player);
        selectedIds.add(player.id);
        totalCost += player.now_cost;
        teamCounts[player.team] = (teamCounts[player.team] || 0) + 1;
      }

      // Step 4: Final validation to ensure constraints are met
      if (
        selectedPlayers.length === 15 &&
        totalCost <= maxBudget &&
        selectedPlayers.filter((p) => p.element_type === 1).length === 2 &&
        selectedPlayers.filter((p) => p.element_type === 2).length === 5 &&
        selectedPlayers.filter((p) => p.element_type === 3).length === 5 &&
        selectedPlayers.filter((p) => p.element_type === 4).length === 3
      ) {
        setBest15Players(selectedPlayers);
      } else {
        setBest15Players([]); // In case constraints are not met
      }
    };

    if (sortedPlayers.length) {
      selectBest15Players();
    }
  }, [sortedPlayers]);

  return best15Players;
};

export default useBest15Players;
