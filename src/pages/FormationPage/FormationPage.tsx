import React, { useState, useEffect } from 'react';
import { Player } from '../../interfaces/Player';
import './FormationPage.scss';
import FormationPitch from '../../components/Formation/FormationPitch';

interface FormationPageProps {
  players: Player[]; // Full list of up-to-date players from the API
  finalTeam: Player[]; // Cached team from local storage
  starting11: Player[]; // Cached starting 11
  substitutes: Player[]; // Cached substitutes
}

const FormationPage: React.FC<FormationPageProps> = ({
  players,
  finalTeam,
  starting11,
  substitutes,
}) => {
  const [currentTeam, setCurrentTeam] = useState<Player[]>(finalTeam);
  const [totalTeamCost, setTotalTeamCost] = useState<number>(0);
  const [remainingBudget, setRemainingBudget] = useState<number>(0);

  useEffect(() => {
    // Reconcile `finalTeam` data with up-to-date player information
    const updatedTeam = finalTeam.map((cachedPlayer) => {
      const updatedPlayer = players.find((p) => p.id === cachedPlayer.id);
      return updatedPlayer || cachedPlayer; // Fall back to cached data if no update found
    });

    const teamCost =
      updatedTeam.reduce((total, player) => total + player.now_cost, 0) / 10;

    setCurrentTeam(updatedTeam);
    setTotalTeamCost(teamCost);
    setRemainingBudget(0.9);
  }, [players, finalTeam]);

  const handleTransfer = (
    updatedFinalTeam: Player[],
    inwardPlayer: Player | null,
    outwardPlayer: Player | null,
  ) => {
    // Update team composition
    setCurrentTeam(updatedFinalTeam);

    // Calculate new team cost and budget adjustments
    let adjustedTeamCost = totalTeamCost;
    let adjustedBudget = remainingBudget;

    if (outwardPlayer) {
      adjustedTeamCost -= outwardPlayer.now_cost / 10;
      adjustedBudget += outwardPlayer.now_cost / 10;
    }

    if (inwardPlayer) {
      adjustedTeamCost += inwardPlayer.now_cost / 10;
      adjustedBudget -= inwardPlayer.now_cost / 10;
    }

    // Update the team cost and budget states
    setTotalTeamCost(adjustedTeamCost);
    setRemainingBudget(adjustedBudget);
  };

  return (
    <div className="formation-page">
      <h1>Team Formation</h1>
      <div className="budget-headings">
        <h3>Total Team Value: £{totalTeamCost.toFixed(1)}M</h3>
        <h3>-</h3>
        <h3>Remaining Budget: £{remainingBudget.toFixed(1)}M</h3>
      </div>
      <FormationPitch
        players={players} // Full list of up-to-date players
        finalTeam={currentTeam} // Updated team state
        starting11={starting11}
        substitutes={substitutes}
        onTransfer={handleTransfer} // Handle budget updates
      />
    </div>
  );
};

export default FormationPage;
