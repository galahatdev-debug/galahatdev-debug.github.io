// Shared Tailwind theme for the product and legal pages.
// The pages were written for a dark palette, so the zinc scale runs light here
// and every accent resolves to the two brand colours: temper blue and straw.
{
  const blue = {
    50: '#eef3fd', 100: '#1b3f96', 200: '#1b3f96', 300: '#2354c7', 400: '#2354c7',
    500: '#3b6fe0', 600: '#2f62d9', 700: '#2354c7', 800: '#1b3f96', 900: '#16337a', 950: '#c9d3e6'
  };
  const straw = {
    50: '#fdf6ea', 100: '#6f470a', 200: '#6f470a', 300: '#80520d', 400: '#80520d',
    500: '#c98a26', 600: '#a86f18', 700: '#80520d', 800: '#6f470a', 900: '#573807', 950: '#ecdcc0'
  };
  const rose = {
    50: '#fdeef1', 100: '#8d1d33', 200: '#8d1d33', 300: '#a3213c', 400: '#a3213c',
    500: '#c93a56', 600: '#b02c48', 700: '#a3213c', 800: '#8d1d33', 900: '#6f1628', 950: '#f0ccd4'
  };
  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        colors: {
          zinc: {
            50: '#0b0e13', 100: '#12161d', 200: '#1d232d', 300: '#333b47', 400: '#4c5563',
            500: '#5f6978', 600: '#8b94a2', 700: '#b9c0ca', 800: '#d5dae1', 900: '#ffffff', 950: '#f1f3f5'
          },
          cyan: blue, teal: blue, sky: blue, blue, indigo: blue, emerald: blue,
          amber: straw, rose
        },
        fontFamily: {
          sans: ['Archivo', '"Helvetica Neue"', 'Arial', 'sans-serif'],
          brand: ['Archivo', '"Helvetica Neue"', 'Arial', 'sans-serif']
        },
        fontSize: { xs: ['14px', '1.5'], sm: ['15.5px', '1.55'] },
        fontWeight: { light: '400', extrabold: '600', black: '600', bold: '600' },
        borderRadius: { xl: '6px', '2xl': '8px', '3xl': '10px' },
        boxShadow: { sm: 'none', md: 'none', lg: 'none', xl: 'none', '2xl': 'none' }
      }
    }
  };
}
