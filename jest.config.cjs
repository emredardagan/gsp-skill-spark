module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/setupTests.ts'],
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(gif|ttf|eot|svg|png)$': '<rootDir>/__mocks__/fileMock.cjs',
  },
  transform: {
    '^.+\\.(ts|tsx)?$': ['ts-jest', {
      tsconfig: (() => {
        const fs = require('fs');
        const path = require('path');
        const tsconfigPath = path.resolve(__dirname, 'tsconfig.app.json');
        let tsconfigContent = fs.readFileSync(tsconfigPath, 'utf8');
        // Remove comments from JSON content
        tsconfigContent = tsconfigContent.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
        const tsconfig = JSON.parse(tsconfigContent);
        return {
          ...tsconfig.compilerOptions,
          esModuleInterop: true,
          jsx: 'react-jsx',
        };
      })()
    }],
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
};
