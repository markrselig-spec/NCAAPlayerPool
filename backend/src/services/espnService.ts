import axios from 'axios';

const ESPN_API_BASE = 'https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball';

interface Player {
  id: string;
  displayName: string;
  team: string;
  stats: {
    points: number;
    assists: number;
    rebounds: number;
  };
}

interface Tournament {
  year: number;
  startDate: string;
  endDate: string;
}

export const getTournamentInfo = async (): Promise<Tournament> => {
  try {
    const response = await axios.get(`${ESPN_API_BASE}/tournaments`);
    const tournament = response.data.tournaments.find(
      (t: any) => t.season === 2026 && t.name === 'NCAA Division I Mens Basketball Tournament'
    );
    
    return {
      year: tournament.season,
      startDate: tournament.dates[0],
      endDate: tournament.dates[1],
    };
  } catch (error) {
    console.error('Error fetching tournament info:', error);
    throw error;
  }
};

export const getTeamsBySeed = async (year: number = 2026) => {
  try {
    const response = await axios.get(`${ESPN_API_BASE}/tournaments/${year}`);
    const bracket = response.data.groups[0];
    
    const teamsBySeed: { [key: number]: any[] } = {};
    
    bracket.teams.forEach((team: any) => {
      const seed = team.seed?.number || null;
      if (seed) {
        if (!teamsBySeed[seed]) {
          teamsBySeed[seed] = [];
        }
        teamsBySeed[seed].push({
          id: team.id,
          name: team.displayName,
          seed: seed,
        });
      }
    });
    
    return teamsBySeed;
  } catch (error) {
    console.error('Error fetching teams by seed:', error);
    throw error;
  }
};

export const getTeamRoster = async (teamId: string): Promise<Player[]> => {
  try {
    const response = await axios.get(`${ESPN_API_BASE}/teams/${teamId}`);
    const athletes = response.data.team.athletes || [];
    
    return athletes.map((athlete: any) => ({
      id: athlete.id,
      displayName: athlete.displayName,
      team: response.data.team.displayName,
      stats: {
        points: athlete.stats?.points || 0,
        assists: athlete.stats?.assists || 0,
        rebounds: athlete.stats?.rebounds || 0,
      },
    }));
  } catch (error) {
    console.error('Error fetching team roster:', error);
    throw error;
  }
};

export const getPlayerTournamentStats = async (playerId: string, year: number = 2026) => {
  try {
    const response = await axios.get(`${ESPN_API_BASE}/athletes/${playerId}`);
    
    return {
      playerId,
      tournamentStats: response.data,
    };
  } catch (error) {
    console.error('Error fetching player tournament stats:', error);
    throw error;
  }
};