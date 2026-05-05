module.exports = {
    parser: '@typescript-eslint/parser',
    extends: [
        'eslint:recommended',
        'plugin:react/recommended',
        'plugin:react-hooks/recommended',
        'plugin:@typescript-eslint/recommended',
        'plugin:prettier/recommended',
    ],
    plugins: ['@typescript-eslint', 'react-hooks'],
    env: {
        browser: true,
        es2021: true,
        node: true,
    },
    settings: {
        react: {
            version: 'detect',
        },
    },
    rules: {
        'react/react-in-jsx-scope': 'off',
        'no-multiple-empty-lines': ['warn', { max: 1, maxEOF: 0 }],
        'no-trailing-spaces': 'warn',
        'eol-last': ['warn', 'always'],
        'prettier/prettier': 'warn',
    },
};
