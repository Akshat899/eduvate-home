// Dummy catalogue: instructor names and numbers are placeholders.
const P = ['#14213D', '#1E6B52', '#8A4B08', '#3B4F8C', '#6B2D5C'];
const R = [
 ['Prime Persona: Executive Growth Series','Leadership','Intermediate',4999,12,6,'Dr. Meera Kapoor',4.8,1240,'Build presence, decision-making and team leadership with frameworks working managers use every week.',[
  ['What is the Eisenhower Matrix?','A 2×2 grid that sorts tasks by urgency and importance: do, schedule, delegate or delete.'],
  ['What does SMART stand for in goal setting?','Specific, Measurable, Achievable, Relevant, Time-bound.'],
  ['How do leading and managing differ?','Leaders set direction and inspire people; managers organise resources to deliver a plan.'],
  ['What is active listening?','Giving full attention, reflecting back what you heard, and asking questions before you reply.']]],
 ['AI for Strategic Management Excellence','AI & Management','Intermediate',5999,10,5,'Prof. Arjun Rao',4.7,980,'Understand what AI can and cannot do, and how to turn it into strategy, budgets and measurable results.',[
  ['What is machine learning?','Systems that learn patterns from data to make predictions, instead of following hand-written rules.'],
  ['What is a KPI?','A key performance indicator: a measurable value that shows progress toward a business goal.'],
  ['Why does data quality matter for AI?','Models learn from their inputs, so biased or incomplete data produces unreliable output.'],
  ['What is automation bias?','Trusting an automated system’s output without checking it.']]],
 ['A Managerial Approach to AI for Agri Visionaries','Agriculture & AI','Beginner',3999,8,4,'Dr. Sunita Verma',4.6,610,'A practical introduction to using data and AI to plan inputs, forecast yields and manage farm operations.',[
  ['What is precision agriculture?','Using sensors, GPS and data to apply water, seed and fertiliser only where they are needed.'],
  ['What is NDVI?','Normalised Difference Vegetation Index: a score from satellite or drone images showing how green and healthy vegetation is.'],
  ['How can satellite imagery help farmers?','It shows crop health and moisture patterns across a whole field, so problems are caught early.'],
  ['What is yield prediction?','Estimating harvest size from weather, soil and crop data, to plan storage and sales.']]],
 ['Entrepreneurship in Agri-Economy','Agriculture & Business','Beginner',3499,9,4,'Rohit Sharma',4.5,530,'Turn farm produce into a business: value addition, farmer groups, pricing and market access.',[
  ['What is value addition in agriculture?','Processing or packaging raw produce, such as turning tomatoes into puree, to earn a higher price.'],
  ['What is an FPO?','A Farmer Producer Organisation: farmers who pool resources to buy inputs and sell produce together.'],
  ['What does the business model canvas describe?','Nine blocks: customers, value, channels, relationships, revenue, resources, activities, partners and costs.'],
  ['What is MSP?','Minimum Support Price: the price at which the Government of India buys certain crops from farmers.']]],
 ['Understand Personal Finance for Smart Living','Finance','Beginner',1999,6,3,'CA Neha Gupta',4.9,2150,'Budgeting, saving and investing basics, explained simply and built around everyday Indian life.',[
  ['What is the 50/30/20 rule?','Spend 50% of income on needs, 30% on wants and 20% on savings and debt repayment.'],
  ['What is compound interest?','Interest earned on your original money and also on the interest already added.'],
  ['What is an emergency fund?','Savings that cover roughly three to six months of essential expenses.'],
  ['What is a SIP?','Systematic Investment Plan: investing a fixed amount in a mutual fund at regular intervals.']]],
 ['JEE Main Physics: Mechanics Foundations','Exam Prep','Intermediate',2499,20,14,'Er. Vikram Joshi',4.8,3400,'Core mechanics for JEE Main: laws of motion, work and energy, with problem-solving routines from Kota classrooms.',[
  ['State Newton’s second law.','Net force equals mass times acceleration: F = ma.'],
  ['What is the formula for kinetic energy?','KE = ½mv².'],
  ['What is the work-energy theorem?','The net work done on an object equals its change in kinetic energy.'],
  ['What is the unit of momentum?','kg·m/s. Momentum is mass multiplied by velocity.']]],
 ['NEET Biology: Cell and Genetics','Exam Prep','Intermediate',2499,18,12,'Dr. Anjali Mehta',4.7,2870,'Cell structure, cell division and Mendelian genetics, taught with diagrams and NEET-style practice.',[
  ['Which organelle is the powerhouse of the cell?','The mitochondrion, where most ATP is produced.'],
  ['What does DNA stand for?','Deoxyribonucleic acid.'],
  ['State Mendel’s law of segregation.','The two alleles for a trait separate when gametes form, so each gamete carries only one.'],
  ['Which phase of mitosis lines chromosomes up at the cell’s equator?','Metaphase.']]],
 ['Spoken English for Interviews','Language',"Beginner",0,10,5,'Priya Nair',4.6,4100,'Speak clearly and confidently in interviews: introductions, answering with structure, and fixing common mistakes.',[
  ['How do you answer “Tell me about yourself”?','Give a short summary: your current role or studies, key strengths, and why you want this job.'],
  ['What does the STAR method stand for?','Situation, Task, Action, Result.'],
  ['Fix: “I am having 5 years experience.”','Say “I have five years of experience.” Verbs like have are not used in the continuous form.'],
  ['What is a polite way to ask someone to repeat?','“Could you please repeat that?” or “Sorry, could you say that once more?”']]],
['Python Programming Basics','Technology','Beginner',2999,16,9,'Rahul Menon',4.7,2640,'Write your first programs: variables, loops, functions and data structures, with small projects after every module.',[
  ['What does len() return?','The number of items in a sequence, such as the characters in a string or the elements in a list.'],
  ['How do lists differ from tuples?','Lists are mutable and can change after creation; tuples are immutable.'],
  ['What is a function?','A reusable block of code, defined with def, that can take inputs and return a value.'],
  ['What does a for loop do?','Repeats a block of code once for each item in a sequence.']]],
 ['Digital Marketing Essentials','Marketing','Beginner',2799,14,7,'Ishita Bansal',4.5,1890,'Learn search, social and email marketing, and how to measure what works before you spend on ads.',[
  ['What does SEO stand for?','Search Engine Optimisation: improving a site so it ranks higher in search results.'],
  ['What is CTR?','Click-through rate: clicks divided by impressions, shown as a percentage.'],
  ['What is a conversion?','A visitor completing a goal action, such as buying, signing up or filling a form.'],
  ['What is A/B testing?','Comparing two versions of a page or ad to see which performs better.']]],
 ['Class 10 Maths: Algebra','School','Beginner',1499,15,8,'Deepak Saini',4.8,3120,'Quadratic equations and arithmetic progressions for Class 10, with worked examples and board-style practice.',[
  ['What is the quadratic formula?','x = (−b ± √(b² − 4ac)) ÷ 2a, for an equation ax² + bx + c = 0.'],
  ['What does the discriminant tell you?','b² − 4ac: positive gives two real roots, zero gives one repeated root, negative gives no real roots.'],
  ['What is the nth term of an AP?','aₙ = a + (n − 1)d.'],
  ['What is the sum of the first n terms of an AP?','Sₙ = n ÷ 2 × [2a + (n − 1)d].']]],
 ['Data Analysis with Excel','Technology','Intermediate',3299,12,6,'Karan Malhotra',4.6,1420,'Clean, summarise and chart real data using lookups, PivotTables and the formulas analysts use daily.',[
  ['What does VLOOKUP do?','Finds a value in the first column of a table and returns a value from another column in the same row.'],
  ['What is a PivotTable?','A tool that summarises large data sets by grouping and aggregating rows and columns.'],
  ['What does the $ sign do in a cell reference?','It locks the row or column, so the reference does not change when the formula is copied.'],
  ['Which function counts cells that meet a condition?','COUNTIF.']]],
];
export const COLORS = P;
export const SEED = R.map((r, i) => ({ id: i + 1, title: r[0], category: r[1], level: r[2], price: r[3], lessons: r[4], hours: r[5],
  instructor: r[6], rating: r[7], students: r[8], desc: r[9], cards: r[10], color: P[i % 5], status: 'published', owner: 'Eduvate' }));
