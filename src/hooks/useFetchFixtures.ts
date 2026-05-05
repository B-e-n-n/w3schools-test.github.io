// src/hooks/useFetchFixtures.ts
import { useEffect, useState } from 'react';

interface Fixture {
  team_h: number;
  team_a: number;
  difficulty: number;
  is_home: boolean;
}

interface UseFetchFixturesReturn {
  teamDifficulty: Record<number, number>;
  loading: boolean;
  error: string | null;
}

const useFetchFixtures = (): UseFetchFixturesReturn => {
  const [teamDifficulty, setTeamDifficulty] = useState<Record<number, number>>(
    {},
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFixtures = async () => {
      try {
        const response = await fetch(import.meta.env.VITE_API_FIXTURES_URL);
        const data: Fixture[] = await response.json();

        // Calculate average difficulty for each team’s upcoming games
        const difficultyMap: Record<number, { total: number; count: number }> =
          {};

        data.forEach((fixture) => {
          const homeTeam = fixture.team_h;
          const awayTeam = fixture.team_a;

          if (!difficultyMap[homeTeam])
            difficultyMap[homeTeam] = { total: 0, count: 0 };
          if (!difficultyMap[awayTeam])
            difficultyMap[awayTeam] = { total: 0, count: 0 };

          difficultyMap[homeTeam].total += fixture.difficulty;
          difficultyMap[homeTeam].count += 1;

          difficultyMap[awayTeam].total += fixture.difficulty;
          difficultyMap[awayTeam].count += 1;
        });

        const teamDifficulty = Object.keys(difficultyMap).reduce(
          (acc, teamId) => {
            acc[parseInt(teamId)] =
              difficultyMap[parseInt(teamId)].total /
              difficultyMap[parseInt(teamId)].count;
            return acc;
          },
          {} as Record<number, number>,
        );

        setTeamDifficulty(teamDifficulty);
      } catch (err) {
        setError(`Failed to fetch fixtures: ${err}`);
      } finally {
        setLoading(false);
      }
    };

    fetchFixtures();
  }, []);

  return { teamDifficulty, loading, error };
};

export default useFetchFixtures;
