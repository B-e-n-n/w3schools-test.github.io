import { useState } from 'react';
import { Player } from '../interfaces/Player';
import { getRecommendations } from '../utils/playerUtils';

const usePlayerTransfers = (players: Player[], currentTeam: Player[]) => {
  const [recommendedTransfers, setRecommendedTransfers] = useState<Player[]>(
    [],
  );

  const handleTransferInitiation = (player: Player) => {
    const recommendations = getRecommendations(player, players, currentTeam);
    setRecommendedTransfers(recommendations.slice(0, 3)); // Limit to 3 recommended players
    return recommendations.slice(0, 3); // Return recommendations directly as well
  };

  return { recommendedTransfers, handleTransferInitiation };
};

export default usePlayerTransfers;
