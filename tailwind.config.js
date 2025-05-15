module.exports = {
    content: [
        './resources/js/**/*.{js,jsx,ts,tsx}', // Adjust paths to match your project structure
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#e6f7ef',
                    100: '#ccefe0',
                    200: '#99dfc2',
                    300: '#66cfa3',
                    400: '#33bf85',
                    500: '#7bce9d',
                    600: '#2a9b6a',
                    700: '#217a54',
                    800: '#18583e',
                    900: '#0f3728',
                },
            },
        },
    },
    plugins: [require('tailwind-scrollbar')],
};
