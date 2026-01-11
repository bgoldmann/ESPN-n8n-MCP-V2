#!/usr/bin/env node

// Simple test of the MCP server

const server = require('./dist/real-espn-mcp-server.js');

// Test the scoreboard tool directly
async function testScoreboard() {
  console.log('Testing scoreboard tool...');
  
  try {
    const result = await server.tools.get('get_scoreboard').handler({ sport: 'nba' });
    console.log('Scoreboard result:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testScoreboard();
