/** @type {import('jest').Config} */
module.exports = {
  testEnvironment: "jest-environment-jsdom",  // use jsdom for React tests
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],  // points to the file in project root
  moduleFileExtensions: ["js", "jsx", "ts", "tsx"],  // support JS/TS files
  testPathIgnorePatterns: ["/node_modules/", "/.next/"],  // ignore unnecessary folders
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": "babel-jest"  // compile JS/TS files using babel-jest
  },
};
