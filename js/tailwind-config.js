// Our brand colours and font, added to Tailwind.
// Use them like normal Tailwind colours, for example:
//   bg-brand, text-brand, bg-mint, text-ink, text-muted, border-line, bg-page
tailwind.config = {
  theme: {
    extend: {
      colors: {
        brand: '#0F6B5F',         // dark teal: header, headings, main panels
        'brand-light': '#1B8270', // lighter teal: buttons
        mint: '#E7F3EF',          // light green background for boxes
        ink: '#1D2430',           // main text colour
        muted: '#5B6470',         // grey text for extra details
        line: '#E4E7EC',          // borders
        page: '#F8F8FB',          // page background
        portal: '#F4F6F8'         // pharmacy portal page background
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif']
      }
    }
  }
};
