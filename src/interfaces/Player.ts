// src/interfaces/Player.ts

export interface Player {
  assists: number; // Total assists made
  bonus: number; // Bonus points earned
  bps: number; // Bonus points score
  chance_of_playing_next_round: number; // Chance of playing next round
  chance_of_playing_this_round: number; // Chance of playing this round
  clean_sheets: number; // Total clean sheets
  clean_sheets_per_90: number; // Clean sheets per 90 minutes
  code: number; // Player code
  corners_and_indirect_freekicks_order: number; // Order of corners and indirect free kicks
  corners_and_indirect_freekicks_text: string; // Text for corners and indirect free kicks
  cost_change_event: number; // Cost change event
  cost_change_event_fall: number; // Cost change event fall
  cost_change_start: number; // Cost change start
  cost_change_start_fall: number; // Cost change start fall
  creativity: string; // Creativity score
  creativity_rank: number; // Rank based on creativity
  creativity_rank_type: number; // Type for creativity rank
  direct_freekicks_order: number; // Order of direct free kicks
  direct_freekicks_text: string; // Text for direct free kicks
  dreamteam_count: number; // Count of appearances in Dream Team
  element_type: number; // Type of player (e.g., forward, midfielder)
  ep_next: string; // Expected points next round
  ep_this: string; // Expected points this round
  event_points: number; // Points scored in the current event
  expected_assists: string; // Expected assists
  expected_assists_per_90: number; // Expected assists per 90 minutes
  expected_goal_involvements: string; // Expected goal involvements
  expected_goal_involvements_per_90: number; // Expected goal involvements per 90 minutes
  expected_goals: string; // Expected goals
  expected_goals_conceded: string; // Expected goals conceded
  expected_goals_conceded_per_90: number; // Expected goals conceded per 90 minutes
  expected_goals_per_90: number; // Expected goals per 90 minutes
  first_name: string; // Player's first name
  form: string; // Player's current form
  form_rank: number; // Rank based on form
  form_rank_type: number; // Type for form rank
  goals_conceded: number; // Goals conceded
  goals_conceded_per_90: number; // Goals conceded per 90 minutes
  goals_scored: number; // Total goals scored
  id: number; // Unique identifier for the player
  ict_index: string; // ICT index score
  ict_index_rank: number; // Rank based on ICT index
  ict_index_rank_type: number; // Type for ICT index rank
  influence: string; // Influence score
  influence_rank: number; // Rank based on influence
  influence_rank_type: number; // Type for influence rank
  minutes: number; // Minutes played
  news: string; // News about the player
  news_added: string; // Date the news was added
  now_cost: number; // Current cost in game
  now_cost_rank: number; // Rank based on current cost
  now_cost_rank_type: number; // Type for now cost rank
  own_goals: number; // Own goals scored
  penalties_missed: number; // Penalties missed
  penalties_order: number; // Order of penalties
  penalties_saved: number; // Penalties saved
  penalties_text: string; // Text for penalties
  photo: string; // Photo filename
  points_per_game: string; // Points per game
  points_per_game_rank: number; // Rank based on points per game
  points_per_game_rank_type: number; // Type for points per game rank
  red_cards: number; // Total red cards
  region: number; // Region ID
  saves: number; // Saves made
  saves_per_90: number; // Saves made per 90 minutes
  second_name: string; // Player's second name
  selected_by_percent: string; // Percentage of teams that selected this player
  selected_rank: number; // Rank based on selections
  selected_rank_type: number; // Type for selected rank
  squad_number: number; // Squad number
  special: boolean; // Indicates if the player is special
  status: string; // Player's status (e.g., 'a' for active)
  starts: number; // Total starts
  starts_per_90: number; // Starts per 90 minutes
  team: number; // Team ID
  team_code: number; // Team code
  threat: string; // Threat score
  threat_rank: number; // Rank based on threat
  threat_rank_type: number; // Type for threat rank
  total_points: number; // Total points scored
  transfers_in: number; // Total transfers in
  transfers_in_event: number; // Transfers in this event
  transfers_out: number; // Total transfers out
  transfers_out_event: number; // Transfers out this event
  value_form: string; // Form value
  value_season: string; // Season value
  web_name: string; // Display name of the player
  yellow_cards: number; // Total yellow cards
}
