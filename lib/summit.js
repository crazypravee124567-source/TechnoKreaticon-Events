export const campus = {
  name: 'PPG Institute of Technology',
  address: 'Rathnagiri Road, Viswapuram, Saravanampatti, Coimbatore 641035, Tamil Nadu',
  directions: 'https://www.google.com/maps/dir/?api=1&destination=PPG+Institute+of+Technology+Coimbatore&destination_place_id=ChIJ_Tl-RST4qDsRnqGp1J1me7U',
  map: 'https://www.google.com/maps?q=PPG+Institute+of+Technology+Saravanampatti+Coimbatore&output=embed',
  source: 'https://www.ppgit.in/contact',
}

export const registrationFee = 400
export const feeLabel = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(registrationFee)

export const edition = '5.0'
export const eventName = 'TechnoKreaticon ' + edition
export const eventDate = '2027-02-19'
export const dateLabel = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
}).format(new Date(eventDate))
export const durationHours = 8
export const formatLabel = durationHours + '-hour coding hackathon'
export const roundDescription = 'Your team has one round to build, test and demonstrate a working solution.'

export const organisers = {
  email: 'technokreaticon.tech@gmail.com',
  phone: '+91 8838121130',
  instagram: 'https://www.instagram.com/cyberzen_ppgit/',
}

export const historyMilestones = [
  ['Phases 1 & 2', 'Student teams at PPG pitched everyday problems to industry judges, who weighed how original and practical each solution was.'],
  ['3.0 · October 2025', 'The Ideathon and Vibe Coding tracks started online. Finalists came to campus to present their ideas and build websites from a surprise brief.'],
  [edition + ' · ' + dateLabel, 'Teams meet at PPG for a single ' + durationHours + '-hour coding round.'],
]

export const coordinators = [
  ['Head coordinators', 'Vishnu Varadhan & Harish'],
  ['Technical', 'Sanjay S. & Praveen Kumar G.'],
  ['Programme', 'Nithiya Shree G. & Mohammed Jubair A.'],
  ['Digital marketing', 'Vivek S. & Nandhan S.S.'],
  ['Treasury', 'Tharshni Shre A.S. & Semmozhyan'],
  ['Design', 'Dhanu Shree V.G. & Nitheesh S.'],
  ['Logistics & hospitality', 'Anu & Jeevika'],
  ['Sponsorship & outreach', 'Sandhya & Krisha'],
]

export const tracks = ['Tech Keynotes', 'Coding Hackathons', 'Creative Design', 'Robotics']

// This programme describes proposed sessions. Only set time and speaker after confirmation.
export const events = [
  {
    id: 'human-machine', track: tracks[0], format: 'Opening keynote',
    title: 'The human side of AI', image: 'speaker',
    description: 'Where should a person take over from an AI system? Follow a product decision from its first sketch to a working interface.',
    focus: 'Human judgement, product design and responsible AI',
  },
  {
    id: 'campus-ai', track: tracks[1], format: 'Hackathon',
    title: eventName, image: 'hackathon',
    description: 'Join the ' + formatLabel + ' on ' + dateLabel + ' at PPG Institute of Technology, Coimbatore. ' + roundDescription,
    focus: 'One round of coding, testing and live demos',
  },
  {
    id: 'robot-arm', track: tracks[3], format: 'Workshop',
    title: 'Motion in machines', image: 'robotics',
    description: 'Program a robotic arm to find, lift and place an object. Trace the path from a sensor reading to precise mechanical movement.',
    focus: 'Kinematics, sensing and control loops',
  },
  {
    id: 'generative-forms', track: tracks[2], format: 'Workshop',
    title: 'Drawing with code', image: 'design',
    description: 'Turn a few lines of code into a moving poster. Experiment with noise, colour and repetition to make a visual system of your own.',
    focus: 'Generative art, creative coding and motion',
  },
  {
    id: 'spatial-design', track: tracks[2], format: 'Workshop',
    title: 'Beyond the screen', image: 'vr',
    description: 'Design a spatial interface using gaze, hand movement and depth. Test how your layout changes when the viewer steps inside.',
    focus: 'Spatial design, immersive interfaces and interaction',
  },
  {
    id: 'live-systems', track: tracks[0], format: 'Closing keynote',
    title: 'Inside a live show', image: 'stage',
    description: 'Step behind a concert stage to see how engineers and artists synchronise sound, light and millions of pixels in real time.',
    focus: 'Real-time systems, stage design and synchronisation',
  },
]

export const chapters = [
  {
    label: 'Overview', lines: ['TECHNO', 'KREATICON'], eyebrow: formatLabel, showDate: true,
    description: 'One round at PPG Institute of Technology, Coimbatore. Bring your team and build a working prototype.',
    compact: 'One round · PPG Institute of Technology, Coimbatore',
    image: 'android',
  },
  {
    label: 'Format', lines: [durationHours + '-HOUR', 'HACKATHON'], eyebrow: 'One coding round', showDate: true,
    description: roundDescription, image: 'hackathon',
  },
  {
    label: 'Venue', lines: ['PPG TECH', 'COIMBATORE'], eyebrow: 'On campus · Tamil Nadu',
    description: campus.name + ', ' + campus.address + '.', image: 'campus',
  },
  {
    label: 'Entry fee', lines: ['JOIN THE', 'HACKATHON'], eyebrow: eventName, showDate: true,
    description: 'Registration costs ' + feeLabel + ' per person. Each team member can register interest individually.',
    image: 'design',
  },
]

export const faqCategories = ['Tickets', 'Hackathon Rules', 'Venue', 'Travel']
export const faqs = [
  ['Tickets', 'How much is registration?', `Registration costs ${feeLabel} per person. Each team member pays the individual fee. The interest form does not collect payment.`],
  ['Tickets', 'How do I register?', 'Select Register, choose the full summit or a session, and enter your name and email. This saves your interest. Payment and admission instructions will follow.'],
  ['Tickets', 'Can I sign up for more than one session?', 'Yes. Choose each session from Events and register separately with the same email. Check the final timetable for clashes before planning your day.'],
  ['Tickets', 'When is ' + eventName + '?', 'The ' + formatLabel + ' takes place on ' + dateLabel + ' at ' + campus.name + ', Coimbatore. The start time will be announced separately.'],
  ['Tickets', 'Who can participate?', 'TechnoKreaticon brings together students, developers, designers and entrepreneurs across Tamil Nadu. Ask the coordinators about eligibility for your team.'],
  ['Hackathon Rules', 'How many rounds are there?', 'There is one ' + durationHours + '-hour coding round. Teams build, test and demonstrate their solutions during that round.'],
  ['Hackathon Rules', 'How are winners selected?', 'Judges consider originality, engineering quality, scalability, usability and business potential. They also assess how clearly your team presents the solution.'],
  ['Hackathon Rules', 'Do I need a team to register?', 'You can register your interest individually. Team sizes and the team formation process will be included in the final hackathon brief.'],
  ['Hackathon Rules', 'Can I use existing code or AI tools?', 'The final brief will list permitted tools and any restrictions on previous work. Keep a record of libraries, models and datasets you plan to use so you can credit them in your demo.'],
  ['Hackathon Rules', 'What should I bring to the hackathon?', 'Plan to bring a laptop, charger and any adapters you need for a demo. Check the final brief for software and equipment requirements.'],
  ['Venue', 'Where is the campus?', 'PPG Institute of Technology is on Rathnagiri Road in Saravanampatti, Coimbatore. Open Venue for the campus map and directions.'],
  ['Venue', 'Who can I contact about accessibility?', 'Use the General inquiry option under Contact. Mention the sessions you want to attend and the access arrangements you need.'],
  ['Travel', 'How do I find directions to the institute?', 'Choose Get directions under Venue to open the campus in Google Maps. Set your starting point and choose your preferred travel mode.'],
  ['Travel', 'Is transport or accommodation included?', 'No shuttle or accommodation arrangements have been announced. Check with the organisers before making travel plans.'],
]
