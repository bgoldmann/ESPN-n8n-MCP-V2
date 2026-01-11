// Mock for node-fetch to avoid ES module issues in tests

const mockFetch = jest.fn();

// Default mock response
const defaultResponse = {
  ok: true,
  status: 200,
  json: jest.fn().mockResolvedValue({}),
  text: jest.fn().mockResolvedValue(''),
  headers: new Map(),
};

mockFetch.mockResolvedValue(defaultResponse);

module.exports = mockFetch;
module.exports.default = mockFetch;
module.exports.RequestInit = {};
module.exports.Response = class Response {};
