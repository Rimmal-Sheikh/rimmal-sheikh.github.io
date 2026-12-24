// All the words on the site. Edit them here. README.md explains each step.
//
// Every project has the same fields. An empty one ('' or []) means "not written yet": it is never shown.
// Only write what is true and yours to share. This file is public once the site is published.
//
//   id            its web address name: lowercase words joined by hyphens. Do not change it once shared.
//   title, subtitle, year, story, image, imageAlt, link, linkText   what the project page shows today
//   picture       the painting in its frame: teacup, cake, perfume, vase, letter, buttons, dog, washer, field, boot, planner
//   place         where it hangs: wall-1, wall-2, wall-3, wall-4 or shelf. One project each.
//                 Leave it empty and the project has no frame, but Previous and Next still reach it.
//   problem, design, process, decisions, challenges, results, limitations, learned, nextSteps
//                 the story behind "Look a little closer", which appears once any of these is written. \n\n starts a new paragraph.
//   users, team, myRole, date, category, status, technologies      short facts listed beside the story
//   criteria      [{ goal: 'Cost', target: '$300 or less', result: 'Met' }]   a table under results. Use Met, Not met or Not tested.
//   images        [{ src: 'work/photo.jpg', alt: 'What it shows', caption: '', wide: false }]
//   documents     [{ label: 'Poster (PDF)', url: 'work/poster.pdf' }]
//   links         [{ label: 'Code', url: 'https://...' }]
SB.CONTENT = {
  name: 'Rimmal Sheikh',
  tagline: 'Engineering, design, and the space where they align',
  projects: [
    {
      id: 'balancing-on-rebar', title: 'Balancing on Rebar', subtitle: 'EGR 101 for Skanska', year: '2026', place: 'wall-1', picture: 'boot',
      story: 'Boots slip easily between the bars of a rebar grid. In a team of four at Duke, we designed a hinged platform that straps onto a work boot, so construction crews can cross 12-inch grids more safely. The heel cup slides to fit US men\u2019s sizes 6 to 14, and the hinge lets the heel lift with each step. Our prototype met five of our eight design goals, including quick attachment, weight and cost. Next up: a higher load capacity and better grid coverage.',
      image: 'work/balancing-on-rebar-poster-preview.jpg', imageAlt: 'Our project poster, showing the hinged platform strapped to a boot, how it attaches, and our test results.', link: 'work/balancing-on-rebar-poster.pdf', linkText: 'Open the full poster (PDF)',
      users: 'Construction crews and visitors who cross rebar grids, for Skanska', team: 'Four students in EGR 101', myRole: '',
      date: '', category: 'Engineering design', status: 'Working prototype, tested', technologies: ['Aluminum composite', 'steel hinge', 'T-slot rails', 'barrel bolt', 'velcro straps'],
      problem: 'Construction crews and visitors walk across grids of steel rebar with bars 12 inches apart, and boots easily slip between them. Skanska wanted a faster, safer way across that doesn\u2019t slow down the work or add new hazards.',
      design: 'Each boot straps onto a flat platform, 13 by 23 inches, that is long enough to span the gaps in the grid. A hinge at the ball of the foot lets the heel plate lift with every step, and a cutout at the toe lets the foot dip slightly as it does.\n\nPutting it on takes three steps: lock the front strap, slide the heel cup into place and lock it, then lock the ankle strap.',
      process: '',
      decisions: 'The platform is quarter-inch aluminum composite, chosen to balance stiffness with low weight. The heel cup slides along rails and locks with a bolt, so one device fits US men\u2019s sizes 6 to 14.',
      challenges: '',
      results: 'We set eight goals and tested the prototype against them. It met five and missed two. The last, lasting two years, couldn\u2019t be tested in one semester.',
      limitations: 'The prototype fell short on load, and it didn\u2019t span the grid often enough. How long it lasts is still unknown.',
      learned: '',
      nextSteps: 'Stop the platform dipping on the rebar, raise the load it can carry, and make it less bulky.',
      criteria: [
        { goal: 'Quick to put on', target: '105 seconds or less, on average', result: 'Met' },
        { goal: 'Small footprint', target: 'Covers no more than 25% of a 1-foot semicircle beside each foot', result: 'Met' },
        { goal: 'Portable', target: 'A weight limit for each device', result: 'Met' },
        { goal: 'Strong', target: 'Holds 275 lb with under 5 mm of sag and no damage', result: 'Not met' },
        { goal: 'Handles mud', target: 'Heel cup, bolt and strap still work after mud', result: 'Met' },
        { goal: 'Spans the grid', target: 'Bridges the opening in over 90% of 40 placements', result: 'Not met' },
        { goal: 'Affordable', target: '$300 or less in materials', result: 'Met' },
        { goal: 'Long lasting', target: 'At least two years of use', result: 'Not tested' }
      ],
      images: [
        { src: 'work/rebar-on-the-grid.jpg', alt: 'Drawing of a boot strapped to the oval platform, resting across rebar bars 12 inches apart.', caption: 'The platform resting across a 12-inch grid.' },
        { src: 'work/rebar-exploded-view.jpg', alt: 'Exploded drawing of the straps, orange heel cup and heel plate, steel hinge, bolt and oval platform.', caption: 'Every part, pulled apart.' },
        { src: 'work/rebar-three-steps.jpg', alt: 'Three photos of the prototype being put on: locking the front strap, adjusting the heel cup, and locking the ankle strap.', caption: 'Putting on the prototype.', wide: true }
      ],
      documents: [
        { label: 'Full poster (PDF)', url: 'work/balancing-on-rebar-poster.pdf' }
      ],
      links: []
    },
    {
      id: 'ledger', title: 'Ledger', subtitle: 'Student planner', year: '2026', place: 'wall-2', picture: 'planner',
      story: 'A calm home for a busy week, with classes, tasks and plans in one place. Each day opens with up to three things worth focusing on and why, next to the schedule, a quick energy check-in, and the deadlines and exams coming up. There is room for notes, workspaces and reviews too. Ledger is private, so the link opens its sign-in page.',
      image: '', imageAlt: '', link: 'https://life-os-ebon-theta.vercel.app/', linkText: 'Visit Ledger',
      users: '', team: '', myRole: '',
      date: '', category: '', status: '', technologies: [],
      problem: '',
      design: '',
      process: '',
      decisions: '',
      challenges: '',
      results: '',
      limitations: '',
      learned: '',
      nextSteps: '',
      criteria: [],
      images: [],
      documents: [],
      links: []
    },
    {
      id: 'spin', title: 'SPIN', subtitle: 'Laundry tracking website', year: '2026', place: 'wall-3', picture: 'washer',
      story: 'No more walking down to a full laundry room. Scan the QR code on a Duke dorm washer or dryer to start a timer, see which machines are free, and get an email when your load is done. Reviews and reports keep a record of broken machines. Built by a team of two at the Cube Buildathon with Next.js, TypeScript and Supabase.',
      image: '', imageAlt: '', link: 'https://spin-laundry-xi.vercel.app', linkText: 'Visit SPIN',
      users: '', team: 'Two people, at the Cube Buildathon', myRole: '',
      date: '', category: '', status: '', technologies: ['Next.js', 'TypeScript', 'Supabase'],
      problem: '',
      design: '',
      process: '',
      decisions: '',
      challenges: '',
      results: '',
      limitations: '',
      learned: '',
      nextSteps: '',
      criteria: [],
      images: [],
      documents: [],
      links: []
    },
    {
      id: 'can-my-dog-swim-here', title: 'Can My Dog Swim Here?', subtitle: 'Pet safety website', year: '2026', place: 'wall-4', picture: 'dog',
      story: 'Toxic blue-green algae can kill a dog, and you cannot tell by looking whether a bloom is toxic. This mobile-first map for California\u2019s East Bay brings together official advisories, weather-based bloom risk and reports from neighbors, so each lake or pond gets one clear status. It never says \u201csafe\u201d, because no report does not mean no risk.',
      image: '', imageAlt: '', link: 'https://rimmal-sheikh.github.io/can-my-dog-swim-here/', linkText: 'Visit the map',
      users: 'Dog owners in California\u2019s East Bay', team: '', myRole: '',
      date: '', category: 'Web app', status: 'Live', technologies: ['JavaScript', 'HTML', 'CSS', 'Leaflet', 'OpenStreetMap', 'Open-Meteo weather', 'GitHub Actions'],
      problem: 'Toxic blue-green algae can kill a dog, and you can\u2019t tell by looking whether a bloom is toxic. Official advisories, the weather and what neighbors notice all live in different places.',
      design: 'The map covers 24 lakes, ponds, creeks and beaches. Each one gets a single status, checked in order: first an official advisory, then a neighbor report from the last week, then hot, dry, still weather that suits a bloom.\n\nThere is also an emergency screen, a printable warning sign with a QR code, and a seven-day outlook. After the first visit it works offline.',
      process: '',
      decisions: 'It never says \u201csafe\u201d. The calmest status is \u201cNo reports\u201d, because no report does not mean no risk.\n\nThe outlook is kept separate and never changes a spot\u2019s status, because it is an estimate.',
      challenges: '',
      results: '',
      limitations: 'Neighbor reports stay on the device that made them, so they aren\u2019t shared yet. The regional park district has no data feed, so its advisories are copied in by hand. The outlook estimates water temperature from the air, which hasn\u2019t been checked against real lake measurements, and it can\u2019t predict how big a bloom will be.',
      learned: '',
      nextSteps: '',
      criteria: [],
      images: [],
      documents: [],
      links: [
        { label: 'The code on GitHub', url: 'https://github.com/Rimmal-Sheikh/can-my-dog-swim-here' }
      ]
    },
    {
      id: 'field-forecast', title: 'Field Forecast', subtitle: 'Farm planning website', year: '2026', place: 'shelf', picture: 'field',
      story: 'Solar storms can throw off the GPS that modern tractors steer by. Field Forecast turns NOAA\u2019s space weather forecast into a simple three-day plan for farmers: Go, Caution or Park. It also shows how long each risky window lasts, and helps answer the question \u201cis it me or the sun?\u201d',
      image: '', imageAlt: '', link: 'https://rimmal-sheikh.github.io/field-forecast/#home', linkText: 'Visit Field Forecast',
      users: 'US farmers who steer by GPS', team: '', myRole: '',
      date: '', category: 'Web app', status: 'Live', technologies: ['JavaScript', 'HTML', 'CSS', 'NOAA space weather data'],
      problem: 'Solar storms can throw off the GPS that steers tractors. NOAA forecasts those storms, but on a scientific scale that doesn\u2019t say whether to plant today.',
      design: 'Choose the job and the GPS signal, and the site reads NOAA\u2019s forecast and answers Go, Caution or Park. Risky blocks in a row are joined up, to show how long the trouble lasts.\n\nYou can also replay two real storms, from May 2024 and November 2025, using the readings measured at the time.',
      process: '',
      decisions: 'How much storm is too much depends on the work, so sub-inch jobs like strip-till are stricter than spraying or tillage. Northern states are one step stricter again. If NOAA can\u2019t be reached, the site falls back on the last forecast it saved.',
      challenges: '',
      results: '',
      limitations: 'The cut-offs are a rule of thumb based on NOAA\u2019s storm descriptions, and they haven\u2019t been tested against field data. The forecast uses one number for the whole planet, so conditions at a given farm may differ. The alerts sign-up is only a preview and doesn\u2019t send anything.',
      learned: '',
      nextSteps: '',
      criteria: [],
      images: [],
      documents: [],
      links: [
        { label: 'The code on GitHub', url: 'https://github.com/Rimmal-Sheikh/field-forecast' }
      ]
    }
  ],
  about: {
    from: ['From the kitchen of Rimmal Sheikh,', 'Electrical & Computer Engineering at Duke'],
    ingredients: ['Circuits and embedded systems', 'Websites and software', 'Human-centered design', 'Hands-on prototyping and testing', 'Curiosity about the environment', 'Visual storytelling', 'A generous helping of roses and bows'],
    method: [
      'I\u2019m Rimmal, an engineering student at Duke, from Lahore, Pakistan. I like finding out how things work, from a single circuit to the bigger systems around it.',
      'I usually start with an everyday problem, like a full laundry room, a pond that could hurt your dog, or a boot slipping through rebar. I\u2019m drawn to the environment, and to design for communities that are often overlooked.',
      'I also like telling a story with pictures, which is how this kitchen happened.',
      'Some of what I make lives on a screen, and some of it straps onto your foot. Either way, I want it to be clear, useful and a little bit lovely.'
    ]
  },
  // The postcards, in order. place, when and with are left off a card while they are empty. picture: sensor, air, trees or medals.
  postcards: [
    { id: 'river', picture: 'sensor', title: 'Watching the river', alt: 'A water sensor on a post beside a rainy river, with two small houses.',
      place: 'Blacksburg, Virginia', when: 'Summer 2024', with: 'TechGirls, U.S. Department of State',
      text: 'In an international team of three, I co-designed a prototype that detects floods and helps soften them, using Arduino, sensors and structural modeling.\n\nI also presented flood-engineering research for mountain villages on a NASA Goddard Women-in-STEM panel.' },
    { id: 'air', picture: 'air', title: 'Reading the air', alt: 'A sensor box on a rooftop, with domes and minarets in the haze.',
      place: 'Lahore, Pakistan', when: '2025', with: '',
      text: 'As a personal project, I built a sensor box on my own to measure the air in Lahore and look for patterns in its quality. It tracks PM2.5 and other particulate matter, the fine dust and smoke that people breathe in.' },
    { id: 'trees', picture: 'trees', title: 'Mapping the trees', alt: 'Lone trees on a dry grassland, each one ringed as if on a map.',
      place: 'Durham, North Carolina', when: 'September 2026 to now', with: 'Duke University, as a research intern',
      text: 'I support a Duke research project that uses AI to map the trees growing outside forests, to help plan conservation across African drylands.' },
    { id: 'medals', picture: 'medals', title: 'Gold and silver', alt: 'A gold medal and a silver medal hanging in front of green mountains.',
      place: 'Ji\u2019ning, China', when: '2024 to 2025', with: 'International Earth Science Olympiad',
      text: 'This one was all about learning how the Earth works.\n\nI got to investigate it out in the field, and to work on an Earth systems project, which is about how land, water, air and living things all affect one another.' }
  ],
  // The résumé letter. While file is empty, nothing on the site mentions a résumé.
  resume: { file: '', note: 'The tidy version, folded up and ready to take with you.' },
  contact: { note: 'Say hi, or ask me about anything on the wall.', email: 'rimmal.sheikh@duke.edu', links: [{ label: 'GitHub', url: 'https://github.com/Rimmal-Sheikh' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/in/rimmal-sheikh-22610a266/' }] }
};
