import { Fixture } from './Fixture';

export interface Team {
  id: number;
  name: string;
  fixtures: Fixture[];
  // Add additional fields for team data
}
