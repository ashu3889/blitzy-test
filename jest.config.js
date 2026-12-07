// Jest 29 loads this file as CommonJS, so it is the one file that departs from rule R1's
// import/export requirement: `export default` or a "type": "module" in package.json would
// stop Jest loading it. Everything Jest needs is here rather than in a package.json "jest" key.
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
};
