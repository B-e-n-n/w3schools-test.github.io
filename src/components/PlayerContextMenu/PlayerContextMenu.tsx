import React, { useState, useEffect } from 'react';
import { Player } from '../../interfaces/Player';
import './PlayerContextMenu.scss';

interface PlayerContextMenuProps {
  onSubstitute: () => void;
  onTransfer: (player: Player) => void;
  position: { top: number; left: number };
  recommendedIn: Player[];
  allPlayers: Player[];
}

const PlayerContextMenu: React.FC<PlayerContextMenuProps> = ({
  onSubstitute,
  onTransfer,
  position,
  recommendedIn,
  allPlayers,
}) => {
  const [showTransferOptions, setShowTransferOptions] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Player[]>([]);

  // Filter search results based on the search query
  useEffect(() => {
    // if (searchQuery && searchQuery.length > 0) {
    if (searchQuery.length > 0) {
      const filteredResults = allPlayers.filter((player) =>
        `${player.first_name} ${player.second_name}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()),
      );
      setSearchResults(filteredResults.slice(0, 3));
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, allPlayers]);

  const handleTransferClick = () => {
    setShowTransferOptions(true);
    setShowSearch(false);
  };

  return (
    <div
      className="context-menu"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
    >
      <button onClick={onSubstitute}>Substitute</button>
      <button onClick={handleTransferClick}>Transfer</button>

      {showTransferOptions && (
        <>
          <div className="transfer-recommendations">
            {recommendedIn.length > 0 ? (
              recommendedIn.map((player) => (
                <div
                  key={player.id}
                  className="recommended-player"
                  onClick={() => onTransfer(player)}
                >
                  {player.first_name} {player.second_name} - £
                  {player.now_cost / 10}m
                </div>
              ))
            ) : (
              <div className="no-recommendations">
                No recommendations available
              </div>
            )}
          </div>

          {/* Display Search button initially, then show search box on click */}
          {showSearch ? (
            <div className="search-box">
              <input
                type="text"
                placeholder="Search players..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="search-results">
                {searchResults.map((player) => (
                  <div
                    key={player.id}
                    className="search-result"
                    onClick={() => onTransfer(player)}
                  >
                    {player.first_name} {player.second_name}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <button onClick={() => setShowSearch(true)}>Search</button>
          )}
        </>
      )}
    </div>
  );
};

export default PlayerContextMenu;
