/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#D97706', // Amarelo escuro de alto contraste para tarefas pendentes (exige contraste >= 4.5:1)
          green: '#059669',  // Verde escuro de alto contraste para tarefas concluídas
          red: '#DC2626',    // Vermelho escuro de alto contraste para atrasadas
          dark: '#111827',   // Slate-900 para textos principais
          light: '#F9FAFB',  // Gray-50 para fundos
          cardBg: '#FFFFFF', // Fundo de cartões
        }
      },
      fontSize: {
        // Redefinindo os tamanhos de fonte padrão para garantir acessibilidade WCAG (mínimo de 18px)
        'xs': ['1.125rem', { lineHeight: '1.75rem' }],   // 18px (garante conformidade mesmo se usar 'xs')
        'sm': ['1.125rem', { lineHeight: '1.75rem' }],   // 18px
        'base': ['1.25rem', { lineHeight: '2rem' }],     // 20px
        'lg': ['1.5rem', { lineHeight: '2.25rem' }],      // 24px
        'xl': ['1.875rem', { lineHeight: '2.5rem' }],    // 30px
        '2xl': ['2.25rem', { lineHeight: '2.75rem' }],   // 36px
        '3xl': ['3rem', { lineHeight: '3.5rem' }],       // 48px
        '4xl': ['3.75rem', { lineHeight: '4rem' }],      // 60px
      },
      minHeight: {
        'touch': '56px', // Altura de toque mínima recomendada para idosos
      }
    },
  },
  plugins: [],
}
