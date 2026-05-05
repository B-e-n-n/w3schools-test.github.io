import { useCallback, useState } from 'react';
import { Player } from '../interfaces/Player';

interface ScoredPlayer extends Player {
  score: number;
}

const usePlayerRecommendations = (
  sortedPlayers: ScoredPlayer[],
  finalTeam: ScoredPlayer[],
  maxRecommendations = 3,
) => {
  const [recommendedPlayers, setRecommendedPlayers] = useState<ScoredPlayer[]>(
    [],
  );

  const recommendReplacements = useCallback(
    (currentPlayer: ScoredPlayer) => {
      const teamIds = new Set(finalTeam.map((player) => player.id));

      const recommendations = sortedPlayers
        .filter(
          (player) =>
            player.element_type === currentPlayer.element_type &&
            player.now_cost <= currentPlayer.now_cost &&
            !teamIds.has(player.id),
        )
        .slice(0, maxRecommendations);

      setRecommendedPlayers(recommendations);
    },
    [sortedPlayers, finalTeam, maxRecommendations],
  );

  return { recommendedPlayers, recommendReplacements };
};

export default usePlayerRecommendations;
