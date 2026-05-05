import { useState, useEffect, useCallback, useRef } from 'react';
import { Player } from '../interfaces/Player';
import useSortedPlayersByScore from './useSortedPlayersByScore';

interface ScoredPlayer extends Player {
  score: number;
}

const maxBudget = 1002;

const useFinalTeamWithWeeklyAdjustments = () => {
  const { sortedPlayers } = useSortedPlayersByScore();
  const [starting11, setStarting11] = useState<ScoredPlayer[]>([]);
  const [substitutes, setSubstitutes] = useState<ScoredPlayer[]>([]);
  const [recommendedOut, setRecommendedOut] = useState<ScoredPlayer[]>([]);
  const [recommendedIn, setRecommendedIn] = useState<ScoredPlayer[]>([]);
  const initialized = useRef(false);
  const adjustmentMade = useRef(false);

  const toScoredPlayer = (player: Player): ScoredPlayer => ({
    ...player,
    score:
      player.total_points +
      player.goals_scored * 4 +
      player.assists * 3 +
      player.clean_sheets * 4 +
      player.bonus,
  });

  const sortByPosition = (team: ScoredPlayer[]) => {
    return team
      .sort((a, b) => b.score - a.score)
      .sort((a, b) => a.element_type - b.element_type);
  };

  const calculateTeamCost = (team: ScoredPlayer[]) =>
    team.reduce((acc, player) => acc + player.now_cost, 0);

  const saveTeamToCache = (
    starting11: ScoredPlayer[],
    substitutes: ScoredPlayer[],
  ) => {
    try {
      localStorage.setItem('starting11', JSON.stringify(starting11));
      localStorage.setItem('substitutes', JSON.stringify(substitutes));
      console.log('Starting 11 and substitutes saved to cache.');
    } catch (error) {
      console.error('Failed to save team to cache:', error);
    }
  };

  const loadTeamFromCache = () => {
    try {
      const cachedStarting11 = JSON.parse(
        localStorage.getItem('starting11') || '[]',
      );
      const cachedSubstitutes = JSON.parse(
        localStorage.getItem('substitutes') || '[]',
      );
      if (cachedStarting11.length && cachedSubstitutes.length) {
        console.log('Loaded starting11 and substitutes from local storage.');
        return { starting11: cachedStarting11, substitutes: cachedSubstitutes };
      }
      console.log('No team found in local storage.');
      return null;
    } catch (error) {
      console.error('Error loading team from cache:', error);
      return null;
    }
  };

  const selectInitialTeam = useCallback(
    (
      players: ScoredPlayer[],
    ): { starting11: ScoredPlayer[]; substitutes: ScoredPlayer[] } => {
      const requiredCounts: { 1: number; 2: number; 3: number; 4: number } = {
        1: 1, // 1 starting goalkeeper
        2: 3, // Minimum of 3 defenders
        3: 4, // Maximum of 5 midfielders
        4: 3, // Maximum of 3 forwards
      };

      const selectedStarting11: ScoredPlayer[] = [];
      const selectedSubstitutes: ScoredPlayer[] = [];

      for (const player of players) {
        const position = player.element_type as 1 | 2 | 3 | 4;
        const positionCount = selectedStarting11.filter(
          (p) => p.element_type === position,
        ).length;

        if (positionCount < requiredCounts[position]) {
          selectedStarting11.push(player);
        } else if (
          selectedStarting11.length + selectedSubstitutes.length <
          15
        ) {
          selectedSubstitutes.push(player);
        }

        if (selectedStarting11.length >= 11 && selectedSubstitutes.length >= 4)
          break;
      }

      return {
        starting11: sortByPosition(selectedStarting11),
        substitutes: sortByPosition(selectedSubstitutes),
      };
    },
    [],
  );

  const adjustBudgetToMaximizePoints = useCallback(
    (team: ScoredPlayer[]): ScoredPlayer[] => {
      let teamCost = calculateTeamCost(team);
      const availablePlayers = sortedPlayers
        .map(toScoredPlayer)
        .sort((a, b) => b.score - a.score);

      const replaceLowValuePlayer = () => {
        const leastValuablePlayers = team
          .sort((a, b) => a.score - b.score || b.now_cost - a.now_cost)
          .filter((p) => teamCost + p.now_cost <= maxBudget);

        for (const leastPlayer of leastValuablePlayers) {
          const betterReplacement = availablePlayers.find(
            (player) =>
              player.element_type === leastPlayer.element_type &&
              !team.some((member) => member.id === player.id) &&
              player.now_cost <= maxBudget - (teamCost - leastPlayer.now_cost),
          );

          if (betterReplacement) {
            team = team
              .filter((p) => p.id !== leastPlayer.id)
              .concat(betterReplacement);
            teamCost = calculateTeamCost(team);
            return true;
          }
        }
        return false;
      };

      while (teamCost < maxBudget && replaceLowValuePlayer()) {
        teamCost = calculateTeamCost(team);
      }

      return sortByPosition(team);
    },
    [sortedPlayers],
  );

  useEffect(() => {
    if (!initialized.current && sortedPlayers.length > 0) {
      const cachedTeam = loadTeamFromCache();
      if (cachedTeam) {
        setStarting11(cachedTeam.starting11);
        setSubstitutes(cachedTeam.substitutes);
      } else {
        const {
          starting11: initialStarting11,
          substitutes: initialSubstitutes,
        } = selectInitialTeam(sortedPlayers.map(toScoredPlayer));
        const adjustedStarting11 =
          adjustBudgetToMaximizePoints(initialStarting11);
        setStarting11(adjustedStarting11);
        setSubstitutes(initialSubstitutes);
        saveTeamToCache(adjustedStarting11, initialSubstitutes);
      }
      initialized.current = true;
    }
  }, [sortedPlayers, adjustBudgetToMaximizePoints, selectInitialTeam]);

  const findWeeklyRecommendations = useCallback(() => {
    if (adjustmentMade.current || starting11.length === 0) return;

    const teamIds = new Set(starting11.map((player) => player.id));
    const potentialReplacements = sortedPlayers
      .filter((player) => !teamIds.has(player.id))
      .map(toScoredPlayer)
      .sort((a, b) => b.score - a.score);

    const outPlayers: ScoredPlayer[] = [];
    const inPlayers: ScoredPlayer[] = [];
    const usedOutPlayerIds = new Set<number>();
    const usedInPlayerIds = new Set<number>();

    for (const replacement of potentialReplacements) {
      if (usedInPlayerIds.has(replacement.id)) continue;

      const affordablePlayers = starting11.filter(
        (player) =>
          player.element_type === replacement.element_type &&
          player.now_cost >= replacement.now_cost &&
          !usedOutPlayerIds.has(player.id),
      );

      if (affordablePlayers.length > 0) {
        const playerOut = affordablePlayers[affordablePlayers.length - 1];

        outPlayers.push(playerOut);
        inPlayers.push(replacement);

        usedOutPlayerIds.add(playerOut.id);
        usedInPlayerIds.add(replacement.id);

        if (inPlayers.length >= 3) break; // Limit to 3 recommendations
      }
    }

    setRecommendedOut(outPlayers);
    setRecommendedIn(inPlayers);
    adjustmentMade.current = true;
  }, [starting11, sortedPlayers]);

  useEffect(() => {
    findWeeklyRecommendations();
  }, [findWeeklyRecommendations]);

  return { starting11, substitutes, recommendedIn, recommendedOut };
};

export default useFinalTeamWithWeeklyAdjustments;
