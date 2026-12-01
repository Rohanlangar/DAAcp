module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/lab/__tests__/**/*.test.js"],
  transform: {
    "^.+\\.jsx?$": [
      "babel-jest",
      {
        presets: [["@babel/preset-env", { targets: { node: "current" } }]]
      }
    ]
  },
  moduleFileExtensions: ["js", "jsx", "json"]
};
