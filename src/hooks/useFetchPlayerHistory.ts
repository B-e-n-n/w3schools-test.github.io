// src/hooks/useFetchPlayerHistory.ts
import { useEffect, useState } from 'react';

interface PlayerHistory {
  history: Array<{
    total_points: number;
    goals_scored: number;
    assists: number;
    clean_sheets: number;
    saves: number;
    goals_conceded: number;
  }>;
}

/**
 * Custom hook to fetch recent game history for a specific player.
 * @param playerId - The ID of the player to fetch history for.
 * @returns An object containing the player's recent history data.
 */
const useFetchPlayerHistory = (playerId: number) => {
  const [history, setHistory] = useState<PlayerHistory['history']>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlayerHistory = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_PLAYER_HISTORY_URL}${playerId}/`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        setHistory(data.history.slice(-5)); // Only keep last 5 games
      } catch (error) {
        setError(`Fetch error: ${error}`);
      } finally {
        setLoading(false);
      }
    };

    fetchPlayerHistory();
  }, [playerId]);

  return { history, loading, error };
};

export default useFetchPlayerHistory;
