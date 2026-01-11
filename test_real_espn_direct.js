#!/usr/bin/env node

// Direct test of the real ESPN server functionality

const https = require('https');

async function makeRequest(url) {
  return new Promise((resolve, reject) => {
    console.log(`Making request to: ${url}`);
    
    const request = https.get(url, (res) => {
      console.log(`Response status: ${res.statusCode}`);
      
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          console.log('Successfully parsed JSON');
          resolve(jsonData);
        } catch (error) {
          console.error(`Failed to parse JSON: ${error.message}`);
          reject(new Error(`Failed to parse JSON: ${error.message}`));
        }
      });
    });
    
    request.on('error', (error) => {
      console.error(`Request failed: ${error.message}`);
      reject(new Error(`Request failed: ${error.message}`));
    });
    
    request.setTimeout(10000, () => {
      console.error('Request timeout');
      request.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function testScoreboard() {
  try {
    console.log('Testing ESPN scoreboard...');
    
    const url = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard';
    const data = await makeRequest(url);
    
    console.log(`Received ${data.events?.length || 0} events`);
    
    const games = data.events?.map(event => {
      const competition = event.competitions?.[0];
      const homeTeam = competition?.competitors?.find(c => c.homeAway === 'home')?.team;
      const awayTeam = competition?.competitors?.find(c => c.homeAway === 'away')?.team;
      const homeScore = competition?.competitors?.find(c => c.homeAway === 'home')?.score || '0';
      const awayScore = competition?.competitors?.find(c => c.homeAway === 'away')?.score || '0';
      
      return {
        id: event.id,
        home: homeTeam?.displayName || 'Unknown',
        away: awayTeam?.displayName || 'Unknown',
        score: `${homeScore}-${awayScore}`,
        status: event.status?.type?.name || 'Unknown'
      };
    }) || [];

    const result = {
      sport: 'nba',
      source: 'ESPN API',
      games: games,
      total_games: games.length,
      timestamp: new Date().toISOString()
    };

    console.log('Final result:');
    console.log(JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error(`Test failed: ${error.message}`);
  }
}

testScoreboard();
