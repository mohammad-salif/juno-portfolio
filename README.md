# Juno Marsh, a portfolio in ink

React, Vite, Tailwind CSS, GSAP and Lenis.

    npm install
    npm run dev        # work on it
    npm run build      # one self-contained file: dist/index.html

## Make it yours
- Text, email, projects' copy, bus stops and desk notes: `src/content.js`
- The giant hero word: `npm run glyphs -- YOURNAME` (short words of 3 to 6 letters suit it best)
- Page title and search description: `index.html`
- Names still written inside components: "Night Bus 40" title (`sections/Bus.jsx`),
  "Pocket Orchard" title (`sections/Orchard.jsx`), LOUD / MOUTH (`sections/Loud.jsx`),
  "I'm Juno" (`sections/Desk.jsx`)
- Delete the "Sample portfolio" line in `sections/Contact.jsx` once the content is real

## Where things are
- `sections/Hero.jsx`: the liquid letters (spring physics on font outlines) and the ink pool
- `components/Doodles.jsx`: all hand-drawn vectors
- `lib/motion.js`: Lenis and GSAP setup
