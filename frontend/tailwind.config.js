/** @type {import('tailwindcss').Config} */
export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
        extend: {
            colors: {
                primary: "#011425",
                deep: "#1F4959",
                accent: "#5C7C89",
                dark: "#242424",
                light: "#FFFFFF",
            },

            fontFamily: {
                sans: ["Inter", "sans-serif"],
            },

            boxShadow: {
                glow: "0 0 20px rgba(92, 124, 137, 0.4)",
                soft: "0 8px 30px rgba(0,0,0,0.3)",
            },

            backdropBlur: {
                xs: "2px",
            },

            backgroundImage: {
                heroGradient:
                    "linear-gradient(135deg, #011425 0%, #1F4959 50%, #5C7C89 100%)",
            },

            transitionTimingFunction: {
                smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
            },
        },
    },
    plugins: [],
};