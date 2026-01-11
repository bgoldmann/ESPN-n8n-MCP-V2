// ESPN MCP Server v2.0 - Simple Docker Tests

import fs from 'fs';
import path from 'path';

describe('Docker Configuration Tests', () => {
  const projectRoot = process.cwd();
  
  describe('Dockerfile Validation', () => {
    it('should have valid Dockerfile', () => {
      const dockerfilePath = path.join(projectRoot, 'Dockerfile');
      expect(fs.existsSync(dockerfilePath)).toBe(true);
      
      const dockerfileContent = fs.readFileSync(dockerfilePath, 'utf8');
      expect(dockerfileContent).toContain('FROM node:18-alpine');
      expect(dockerfileContent).toContain('WORKDIR /app');
      expect(dockerfileContent).toContain('COPY package*.json ./');
      expect(dockerfileContent).toContain('RUN npm install');
      expect(dockerfileContent).toContain('COPY . .');
      expect(dockerfileContent).toContain('RUN npm run build');
      expect(dockerfileContent).toContain('EXPOSE 3000');
      expect(dockerfileContent).toContain('CMD ["node", "dist/server.js"]');
    });
    
    it('should have valid .dockerignore', () => {
      const dockerignorePath = path.join(projectRoot, '.dockerignore');
      expect(fs.existsSync(dockerignorePath)).toBe(true);
      
      const dockerignoreContent = fs.readFileSync(dockerignorePath, 'utf8');
      expect(dockerignoreContent).toContain('node_modules');
      expect(dockerignoreContent).toContain('.git');
      expect(dockerignoreContent).toContain('tests');
      expect(dockerignoreContent).toContain('coverage');
    });
  });
  
  describe('Docker Compose Validation', () => {
    it('should have valid docker-compose.yml', () => {
      const composePath = path.join(projectRoot, 'docker-compose.yml');
      expect(fs.existsSync(composePath)).toBe(true);
      
      const composeContent = fs.readFileSync(composePath, 'utf8');
      expect(composeContent).toContain('version:');
      expect(composeContent).toContain('services:');
      expect(composeContent).toContain('espn-mcp-server:');
      expect(composeContent).toContain('build:');
      expect(composeContent).toContain('ports:');
      expect(composeContent).toContain('environment:');
    });
  });
  
  describe('Package.json Scripts', () => {
    it('should have Docker-related scripts', () => {
      const packageJsonPath = path.join(projectRoot, 'package.json');
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      
      expect(packageJson.scripts).toHaveProperty('docker:build');
      expect(packageJson.scripts).toHaveProperty('docker:run');
      expect(packageJson.scripts).toHaveProperty('docker:stop');
      expect(packageJson.scripts).toHaveProperty('docker:compose');
      expect(packageJson.scripts).toHaveProperty('docker:down');
      expect(packageJson.scripts).toHaveProperty('docker:logs');
    });
  });
  
  describe('Environment Files', () => {
    it('should have .env.example file', () => {
      const envExamplePath = path.join(projectRoot, '.env.example');
      expect(fs.existsSync(envExamplePath)).toBe(true);
      
      const envContent = fs.readFileSync(envExamplePath, 'utf8');
      expect(envContent).toContain('PORT=');
      expect(envContent).toContain('THE_ODDS_API_KEY=');
      expect(envContent).toContain('OPENWEATHERMAP_API_KEY=');
    });
  });
});
