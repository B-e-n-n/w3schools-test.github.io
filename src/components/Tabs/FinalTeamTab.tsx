import React from 'react';
import { Img } from 'react-image';
import useFinalTeamWithWeeklyAdjustments from '../../hooks/useFinalTeamWithWeeklyAdjustments';

// Cache expiration for 6 months
const IMAGE_CACHE_EXPIRATION_MS = 6 * 30 * 24 * 60 * 60 * 1000;

const FinalTeamTab: React.FC = () => {
  const { starting11, substitutes, recommendedIn, recommendedOut } =
    useFinalTeamWithWeeklyAdjustments();

  // Helper function to check cache validity
  const isCacheValid = (timestamp: number) =>
    Date.now() - timestamp < IMAGE_CACHE_EXPIRATION_MS;

  // Generate and cache the image URL for a player
  const getCachedImageUrl = (playerId: number, photo: string) => {
    const cacheKey = `playerImageUrl_${playerId}`;
    const cachedData = localStorage.getItem(cacheKey);
    const cachedItem = cachedData ? JSON.parse(cachedData) : null;

    if (cachedItem && isCacheValid(cachedItem.timestamp)) {
      return cachedItem.url;
    } else {
      const imageUrl = `https://resources.premierleague.com/premierleague/photos/players/110x140/p${photo.replace('.jpg', '')}.png`;
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ url: imageUrl, timestamp: Date.now() }),
      );
      return imageUrl;
    }
  };

  // Helper to display the position based on element_type
  const getPositionLabel = (type: number) => {
    switch (type) {
      case 1:
        return 'GK';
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
    <div>
      <h2>Starting 11</h2>
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Position</th>
            <th>Name</th>
            <th>Score</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          {starting11.map((player) => (
            <tr key={player.id}>
              <td>
                <Img
                  src={getCachedImageUrl(player.id, player.photo)}
                  alt={`${player.first_name} ${player.second_name}`}
                  width="50"
                  height="70"
                  loading="lazy"
                  unloader={<span>N/A</span>}
                />
              </td>
              <td>{getPositionLabel(player.element_type)}</td>
              <td>{`${player.first_name} ${player.second_name}`}</td>
              <td>{player.score}</td>
              <td>{(player.now_cost / 10).toFixed(1)}M</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Substitutes</h2>
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>Position</th>
            <th>Name</th>
            <th>Score</th>
            <th>Cost</th>
          </tr>
        </thead>
        <tbody>
          {substitutes.map((player) => (
            <tr key={player.id}>
              <td>
                <Img
                  src={getCachedImageUrl(player.id, player.photo)}
                  alt={`${player.first_name} ${player.second_name}`}
                  width="50"
                  height="70"
                  loading="lazy"
                  unloader={<span>N/A</span>}
                />
              </td>
              <td>{getPositionLabel(player.element_type)}</td>
              <td>{`${player.first_name} ${player.second_name}`}</td>
              <td>{player.score}</td>
              <td>{(player.now_cost / 10).toFixed(1)}M</td>
            </tr>
          ))}
        </tbody>
      </table>

      {recommendedIn.length > 0 && recommendedOut.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Recommended Transfers</h3>
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Action</th>
                <th>Position</th>
                <th>Name</th>
                <th>Score</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {recommendedIn.map((inPlayer, index) => {
                const outPlayer = recommendedOut[index];
                return outPlayer ? (
                  <React.Fragment key={`transfer-${index}`}>
                    <tr>
                      <td>
                        <Img
                          src={getCachedImageUrl(outPlayer.id, outPlayer.photo)}
                          alt={`${outPlayer.first_name} ${outPlayer.second_name}`}
                          width="50"
                          height="70"
                          loading="lazy"
                          unloader={<span>N/A</span>}
                        />
                      </td>
                      <td>Out</td>
                      <td>{getPositionLabel(outPlayer.element_type)}</td>
                      <td>{`${outPlayer.first_name} ${outPlayer.second_name}`}</td>
                      <td>{outPlayer.score}</td>
                      <td>{(outPlayer.now_cost / 10).toFixed(1)}M</td>
                    </tr>
                    <tr>
                      <td>
                        <Img
                          src={getCachedImageUrl(inPlayer.id, inPlayer.photo)}
                          alt={`${inPlayer.first_name} ${inPlayer.second_name}`}
                          width="50"
                          height="70"
                          loading="lazy"
                          unloader={<span>N/A</span>}
                        />
                      </td>
                      <td>In</td>
                      <td>{getPositionLabel(inPlayer.element_type)}</td>
                      <td>{`${inPlayer.first_name} ${inPlayer.second_name}`}</td>
                      <td>{inPlayer.score}</td>
                      <td>{(inPlayer.now_cost / 10).toFixed(1)}M</td>
                    </tr>
                  </React.Fragment>
                ) : null;
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default FinalTeamTab;
