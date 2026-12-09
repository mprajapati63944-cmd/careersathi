// ===== Career quiz content: questions and job roles =====
// Edit this file to change questions, roles, skills or tips.

// The six things the quiz measures
const DIMENSIONS = {
  tech: 'building with technology',
  analysis: 'working with data and logic',
  people: 'working with people',
  creative: 'creative work',
  business: 'business and sales',
  detail: 'accurate, organised work'
};

// Each answer adds points to the dimensions above.
// The first question is special: it records the degree stream.
const QUESTIONS = [
  { text: 'What is your degree stream?', options: [
    { label: 'Engineering / IT / Computer Science', stream: 'eng' },
    { label: 'Commerce / Accounting', stream: 'commerce' },
    { label: 'Science / Maths / Statistics', stream: 'science' },
    { label: 'Arts / Humanities / Languages', stream: 'arts' },
    { label: 'Management / BBA / MBA', stream: 'mgmt' },
    { label: 'Something else', stream: 'other' }
  ]},
  { text: 'Which kind of work would you enjoy most?', options: [
    { label: 'Building or fixing software', add: { tech: 3 } },
    { label: 'Finding patterns in numbers', add: { analysis: 3 } },
    { label: 'Talking to and helping people', add: { people: 3 } },
    { label: 'Designing or writing something creative', add: { creative: 3 } },
    { label: 'Planning, selling or growing a business', add: { business: 3 } },
    { label: 'Keeping records correct and organised', add: { detail: 3 } }
  ]},
  { text: 'Which subject did you like most in college?', options: [
    { label: 'Computers / programming', add: { tech: 2, analysis: 1 } },
    { label: 'Maths / statistics', add: { analysis: 3 } },
    { label: 'Languages / communication', add: { people: 2, creative: 1 } },
    { label: 'Art / design', add: { creative: 3 } },
    { label: 'Economics / business', add: { business: 3 } },
    { label: 'Accounts / commerce', add: { detail: 2, business: 1 } }
  ]},
  { text: 'How do you like to work?', options: [
    { label: 'Alone, with deep focus', add: { tech: 1, analysis: 1, detail: 1 } },
    { label: 'In a small team', add: { people: 2 } },
    { label: 'Meeting new people every day', add: { people: 2, business: 1 } },
    { label: 'A mix of both', add: { people: 1, analysis: 1 } }
  ]},
  { text: 'When you face a problem, what do you do first?', options: [
    { label: 'Look at the facts and numbers', add: { analysis: 2 } },
    { label: 'Try different creative ideas', add: { creative: 2 } },
    { label: 'Break it into logical steps', add: { tech: 2 } },
    { label: 'Talk to people and ask for views', add: { people: 2 } },
    { label: 'Follow a clear checklist', add: { detail: 2 } }
  ]},
  { text: 'How comfortable are you with computers?', options: [
    { label: 'I enjoy coding', add: { tech: 3 } },
    { label: 'I am good with Excel and tools', add: { analysis: 1, detail: 1 } },
    { label: 'I only know the basics', add: {} }
  ]},
  { text: 'How do you feel about talking to people all day?', options: [
    { label: 'I love it', add: { people: 2, business: 1 } },
    { label: 'It is okay in small amounts', add: { people: 1 } },
    { label: 'I prefer writing to talking', add: { creative: 1, detail: 1 } }
  ]},
  { text: 'What matters most in your first job?', options: [
    { label: 'Learning new skills', add: { tech: 1, analysis: 1 } },
    { label: 'A stable income', add: { detail: 1 } },
    { label: 'Fast growth and earning potential', add: { business: 2 } },
    { label: 'Creative freedom', add: { creative: 2 } },
    { label: 'Helping people', add: { people: 2 } }
  ]},
  { text: 'How do you feel about sales targets?', options: [
    { label: 'I am comfortable with them', add: { business: 2, people: 1 } },
    { label: 'I would rather avoid them', add: { detail: 1, analysis: 1 } }
  ]}
];

// dims: how much each role needs each skill area (0 to 3)
// streams: degrees that usually fit (or 'all')
const ROLES = [
  { name: 'Software Developer', dims: { tech: 3, analysis: 2 }, streams: ['eng', 'science'],
    summary: 'Builds websites, apps and software products.',
    skills: ['One language such as Python, Java or JavaScript', 'Data structures and problem solving', 'Git and GitHub', 'SQL and databases', '2-3 real projects'],
    steps: ['Pick one language and build a small project every month', 'Put your projects on GitHub', 'Practise coding questions regularly'] },
  { name: 'Data Analyst', dims: { analysis: 3, tech: 1, detail: 1 }, streams: ['eng', 'commerce', 'science', 'mgmt'],
    summary: 'Turns data into charts and insights that help a business decide.',
    skills: ['Excel', 'SQL', 'Power BI or Tableau', 'Basic statistics', 'A portfolio with 2-3 data projects'],
    steps: ['Learn Excel and SQL first', 'Analyse a public dataset and share your findings', 'Add a dashboard project to your resume'] },
  { name: 'Business Analyst', dims: { analysis: 2, business: 2, people: 1 }, streams: ['eng', 'mgmt', 'commerce'],
    summary: 'Understands what a business needs and helps teams build the right solution.',
    skills: ['Excel and SQL basics', 'Writing clear requirements', 'Process mapping', 'Presentation and communication'],
    steps: ['Practise explaining a problem and solution in simple words', 'Learn basic SQL and Excel', 'Study how one company works and write a short case note'] },
  { name: 'Digital Marketing Executive', dims: { creative: 2, business: 2, people: 1 }, streams: ['arts', 'commerce', 'mgmt', 'other'],
    summary: 'Promotes a brand online through search, social media, ads and content.',
    skills: ['SEO basics', 'Social media management', 'Google Ads and Meta Ads basics', 'Content writing', 'Google Analytics'],
    steps: ['Run a small page or blog to practise', 'Do free beginner courses from Google and Meta', 'Show results from your own practice campaigns'] },
  { name: 'Content Writer', dims: { creative: 3, people: 1 }, streams: ['arts', 'mgmt', 'other'],
    summary: 'Writes articles, website text, social posts and marketing copy.',
    skills: ['Clear, error-free writing', 'SEO writing basics', 'Research', 'Editing your own work'],
    steps: ['Write 5 sample pieces on topics you like', 'Publish them on a blog or LinkedIn', 'Apply for internships with your samples'] },
  { name: 'UI/UX Designer', dims: { creative: 3, tech: 1, people: 1 }, streams: ['eng', 'arts', 'other'],
    summary: 'Designs how apps and websites look and how easy they are to use.',
    skills: ['Figma', 'Design principles', 'User research basics', 'A portfolio with 3 case studies'],
    steps: ['Redesign one screen of an app you use', 'Explain your design choices in a short case study', 'Build a simple online portfolio'] },
  { name: 'HR Executive / Recruiter', dims: { people: 3, detail: 1 }, streams: ['mgmt', 'arts', 'commerce'],
    summary: 'Hires people, supports employees and keeps HR processes running.',
    skills: ['Clear communication', 'Screening and interviewing basics', 'Excel and HR tools', 'Basic labour-law awareness'],
    steps: ['Learn how recruitment steps work', 'Practise screening sample resumes', 'Apply for HR internships or recruiter trainee roles'] },
  { name: 'Customer Support / Success Executive', dims: { people: 3, detail: 1 }, streams: ['all'],
    summary: 'Helps customers solve problems and keeps them happy with a product.',
    skills: ['Clear spoken and written English', 'Patience and problem solving', 'CRM and ticketing tools', 'Typing speed'],
    steps: ['Practise explaining things simply', 'Learn a free helpdesk tool', 'Apply to support roles at product companies'] },
  { name: 'Sales / Business Development Executive', dims: { business: 3, people: 3 }, streams: ['all'],
    summary: 'Finds customers, explains the product and closes deals.',
    skills: ['Communication and persuasion', 'Negotiation basics', 'CRM tools', 'Product and market knowledge'],
    steps: ['Practise a 1-minute pitch for any product', 'Learn how a sales funnel works', 'Start with an inside-sales or BDE trainee role'] },
  { name: 'Accounts / Finance Executive', dims: { detail: 3, analysis: 1 }, streams: ['commerce', 'mgmt'],
    summary: 'Maintains accounts, handles invoices and taxes, and prepares financial reports.',
    skills: ['Tally', 'Excel', 'GST basics', 'Accounting principles'],
    steps: ['Get a certificate in Tally and GST', 'Practise bookkeeping with sample data', 'Apply for accounts assistant or trainee roles'] },
  { name: 'Operations Executive', dims: { detail: 2, business: 1, people: 1 }, streams: ['mgmt', 'commerce', 'eng'],
    summary: 'Keeps day-to-day work, orders, vendors and delivery running smoothly.',
    skills: ['Excel', 'Process planning', 'Vendor and team coordination', 'Problem solving under time pressure'],
    steps: ['Learn how a supply chain works', 'Get good at Excel reports', 'Apply to operations trainee roles in e-commerce or logistics'] },
  { name: 'Software Tester (QA)', dims: { tech: 2, detail: 3 }, streams: ['eng', 'science'],
    summary: 'Tests software to find bugs before customers do.',
    skills: ['Testing basics and test cases', 'Bug reporting', 'SQL basics', 'Selenium or similar tools'],
    steps: ['Learn manual testing first', 'Test a free app and write bug reports', 'Add basic automation later'] },
  { name: 'IT Support Engineer', dims: { tech: 2, detail: 2, people: 1 }, streams: ['eng', 'science'],
    summary: 'Fixes computer, network and software problems for a company.',
    skills: ['Windows and Linux basics', 'Networking basics', 'Troubleshooting', 'Ticketing tools'],
    steps: ['Practise setting up and fixing a home network', 'Do an entry-level IT certification', 'Apply for helpdesk or desktop support roles'] },
  { name: 'Trainer / Teaching Associate', dims: { people: 3, creative: 1 }, streams: ['arts', 'science', 'mgmt', 'other'],
    summary: 'Teaches or trains students and employees.',
    skills: ['Explaining ideas simply', 'Presentation skills', 'Subject knowledge', 'Making simple learning material'],
    steps: ['Record yourself teaching one topic', 'Offer free sessions to juniors', 'Apply to ed-tech or training companies as an associate'] }
];