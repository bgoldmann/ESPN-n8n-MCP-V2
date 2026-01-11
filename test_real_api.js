#!/usr/bin/env node

// Test script to debug the real ESPN API integration

const https = require('https');

async function makeRequest(url) {
  return new Promise((resolve, reject) => {
    console.log(`Making request to: ${url}`);
    
    https.get(url, (res) => {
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
    }).on('error', (error) => {
      console.error(`Request failed: ${error.message}`);
      reject(new Error(`Request failed: ${error.message}`));
    });
  });
}

async function testESPNAPI() {
  try {
    console.log('Testing ESPN API...');
    
    const url = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard';
    const data = await makeRequest(url);
    
    console.log('API Response received:');
    console.log(`Number of events: ${data.events?.length || 0}`);
    
    if (data.events && data.events.length > 0) {
      const firstEvent = data.events[0];
      console.log('First event:');
      console.log(`  ID: ${firstEvent.id}`);
      console.log(`  Name: ${firstEvent.name}`);
      console.log(`  Status: ${firstEvent.status?.type?.name}`);
      
      if (firstEvent.competitions && firstEvent.competitions[0]) {
        const competition = firstEvent.competitions[0];
        const homeTeam = competition.competitors?.find(c => c.homeAway === 'home')?.team;
        const awayTeam = competition.competitors?.find(c => c.homeAway === 'away')?.team;
        
        console.log(`  Home Team: ${homeTeam?.displayName || 'Unknown'}`);
        console.log(`  Away Team: ${awayTeam?.displayName || 'Unknown'}`);
        console.log(`  Home Score: ${competition.competitors?.find(c => c.homeAway === 'home')?.score || '0'}`);
        console.log(`  Away Score: ${competition.competitors?.find(c => c.homeAway === 'away')?.score || '0'}`);
      }
    }
    
    console.log('Test completed successfully!');
    
  } catch (error) {
    console.error(`Test failed: ${error.message}`);
  }
}

testESPNAPI();
