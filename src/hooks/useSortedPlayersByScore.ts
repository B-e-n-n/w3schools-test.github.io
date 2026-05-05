// src/hooks/useSortedPlayersByScore.ts
import { useEffect, useState, useCallback, useRef } from 'react';
import { Player } from '../interfaces/Player';
import useFetchPlayers from './useFetchPlayers';
import useFetchFixtures from './useFetchFixtures';
import { PlayerHistory } from '../interfaces/PlayerHistory';

interface UseSortedPlayersByScoreReturn {
  sortedPlayers: Player[];
  recommendedTransfers: Record<number, Player[]>;
  loading: boolean;
  error: string | null;
}

// Position weight interfaces
interface GoalkeeperWeights {
  total_points: number;
  clean_sheets: number;
  saves: number;
  goals_conceded: number;
}

interface DefenderWeights {
  total_points: number;
  clean_sheets: number;
  assists: number;
  goals_conceded: number;
}

interface MidfielderWeights {
  total_points: number;
  goals_scored: number;
  assists: number;
  creativity: number;
  influence: number;
}

interface ForwardWeights {
  total_points: number;
  goals_scored: number;
  assists: number;
  threat: number;
}

const CACHE_EXPIRATION_MS = 12 * 60 * 60 * 1000; // 12 hours

// Utility function to check cache validity
const isCacheValid = (timestamp: number) => {
  return Date.now() - timestamp < CACHE_EXPIRATION_MS;
};

// Define position-specific weights with explicit types
const positionWeights: {
  1: GoalkeeperWeights;
  2: DefenderWeights;
  3: MidfielderWeights;
  4: ForwardWeights;
} = {
  1: { total_points: 1.2, clean_sheets: 1.5, saves: 0.8, goals_conceded: -0.5 },
  2: {
    total_points: 1.2,
    clean_sheets: 1.2,
    assists: 0.8,
    goals_conceded: -0.5,
  },
  3: {
    total_points: 1.1,
    goals_scored: 1.3,
    assists: 1.1,
    creativity: 0.8,
    influence: 0.7,
  },
  4: { total_points: 1.2, goals_scored: 1.5, assists: 1.0, threat: 1.2 },
};

const useSortedPlayersByScore = (
  starting11: Player[] = [],
  substitutes: Player[] = [],
): UseSortedPlayersByScoreReturn => {
  const {
    data: players,
    loading: playersLoading,
    error: playersError,
  } = useFetchPlayers();
  const {
    teamDifficulty,
    loading: fixturesLoading,
    error: fixturesError,
  } = useFetchFixtures();

  const [playerHistories, setPlayerHistories] = useState<
    Record<number, PlayerHistory[]>
  >({});
  const [sortedPlayers, setSortedPlayers] = useState<Player[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [recommendedTransfers, setRecommendedTransfers] = useState<
    Record<number, Player[]>
  >({});

  // Ref to prevent redundant state updates
  const playerHistoriesLoaded = useRef(false);

  const fetchPlayerHistories = useCallback(async () => {
    if (playersLoading || playerHistoriesLoaded.current) return;

    try {
      const histories: Record<number, PlayerHistory[]> = {};
      await Promise.all(
        players.map(async (player) => {
          const cacheKey = `playerHistory_${player.id}`;
          const cachedData = localStorage.getItem(cacheKey);
          const cachedItem = cachedData ? JSON.parse(cachedData) : null;

          if (cachedItem && isCacheValid(cachedItem.timestamp)) {
            histories[player.id] = cachedItem.history;
          } else {
            const response = await fetch(
              `${import.meta.env.VITE_API_PLAYER_HISTORY_URL}${player.id}/`,
            );
            const data = await response.json();
            const recentHistory = data.history.slice(-5);

            localStorage.setItem(
              cacheKey,
              JSON.stringify({
                history: recentHistory,
                timestamp: Date.now(),
              }),
            );
            histories[player.id] = recentHistory;
          }
        }),
      );

      setPlayerHistories(histories);
      playerHistoriesLoaded.current = true;
    } catch (err) {
      setError(`Failed to fetch player histories: ${err}`);
    }
  }, [players, playersLoading]);

  useEffect(() => {
    fetchPlayerHistories();
  }, [fetchPlayerHistories]);

  useEffect(() => {
    if (playersLoading || fixturesLoading || !playerHistoriesLoaded.current)
      return;

    const calculatePlayerScore = (player: Player): number => {
      const history = playerHistories[player.id] || [];
      const weights =
        positionWeights[player.element_type as keyof typeof positionWeights];

      let recentScore = 0;
      history.forEach((game) => {
        // if (weights && weights.total_points) {
        recentScore +=
          (game.total_points * weights.total_points || 0) +
          (('goals_scored' in weights &&
            game.goals_scored * weights.goals_scored) ||
            0) +
          (('assists' in weights && game.assists * weights.assists) || 0) +
          (('clean_sheets' in weights &&
            game.clean_sheets * weights.clean_sheets) ||
            0) +
          (('saves' in weights && game.saves * weights.saves) || 0) +
          (('goals_conceded' in weights &&
            game.goals_conceded * weights.goals_conceded) ||
            0);
        // }
      });

      const baseScore =
        parseFloat(player.points_per_game) * parseFloat(player.form);
      const availabilityFactor =
        (player.chance_of_playing_next_round / 100) *
        (player.chance_of_playing_this_round / 100);
      const fixtureDifficultyFactor = teamDifficulty[player.team]
        ? 1 - teamDifficulty[player.team] / 5
        : 1;
      const valueForMoneyFactor = 10 / player.now_cost;

      return (
        (baseScore * 0.3 + (recentScore / (history.length || 1)) * 0.5) *
        availabilityFactor *
        fixtureDifficultyFactor *
        valueForMoneyFactor
      );
    };

    const playerScores = players.map((player) => ({
      ...player,
      score: calculatePlayerScore(player),
    }));

    setSortedPlayers(playerScores.sort((a, b) => b.score - a.score));
  }, [
    players,
    playerHistories,
    playersLoading,
    fixturesLoading,
    teamDifficulty,
  ]);

  useEffect(() => {
    if (playersLoading || fixturesLoading || sortedPlayers.length === 0) return;

    const currentPlayerIds = new Set(
      [...starting11, ...substitutes].map((p) => p.id),
    );
    const recommendations: Record<number, Player[]> = {};

    sortedPlayers.forEach((player) => {
      const samePositionPlayers = sortedPlayers.filter(
        (p) =>
          p.element_type === player.element_type &&
          !currentPlayerIds.has(p.id) &&
          p.id !== player.id,
      );

      recommendations[player.id] = samePositionPlayers.slice(0, 3);
    });

    // Only update recommendedTransfers if it actually changed
    setRecommendedTransfers((prev) => {
      if (JSON.stringify(prev) !== JSON.stringify(recommendations)) {
        return recommendations;
      }
      return prev;
    });
  }, [sortedPlayers, starting11, substitutes, playersLoading, fixturesLoading]);

  return {
    sortedPlayers,
    recommendedTransfers,
    loading: playersLoading || fixturesLoading,
    error: playersError || fixturesError || error,
  };
};

export default useSortedPlayersByScore;
