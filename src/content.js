// Everything you would change to make this yours lives here.
// The giant hero word is baked separately:  npm run glyphs -- YOURNAME
export const person = {
  name: 'Juno Marsh',
  role: 'designer who draws',
  email: 'hello@junomarsh.example',
}

export const intro =
  'I make identities, apps and picture books that behave a little like ink. They start as one wet mark, spread into the corners, and dry into something people can hold.'

export const projects = {
  tide: { name: 'Tidewater', kind: 'Tide times for cold-water swimmers. Product design and drawing.', story: 'Swimmers never wanted a chart. They wanted to know if the steps would be underwater at seven. So the whole app is one line of sea that you drag through the day.' },
  loud: { name: 'Loudmouth', kind: 'Identity for a spoken-word festival.', story: 'No logo, just a voice. The lettering swells and squeezes with whoever is on the microphone, from the posters to the wristbands.' },
  bus: { name: 'Night Bus 40', kind: 'Wayfinding for a route that runs while the city sleeps.' },
  orchard: { name: 'Pocket Orchard', kind: 'A picture book and seed library for a primary school.', story: 'Every child borrows a seed and returns two. The book is the lending record, and its last twelve pages are left blank for drawing what came up.' },
}

export const busStops = [
  { name: 'Ride it first', text: 'Eleven nights on the top deck with a sketchbook, getting off where other people looked lost.' },
  { name: 'Draw the dark', text: 'Signs read differently under sodium lamps. Everything was tested at 3am, printed, taped to poles.' },
  { name: 'One fat line', text: 'The map lost its streets. What is left is the route, the river and where to get chips.' },
  { name: 'Say it out loud', text: 'Stop names set huge enough to read through a fogged window, from the back seat.' },
  { name: 'Terminus', text: 'A sample project, like the other three. Swap in your own stops.' },
]

export const desk = [
  { id: 'mug', label: 'Mug', note: 'Third coffee. The first was for thinking, the second for emails, this one is decorative.', x: 6, y: 12, r: -8 },
  { id: 'scissors', label: 'Scissors', note: 'I still cut layouts apart and shuffle them on the floor. Screens make everything look finished.', x: 72, y: 8, r: 24 },
  { id: 'plant', label: 'Plant', note: 'Named Kerning. Gets too much space, then not enough.', x: 80, y: 54, r: 4 },
  { id: 'phones', label: 'Headphones', note: 'One album per project, on repeat, until the work sounds like it.', x: 4, y: 58, r: -14 },
  { id: 'plane', label: 'Paper plane', note: 'Version one of almost everything. Fold it, throw it, watch where it drops.', x: 27, y: 74, r: 10 },
  { id: 'pencil', label: 'Pencil', note: 'A soft 4B. If an idea only works with a fine line, it is not an idea yet.', x: 60, y: 76, r: -32 },
]
