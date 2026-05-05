// src/components/Table/TableRow.tsx

import React from 'react';
import { Player } from '../../interfaces/Player';
import { Team } from '../../interfaces/Team';
import { Img } from 'react-image';

interface TableRowProps {
  item: Player; // Player data
  teams: Team[]; // Array of team data
}

const IMAGE_CACHE_EXPIRATION_MS = 6 * 30 * 24 * 60 * 60 * 1000; // 6 months in milliseconds

const TableRow: React.FC<TableRowProps> = ({ item, teams }) => {
  const teamName =
    teams.find((team) => team.id === item.team)?.name || 'Unknown';

  // Helper function to check cache validity
  const isCacheValid = (timestamp: number) =>
    Date.now() - timestamp < IMAGE_CACHE_EXPIRATION_MS;

  // Generate and cache the image URL
  const getCachedImageUrl = () => {
    const cacheKey = `playerImageUrl_${item.id}`;
    const cachedData = localStorage.getItem(cacheKey);
    const cachedItem = cachedData ? JSON.parse(cachedData) : null;

    if (cachedItem && isCacheValid(cachedItem.timestamp)) {
      // Return cached URL if valid
      return cachedItem.url;
    } else {
      // Generate new URL, cache it, and return it
      const imageUrl = `https://resources.premierleague.com/premierleague/photos/players/110x140/p${item.photo.replace('.jpg', '')}.png`;
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ url: imageUrl, timestamp: Date.now() }),
      );
      return imageUrl;
    }
  };

  const imageUrl = getCachedImageUrl();

  const getPosition = (type: number) => {
    switch (type) {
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

  return (
    <tr>
      <td>
        <Img
          src={imageUrl}
          alt={`${item.first_name} ${item.second_name}`}
          width="50"
          height="70"
          loading="lazy"
          loader={<span>Loading...</span>}
          unloader={<span>N/A</span>}
        />
      </td>
      <td>
        {item.first_name} {item.second_name}
      </td>
      <td>{getPosition(item.element_type)}</td>
      <td>{item.total_points}</td>
      <td>{item.now_cost}</td>
      <td>{teamName}</td>
    </tr>
  );
};

export default TableRow;
