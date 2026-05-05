import React from 'react';
import Table from '../components/Table/Table';
import { Player } from '../interfaces/Player';
import { Team } from '../interfaces/Team';
import Tabs from '../components/Tabs/TagGroup';
import useTopPlayersByPosition from '../hooks/useTopPlayersByPosition';
import ScoreTable from '../components/ScoreTable/ScoreTable';
import useTopPlayers from '../hooks/useTopPlayers';
import useBest15Players from '../hooks/useBest15Players';
import useBest11Plus4 from '../hooks/useBest11Plus4';
import useSortedPlayersByScore from '../hooks/useSortedPlayersByScore';
import TableRow from '../components/Table/TableRow';
import FinalTeamTab from '../components/Tabs/FinalTeamTab';
import FormationPage from './FormationPage/FormationPage';
import { sortPlayersByPosition } from '../utils/playerUtils';

interface HomeProps {
  players: Player[];
  teams: Team[];
}

// Retrieve cached data from local storage and organize it into starting11 and substitutes
const retrieveTeamData = (latestPlayers: Player[]) => {
  const cachedStarting11 = JSON.parse(
    localStorage.getItem('starting11') || '[]',
  );
  const cachedSubstitutes = JSON.parse(
    localStorage.getItem('substitutes') || '[]',
  );

  // Merge cached data with the latest player data
  const updatePlayerData = (cachedTeam: Player[]) =>
    cachedTeam.map((cachedPlayer) => {
      const latestPlayer = latestPlayers.find(
        (player) => player.id === cachedPlayer.id,
      );
      return latestPlayer ? { ...cachedPlayer, ...latestPlayer } : cachedPlayer;
    });

  const starting11 = sortPlayersByPosition(updatePlayerData(cachedStarting11));
  const substitutes = sortPlayersByPosition(
    updatePlayerData(cachedSubstitutes),
  );

  return {
    finalTeam: [...starting11, ...substitutes],
    starting11,
    substitutes,
  };
};

const Home: React.FC<HomeProps> = ({ players, teams }) => {
  const { topPlayers } = useTopPlayers(players);
  const topPlayersByPosition = useTopPlayersByPosition(players);
  const best15Players = useBest15Players();
  const { best11, subs } = useBest11Plus4();

  // Retrieve team data with the latest players
  const { finalTeam, starting11, substitutes } = retrieveTeamData(players);

  // Use sorted players by score and pass `starting11` and `substitutes` to avoid duplicate calculations
  const { sortedPlayers } = useSortedPlayersByScore(starting11, substitutes);

  const tabsData = [
    {
      label: 'Formation',
      content: (
        <FormationPage
          players={players}
          finalTeam={finalTeam}
          starting11={starting11}
          substitutes={substitutes}
        />
      ),
    },
    {
      label: 'All Players',
      content: <Table data={players} teams={teams} />,
    },
    {
      label: 'Recommendations',
      content: <ScoreTable topPlayers={topPlayers} teams={teams} />,
    },
    {
      label: 'Goalkeepers',
      content: <Table data={topPlayersByPosition.goalkeepers} teams={teams} />,
    },
    {
      label: 'Defenders',
      content: <Table data={topPlayersByPosition.defenders} teams={teams} />,
    },
    {
      label: 'Midfielders',
      content: <Table data={topPlayersByPosition.midfielders} teams={teams} />,
    },
    {
      label: 'Forwards',
      content: <Table data={topPlayersByPosition.forwards} teams={teams} />,
    },
    {
      label: 'Best 15 Players',
      content: <Table data={best15Players} teams={teams} />,
    },
    {
      label: 'Value Players',
      content: <ScoreTable topPlayers={sortedPlayers} teams={teams} />,
    },
    {
      label: 'Best 11 + Subs',
      content: (
        <table>
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Position</th>
              <th>Total Points</th>
              <th>Cost Now</th>
              <th>Team</th>
            </tr>
          </thead>
          <tbody>
            {best11.map((player) => (
              <TableRow key={player.id} item={player} teams={teams} />
            ))}
            <tr>
              <td colSpan={6}>
                <strong>Substitutes</strong>
              </td>
            </tr>
            {subs.map((player) => (
              <TableRow key={player.id} item={player} teams={teams} />
            ))}
          </tbody>
        </table>
      ),
    },
    {
      label: 'Final Team',
      content: <FinalTeamTab />,
    },
  ];

  return (
    <div>
      <Tabs tabs={tabsData} />
    </div>
  );
};

export default Home;
