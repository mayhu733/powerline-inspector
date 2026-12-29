// Sample content. People, places, phone numbers, pole numbers and job details are made up.
// Rules, check items and safe distances come from research/RESEARCH.md.

const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
const NOW0 = Math.floor(Date.now() / (5 * MIN)) * 5 * MIN; // sample dates are set from the time the app opens
const ago = ms => NOW0 - ms;
const addMonths = (t, n) => { const d = new Date(t); d.setMonth(d.getMonth() + n); return +d; };

const ME = {
  name: 'Alex Moreno', role: 'Powerline technician', crew: 'Crew 14', number: 'T-2217',
  radio: 'Channel 3', firstAid: 'Yes', maxVolt: '230 kV'
};

const PEOPLE = {
  control: { name: 'Control center', role: 'Open 24 hours', phone: '(530) 555-0142' },
  dana: { name: 'Dana Ruiz', role: 'Shift supervisor', phone: '(530) 555-0118' },
  crew: { name: 'Crew 14', role: 'Your crew, 4 people' },
  priya: { name: 'Priya Shah', role: 'Tree work manager', phone: '(530) 555-0127' },
  tom: { name: 'Tom Becker', role: 'Safety officer', phone: '(530) 555-0163' }
};

const PARTS = ['Pole', 'Tower', 'Crossarm', 'Insulator', 'Wire', 'Connector', 'Guy wire', 'Trees', 'Equipment', 'Sign'];

const LEVELS = {
  urgent: { label: 'Urgent', help: 'Danger to people or power right now. Act now, within 24 hours.' },
  date: { label: 'Fix by date', help: 'Not a danger right now. Needs a repair date.' },
  low: { label: 'Low risk', help: 'Safe for now. Check again or repair when needed.' }
};

const FIXES = { fixed: 'Fixed', safe: 'Made safe for now', open: 'Not fixed' };
const REASONS = ['Not safe to reach', 'No access', 'View is blocked', 'Need another tool'];

// Reusable check items: id, part, text
const CHECK = {
  pole: ['Pole', 'Pole is straight, with no cracks, rot or burn marks'],
  soil: ['Pole', 'Soil at the base is firm and not washed away'],
  arm: ['Crossarm', 'Crossarm is not cracked, burnt or loose'],
  ins: ['Insulator', 'Insulators are not chipped, cracked or burnt'],
  wire: ['Wire', 'Wires have no broken strands, burns or uneven sag'],
  conn: ['Connector', 'Connectors and splices have no rust, cracks or burns'],
  guy: ['Guy wire', 'Guy wires are tight and not damaged'],
  trees: ['Trees', 'Trees are more than 4 feet from the main wires'],
  equip: ['Equipment', 'Transformer has no leaks, rust or burn marks'],
  legs: ['Tower', 'Tower legs and footings have no rust or damage'],
  bolts: ['Tower', 'No bolts or braces are missing or loose'],
  trees230: ['Trees', 'Trees are well clear of the wires. The minimum at 230 kV is 4.0 feet'],
  sign: ['Sign', 'High-voltage signs and the pole number can be read']
};

const JOBS = {
  j1: {
    title: 'Wire down across the road', level: 'urgent', found: ago(2 * HOUR + 15 * MIN), due: ago(2 * HOUR + 15 * MIN) + DAY,
    place: 'Cedar Ridge Road, mile 3', pole: 'Pole 110482', gps: '39.2514, -121.0127', by: 'dana',
    fix: ['Repair the broken wire', 'Replace the burnt insulator', 'Check the pole for burn marks'],
    facts: [['Voltage', '12 kV'], ['Height', '45 ft wood pole'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Cedar Ridge 1103'], ['Installed', '1998'], ['Fire area', 'Tier 3, extreme']],
    mad: ['5.1 to 15 kV', '2.14 ft'],
    checks: ['wire', 'ins', 'arm', 'pole', 'conn', 'trees'],
    notes: [['dana', ago(2 * HOUR), 'The road is closed at both ends. Treat the wire as live until the control center says it is off, and you have tested and grounded it.']],
    history: [['Luis Ortega', ago(410 * DAY), 'Yearly patrol', 'No problems found.'], ['Mei Tanaka', ago(1130 * DAY), '5-year inspection', 'Insulator had light burn marks. Set to check again.']]
  },
  j2: {
    title: 'Tree almost touching a 230 kV wire', level: 'urgent', found: ago(80 * MIN), due: ago(80 * MIN) + DAY,
    place: 'Miller Canyon access road', pole: 'Tower 27/114', gps: '39.3076, -120.9641', by: 'priya',
    fix: ['Tell the control center before you start', 'Measure the gap from the ground', 'Meet the tree crew at the gate'],
    facts: [['Voltage', '230 kV'], ['Height', '125 ft steel tower'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Miller to Colfax 2'], ['Installed', '1974'], ['Fire area', 'Tier 2, elevated']],
    mad: ['169.1 to 242 kV', '6.59 ft'],
    checks: ['trees230', 'wire', 'ins', 'legs', 'bolts', 'sign'],
    notes: [['priya', ago(70 * MIN), 'The control center knows about this tree. The tree crew has the gate key. Do not measure with a pole or tape near the wire.']],
    history: [['Alex Moreno', ago(330 * DAY), 'Yearly tree check', 'Oak tree growing toward the wire. Trimming asked for.'], ['Sam Whitlock', ago(690 * DAY), 'Yearly tree check', 'No problems found.']]
  },
  j5: {
    title: 'Leaning pole with a loose guy wire', level: 'date', found: addMonths(ago(6 * DAY), -12), due: ago(6 * DAY),
    place: 'Orchard Lane, behind number 220', pole: 'Pole 108731', gps: '39.2190, -121.0533', by: 'dana',
    fix: ['Tighten or replace the guy wire', 'Measure how far the pole leans', 'Check the soil at the base'],
    facts: [['Voltage', '12 kV'], ['Height', '40 ft wood pole'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Orchard 1101'], ['Installed', '1986'], ['Fire area', 'Tier 2, elevated']],
    mad: ['5.1 to 15 kV', '2.14 ft'],
    checks: ['pole', 'soil', 'guy', 'arm', 'wire'],
    notes: [['dana', ago(5 * DAY), 'This one is late because the gate was locked. The owner will be home after 9 AM.']],
    history: [['Mei Tanaka', addMonths(ago(6 * DAY), -12), '5-year inspection', 'Pole leans and one guy wire is loose. Repair needed within 12 months.']]
  },
  j4: {
    title: 'Planned 5-year inspection', level: 'date', found: ago(20 * DAY), due: ago(-12 * DAY),
    place: 'Pine Street, corner of 2nd', pole: 'Pole 112906', gps: '39.2338, -121.0402', by: 'dana',
    fix: ['Inspect every part of the pole', 'Take 2 photos of the whole pole', 'Check the transformer for leaks'],
    facts: [['Voltage', '12 kV'], ['Height', '45 ft wood pole'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Pine 1102'], ['Installed', '2009'], ['Fire area', 'None']],
    mad: ['5.1 to 15 kV', '2.14 ft'],
    checks: ['pole', 'soil', 'arm', 'ins', 'wire', 'conn', 'equip', 'trees'],
    notes: [],
    history: [['Sam Whitlock', ago(345 * DAY), 'Yearly patrol', 'No problems found.'], ['Luis Ortega', ago(1810 * DAY), '5-year inspection', 'Replaced a rusted connector.']]
  },
  j3: {
    title: 'Cracked insulator on the crossarm', level: 'date', found: ago(38 * DAY), due: addMonths(ago(38 * DAY), 6),
    place: 'Ridge View Drive, mile 1', pole: 'Pole 110977', gps: '39.2671, -121.0288', by: 'dana',
    fix: ['Replace the cracked insulator', 'Check the crossarm for burn marks', 'Check the tie wire'],
    facts: [['Voltage', '12 kV'], ['Height', '45 ft wood pole'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Cedar Ridge 1103'], ['Installed', '2001'], ['Fire area', 'Tier 3, extreme']],
    mad: ['5.1 to 15 kV', '2.14 ft'],
    checks: ['ins', 'arm', 'wire', 'conn', 'pole', 'trees'],
    notes: [['dana', ago(3 * DAY), 'New insulators are in truck 14, left side bin.']],
    history: [['Mei Tanaka', ago(38 * DAY), 'Yearly patrol', 'Crack seen on the middle insulator. Fire risk, so repair within 6 months.']]
  },
  j6: {
    title: 'Woodpecker holes near the top of the pole', level: 'low', found: ago(64 * DAY), due: null,
    place: 'Quarry Road, mile 5', pole: 'Pole 109344', gps: '39.1987, -121.0719', by: 'tom',
    fix: ['Measure the holes', 'Take close-up photos', 'Check if the pole sounds hollow'],
    facts: [['Voltage', '60 kV'], ['Height', '75 ft wood pole'], ['Wire', 'Aluminum with steel core'], ['Circuit', 'Quarry 60'], ['Installed', '1992'], ['Fire area', 'Tier 2, elevated']],
    mad: ['46.1 to 72.5 kV', '3.29 ft'],
    checks: ['pole', 'arm', 'ins', 'wire', 'sign'],
    notes: [],
    history: [['Sam Whitlock', ago(64 * DAY), 'Yearly patrol', 'Small holes, no cracks. Low risk.']]
  }
};

const ROUTINE = [
  ['brief', 'Crew talk is done', 'Dangers, work steps, special care, power shut-off, protective gear'],
  ['gloves', 'Rubber gloves are checked', 'Look for damage, then do an air test'],
  ['gear', 'Climbing and work belts are checked', 'Do not use damaged gear'],
  ['lift', 'Bucket truck controls are tested', 'Test before first use each day'],
  ['aid', 'Two people with first aid training are here', 'For crews of two or more'],
  ['radio', 'Radio is tested', 'Channel 3, control center answers'],
  ['save', 'Today\'s jobs are on this phone', 'So you can work with no signal']
];

const THREADS = {
  control: [['them', ago(110 * MIN), 'Cedar Ridge 1103 is off from switch 4471. Tell us when you are on site.'], ['me', ago(104 * MIN), 'On the way. About 20 minutes.'], ['them', ago(100 * MIN), 'Copy. Wait for our OK before you go near the wire.']],
  dana: [['them', ago(125 * MIN), 'Please take the wire down job first.'], ['me', ago(120 * MIN), 'OK, going now.'], ['them', ago(62 * MIN), 'The owner on Orchard Lane is home after 9 AM.']],
  crew: [['them', ago(170 * MIN), 'Luis: Truck 14 is loaded. Insulators are in the left bin.'], ['me', ago(168 * MIN), 'Thanks.']],
  priya: [['them', ago(75 * MIN), 'The tree crew is on the way to the Miller Canyon gate. They have the key.']],
  tom: [['them', ago(26 * HOUR), 'Hot and dry this week. Keep the water tank full.'], ['me', ago(25 * HOUR), 'Done.']]
};
const UNREAD = { control: 1, dana: 1, priya: 1 };

const DISTANCES = [
  ['5.1 to 15 kV', '2.14', '2.24'], ['15.1 to 36 kV', '2.53', '2.92'], ['46.1 to 72.5 kV', '3.29', '3.94'],
  ['72.6 to 121 kV', '3.71', '4.66'], ['121.1 to 145 kV', '4.27', '5.38'], ['145.1 to 169 kV', '4.79', '6.36'], ['169.1 to 242 kV', '6.59', '10.10']
];

const RULES = [
  ['Urgency levels and repair dates', 'California GO 95, Rule 18', 'https://ia.cpuc.ca.gov/gos/go95/go_95_rule_18.htm'],
  ['How often lines are inspected', 'California GO 165', 'https://docs.cpuc.ca.gov/PUBLISHED/GENERAL_ORDER/159182.htm'],
  ['Crew talk and safe distances', 'OSHA 1910.269', 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.269'],
  ['How to check a wood pole', 'OSHA 1910.269 Appendix D', 'https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.269AppD'],
  ['What to check, and photos', 'PG&E overhead guide TD-2305M-JA02', 'https://www.pge.com/assets/pge/docs/outages-and-safety/outage-preparedness-and-support/td-2305m-ja02-overhead-assessment.pdf'],
  ['Trees near 230 kV lines', 'NERC FAC-003-5', 'https://www.nerc.com/globalassets/standards/reliability-standards/fac/fac-003-5.pdf']
];
