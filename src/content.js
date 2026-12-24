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
//   date, category, status, users, myRole, technologies, problem, process, decisions, challenges,
//   results, limitations, learned, nextSteps      the case study
//   images        [{ src: 'work/photo.jpg', alt: 'What it shows', caption: '' }]
//   documents     [{ label: 'Poster (PDF)', url: 'work/poster.pdf' }]
//   links         [{ label: 'Code', url: 'https://...' }]
SB.CONTENT = {
  name: 'Rimmal Sheikh',
  tagline: 'Engineering projects and other things I have made.',
  projects: [
    {
      id: 'balancing-on-rebar', title: 'Balancing on Rebar', subtitle: 'EGR 101 for Skanska', year: '2026', place: 'wall-1', picture: 'boot',
      story: 'Boots slip easily between the bars of a rebar grid. In a team of four at Duke, we designed a hinged platform that straps onto a work boot, so construction crews can cross 12-inch grids more safely. The heel cup slides to fit US men\u2019s sizes 6 to 14, and the hinge lets the heel lift with each step. Our prototype met five of our eight design goals, including quick attachment, weight and cost. Next up: a higher load capacity and better grid coverage.',
      image: 'work/balancing-on-rebar-poster-preview.jpg', imageAlt: 'Our project poster, showing the hinged platform strapped to a boot, how it attaches, and our test results.', link: 'work/balancing-on-rebar-poster.pdf', linkText: 'Open the full poster (PDF)',
      date: '', category: '', status: '', users: '', myRole: '', technologies: [],
      problem: '', process: '', decisions: '', challenges: '', results: '', limitations: '', learned: '', nextSteps: '',
      images: [], documents: [], links: []
    },
    {
      id: 'ledger', title: 'Ledger', subtitle: 'Student planner', year: '2026', place: 'wall-2', picture: 'planner',
      story: 'A calm home for a busy week, with classes, tasks and plans in one place. Each day opens with up to three things worth focusing on and why, next to the schedule, a quick energy check-in, and the deadlines and exams coming up. There is room for notes, workspaces and reviews too. Ledger is private, so the link opens its sign-in page.',
      image: '', imageAlt: '', link: 'https://life-os-ebon-theta.vercel.app/', linkText: 'Visit Ledger',
      date: '', category: '', status: '', users: '', myRole: '', technologies: [],
      problem: '', process: '', decisions: '', challenges: '', results: '', limitations: '', learned: '', nextSteps: '',
      images: [], documents: [], links: []
    },
    {
      id: 'spin', title: 'SPIN', subtitle: 'Laundry tracking website', year: '2026', place: 'wall-3', picture: 'washer',
      story: 'No more walking down to a full laundry room. Scan the QR code on a Duke dorm washer or dryer to start a timer, see which machines are free, and get an email when your load is done. Reviews and reports keep a record of broken machines. Built by a team of two at the Cube Buildathon with Next.js, TypeScript and Supabase.',
      image: '', imageAlt: '', link: 'https://spin-laundry-xi.vercel.app', linkText: 'Visit SPIN',
      date: '', category: '', status: '', users: '', myRole: '', technologies: [],
      problem: '', process: '', decisions: '', challenges: '', results: '', limitations: '', learned: '', nextSteps: '',
      images: [], documents: [], links: []
    },
    {
      id: 'can-my-dog-swim-here', title: 'Can My Dog Swim Here?', subtitle: 'Pet safety website', year: '2026', place: 'wall-4', picture: 'dog',
      story: 'Toxic blue-green algae can kill a dog, and you cannot tell by looking whether a bloom is toxic. This mobile-first map for California\u2019s East Bay brings together official advisories, weather-based bloom risk and reports from neighbors, so each lake or pond gets one clear status. It never says \u201csafe\u201d, because no report does not mean no risk.',
      image: '', imageAlt: '', link: 'https://rimmal-sheikh.github.io/can-my-dog-swim-here/', linkText: 'Visit the map',
      date: '', category: '', status: '', users: '', myRole: '', technologies: [],
      problem: '', process: '', decisions: '', challenges: '', results: '', limitations: '', learned: '', nextSteps: '',
      images: [], documents: [], links: []
    },
    {
      id: 'field-forecast', title: 'Field Forecast', subtitle: 'Farm planning website', year: '2026', place: 'shelf', picture: 'field',
      story: 'Solar storms can throw off the GPS that modern tractors steer by. Field Forecast turns NOAA\u2019s space weather forecast into a simple three-day plan for farmers: Go, Caution or Park. It also shows how long each risky window lasts, and helps answer the question \u201cis it me or the sun?\u201d',
      image: '', imageAlt: '', link: 'https://rimmal-sheikh.github.io/field-forecast/#home', linkText: 'Visit Field Forecast',
      date: '', category: '', status: '', users: '', myRole: '', technologies: [],
      problem: '', process: '', decisions: '', challenges: '', results: '', limitations: '', learned: '', nextSteps: '',
      images: [], documents: [], links: []
    }
  ],
  about: {
    ingredients: ['Websites in JavaScript and TypeScript', 'Hands-on prototyping and testing', 'Circuits with Arduino and KiCad', 'A generous helping of roses and bows'],
    method: ['I\u2019m Rimmal, an engineering student at Duke. I like to start with an everyday problem, like a full laundry room, a pond that could hurt your dog, or a boot slipping through rebar, and build something that helps.', 'Some of what I make lives on a screen, and some of it straps onto your foot. Either way, I want it to be clear, useful and a little bit lovely.']
  },
  contact: { note: 'Say hi, or ask me about anything on the wall.', email: 'rimmal.sheikh@duke.edu', links: [{ label: 'GitHub', url: 'https://github.com/Rimmal-Sheikh' }, { label: 'LinkedIn', url: 'https://www.linkedin.com/in/rimmal-sheikh-22610a266/' }] }
};
