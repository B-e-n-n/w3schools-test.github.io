// src/utils/playerUtils.ts
import { Player } from '../interfaces/Player';

// Helper function to retrieve the player image URL, with caching
export const getPlayerImageUrl = (player: Player) => {
  const cacheKey = `playerImageUrl_${player.id}`;
  const cachedData = localStorage.getItem(cacheKey);
  const isCacheValid = (timestamp: number) =>
    Date.now() - timestamp < 6 * 30 * 24 * 60 * 60 * 1000; // 6 months

  const cachedItem = cachedData ? JSON.parse(cachedData) : null;
  if (cachedItem && isCacheValid(cachedItem.timestamp)) {
    return cachedItem.url;
  } else {
    const imageUrl = `https://resources.premierleague.com/premierleague/photos/players/110x140/p${player.photo.replace('.jpg', '')}.png`;
    localStorage.setItem(
      cacheKey,
      JSON.stringify({ url: imageUrl, timestamp: Date.now() }),
    );
    return imageUrl;
  }
};

// Sort players by their element type (1: GK, 2: Def, 3: Mid, 4: For)
export const sortPlayersByPosition = (players: Player[]) => {
  return players.sort((a, b) => a.element_type - b.element_type);
};

// Helper function to get the position name
export const getPositionName = (elementType: number) => {
  switch (elementType) {
    case 1:
      return 'Goalkeeper';
    case 2:
      return 'Defender';
    case 3:
      return 'Midfielder';
    case 4:
      return 'Forward';
    default:
      return 'Unknown';
  }
};

export const getRecommendations = (
  player: Player,
  players: Player[],
  currentTeam: Player[],
) => {
  const teamIds = new Set(currentTeam.map((p) => p.id));

  const recommendations = players.filter(
    (p) =>
      p.element_type === player.element_type && // Same position
      p.now_cost <= player.now_cost && // Within budget
      !teamIds.has(p.id), // Not already in team
  );

  return recommendations.slice(0, 3); // Limit to 3 players
};
