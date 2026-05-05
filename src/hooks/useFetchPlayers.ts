import { useEffect, useState } from 'react';
import { Player } from '../interfaces/Player';
import { Team } from '../interfaces/Team';

/**
 * Custom hook to fetch player and team data from the FPL API through a proxy server.
 * @returns An object containing the player data and team data.
 */
const useFetchPlayers = () => {
  const [data, setData] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BOOTSTRAP_URL}?timestamp=${Date.now()}`, // Ensure cache-busting query parameter
          {
            method: 'GET',
            headers: {
              'Cache-Control': 'no-store', // Force fresh data
              Pragma: 'no-cache',
              'Content-Type': 'application/json',
            },
          },
        );

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        setData(data.elements); // 'elements' contains the player data
        setTeams(data.teams); // Store teams data
      } catch (error) {
        console.error('Fetch error:', error);
        setError(`Fetch error: ${error}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, teams, loading, error };
};

export default useFetchPlayers;
