import { useState, useEffect } from 'react';
import { Player } from '../interfaces/Player';
import useSortedPlayersByScore from './useSortedPlayersByScore';

interface ScoredPlayer extends Player {
  score: number;
}

const useBest11Plus4 = () => {
  const [best11, setBest11] = useState<ScoredPlayer[]>([]);
  const [subs, setSubs] = useState<ScoredPlayer[]>([]);
  const { sortedPlayers } = useSortedPlayersByScore();

  useEffect(() => {
    const maxBudget = 1002;
    const maxAdjustmentAttempts = 500;

    const selectBest11Plus4 = () => {
      const availablePlayers = (sortedPlayers as ScoredPlayer[]).filter(
        (player) => player.status === 'a',
      );

      const startingRequirements = { 1: 1, 2: 3, 3: 4, 4: 3 };
      const subsRequirements = { 1: 1, 2: 2, 3: 1, 4: 0 };

      let selected11: ScoredPlayer[] = [];
      let selectedSubs: ScoredPlayer[] = [];
      let totalCost = 0;
      const selectedIds = new Set<number>();
      const teamCounts: { [teamId: number]: number } = {};

      for (const player of availablePlayers) {
        if (selected11.length >= 11) break;
        const positionRequirement =
          startingRequirements[
            player.element_type as keyof typeof startingRequirements
          ] || 0;
        const teamCount = teamCounts[player.team] || 0;

        if (
          positionRequirement > 0 &&
          teamCount < 3 &&
          totalCost + player.now_cost <= maxBudget &&
          !selectedIds.has(player.id)
        ) {
          selected11.push(player);
          selectedIds.add(player.id);
          totalCost += player.now_cost;
          teamCounts[player.team] = teamCount + 1;
          startingRequirements[
            player.element_type as keyof typeof startingRequirements
          ] -= 1;
        }
      }

      const remainingPlayers = availablePlayers.filter(
        (player) => !selectedIds.has(player.id),
      );

      const selectSubstitutes = () => {
        selectedSubs = [];
        let remainingBudget = maxBudget - totalCost;
        const tempSubsRequirements = { ...subsRequirements };

        for (const player of remainingPlayers) {
          if (selectedSubs.length >= 4) break;

          const positionRequirement =
            tempSubsRequirements[
              player.element_type as keyof typeof subsRequirements
            ] || 0;
          const teamCount = teamCounts[player.team] || 0;

          if (
            positionRequirement > 0 &&
            teamCount < 3 &&
            remainingBudget >= player.now_cost &&
            !selectedIds.has(player.id)
          ) {
            selectedSubs.push(player);
            selectedIds.add(player.id);
            remainingBudget -= player.now_cost;
            teamCounts[player.team] = teamCount + 1;
            tempSubsRequirements[
              player.element_type as keyof typeof subsRequirements
            ] -= 1;
          }
        }
      };

      selectSubstitutes();

      const adjustBudget = () => {
        const positionCycle = [4, 3, 2];
        let positionIndex = 0;
        let adjustmentsMade = false;
        const replacedPlayers = new Set<number>();

        while (
          (totalCost > maxBudget || selectedSubs.length < 4) &&
          positionIndex < maxAdjustmentAttempts
        ) {
          const positionType =
            positionCycle[positionIndex % positionCycle.length];
          adjustmentsMade =
            replaceLowestValuePlayer(positionType, replacedPlayers) ||
            adjustmentsMade;

          positionIndex++;

          if (!adjustmentsMade) {
            break;
          }
        }

        return totalCost <= maxBudget && selectedSubs.length === 4;
      };

      const replaceLowestValuePlayer = (
        positionType: number,
        replacedPlayers: Set<number>,
      ) => {
        const playersInPosition = selected11
          .filter(
            (player) =>
              player.element_type === positionType &&
              !replacedPlayers.has(player.id),
          )
          .sort((a, b) => a.score - b.score || b.now_cost - a.now_cost);

        if (playersInPosition.length === 0) return false;

        const lowestValuePlayer = playersInPosition[0];

        totalCost -= lowestValuePlayer.now_cost;

        const nextBestAvailable = availablePlayers
          .filter(
            (player) =>
              player.element_type === positionType &&
              !selectedIds.has(player.id) &&
              player.now_cost <= maxBudget - totalCost,
          )
          .sort((a, b) => b.score - a.score)[0];

        if (!nextBestAvailable) {
          totalCost += lowestValuePlayer.now_cost;
          return false;
        }

        selected11 = selected11.filter((p) => p.id !== lowestValuePlayer.id);
        selected11.push(nextBestAvailable);
        totalCost += nextBestAvailable.now_cost;

        selectedIds.delete(lowestValuePlayer.id);
        selectedIds.add(nextBestAvailable.id);

        replacedPlayers.add(lowestValuePlayer.id);
        selectSubstitutes();
        return true;
      };

      let attempts = 0;
      while (
        (totalCost > maxBudget || selectedSubs.length < 4) &&
        attempts < maxAdjustmentAttempts
      ) {
        if (!adjustBudget()) break;
        attempts += 1;
      }

      const startingRequirementsMet =
        selected11.filter((p) => p.element_type === 1).length === 1 &&
        selected11.filter((p) => p.element_type === 2).length === 3 &&
        selected11.filter((p) => p.element_type === 3).length === 4 &&
        selected11.filter((p) => p.element_type === 4).length === 3;

      const actualSubsRequirements = {
        1: selectedSubs.filter((p) => p.element_type === 1).length,
        2: selectedSubs.filter((p) => p.element_type === 2).length,
        3: selectedSubs.filter((p) => p.element_type === 3).length,
        4: selectedSubs.filter((p) => p.element_type === 4).length,
      };

      const subsRequirementsMet =
        selectedSubs.length === 4 &&
        actualSubsRequirements[1] === subsRequirements[1] &&
        actualSubsRequirements[2] === subsRequirements[2] &&
        actualSubsRequirements[3] === subsRequirements[3] &&
        actualSubsRequirements[4] === subsRequirements[4];

      if (!startingRequirementsMet) {
        console.log('Position requirements for starting 11 not met.');
      }

      if (!subsRequirementsMet) {
        console.log(
          'Position requirements for substitutes not met.',
          '\nExpected:',
          subsRequirements,
          '\nActual:',
          actualSubsRequirements,
          '\nRemaining Budget:',
          maxBudget - totalCost,
        );
      }

      // Sort selected players by position: GK (1), Defenders (2), Midfielders (3), Forwards (4)
      const sorted11 = selected11.sort(
        (a, b) => a.element_type - b.element_type,
      );
      const sortedSubs = selectedSubs.sort(
        (a, b) => a.element_type - b.element_type,
      );

      setBest11(startingRequirementsMet ? sorted11 : []);
      setSubs(subsRequirementsMet ? sortedSubs : []);
    };

    if (sortedPlayers.length) {
      selectBest11Plus4();
    }
  }, [sortedPlayers]);

  return { best11, subs };
};

export default useBest11Plus4;
