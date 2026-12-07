import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
        './resources/js/**/*.ts',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                terrazzo: {
                    50: '#FAF7F2',
                    100: '#F3EDE3',
                    200: '#E6DDD0',
                    300: '#D4C7B4',
                    400: '#B0A18C',
                    500: '#8A7B68',
                    600: '#6D6050',
                    700: '#50463A',
                    800: '#342D25',
                    900: '#1F1B16',
                    950: '#14110E',
                },
                terracotta: {
                    50: '#FDF3EF',
                    100: '#FAE3DA',
                    200: '#F4C2B0',
                    300: '#EC9A7E',
                    400: '#E07552',
                    500: '#C85A32',
                    600: '#AD4722',
                    700: '#8C3719',
                    800: '#6D2C16',
                },
                sage: {
                    50: '#F2F7F4',
                    100: '#E0EDE4',
                    200: '#C2DBC9',
                    400: '#6EA07D',
                    500: '#4F795B',
                    600: '#3D6147',
                    700: '#2E4A36',
                },
                ochre: {
                    50: '#FCF7EA',
                    100: '#F8ECD0',
                    200: '#F0D79E',
                    400: '#DBA945',
                    500: '#C8942E',
                    600: '#A6771F',
                    700: '#805A17',
                },
                cobalt: {
                    50: '#F0F4F9',
                    100: '#DDE7F3',
                    200: '#BACFE6',
                    400: '#537BB0',
                    500: '#365985',
                    600: '#2A476C',
                    700: '#203754',
                },
            },
        },
    },
    plugins: [],
};
