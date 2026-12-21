module.exports = {
  preset: 'jest-preset-angular',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/tests/setup-jest.ts'],
  testMatch: ['**/tests/unit/**/*.spec.ts'],
  moduleNameMapper: {
    '^@app/(.*)$': '<rootDir>/src/app/$1'
  },
  collectCoverageFrom: [
    'src/app/core/**/*.ts',
    '!src/app/core/**/*.spec.ts'
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(@angular|@ionic|ionicons|@stencil|@capacitor|rxjs|.*\\.mjs$))'
  ]
};
