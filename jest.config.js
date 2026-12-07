// Jest 29 loads this file as CommonJS, the one file that departs from ES import/export: `export default` or a "type": "module" in package.json would stop Jest loading it.
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
};
