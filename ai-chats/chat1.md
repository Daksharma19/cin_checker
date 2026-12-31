### User

So this project is for assignments given by company. So there is a company called FileShare which gave me an assignment. It's a very small assignment. We have to do[https://careers.filesure.in/a/f90c7146-11e0-4bb3-bd6d-53023480480f/jaDU_cHUDqgiqKJU1lucFg-lwSXxcGyYh2pRLs768m8](https://careers.filesure.in/a/f90c7146-11e0-4bb3-bd6d-53023480480f/jaDU_cHUDqgiqKJU1lucFg-lwSXxcGyYh2pRLs768m8)So I have attached the link to the details of the assignment. Open my page button and read the assignment requirements properly. First I will understand it. And then we will move forward

### Assistant

I’ve read the complete assignment. It's from **FileSure**, and technically, it's a relatively small project. However, their evaluation criteria are interesting.

# 1. What do we have to build?

A **CIN & LLPIN Checker** web application.

**Deadline:** 1 January 2027, 11:59 PM IST**Expected development time:** 3 hours

Users should be able to paste multiple company identification numbers, one per line.

### Example input

```
L17110MH1973PLC019786
U62013MH2023PTC411571
AAA-1234
INVALID123
```

### Expected output

Property | Example result
--- | ---
Validity | Valid
Entity | Company
Listing status | Listed
State | Maharashtra
Incorporation year | 1973
Company type | Public Limited

For invalid inputs, we must explain **exactly what's wrong**, instead of simply displaying "Invalid CIN."

# 2. How will they evaluate us?

Criteria | Marks
--- | ---
**AI Steering** | **35**
System Architecture | 20
Functionality | 20
Presentation | 15
Design | 10
**Total** | **100**

The most important observation here is that **35% of the marks depend on how you use AI.**

They explicitly encourage using ChatGPT, Claude, Cursor, Copilot, etc.

They want to see how you:

- Break down problems.
- Provide context to AI.
- Question AI-generated solutions.
- Identify and correct mistakes.
- Make independent technical decisions.

# 3. Design requirements

The application should look professional enough to be deployed on FileSure's actual website.

Their target audience includes CAs, lawyers and business owners.

They will check:

- Mobile and desktop responsiveness.
- Typography, colours and spacing.
- Ease of use without instructions.
- Empty inputs and incorrect inputs.
- Very large inputs.
- Tricky identification numbers.

# 4. Mandatory deliverables

Deliverable | Requirement
--- | ---
Live website | Publicly accessible without login
GitHub repository | Public repository with complete code
AI conversations | Unedited chat sharing links and Markdown exports inside ai-chats/
Demonstration video | Approximately 5 minutes, maximum 10 minutes

**Without the AI conversations and video, they won't review the submission.**

They also explicitly prohibit AI-generated conversation reconstructions and video scripts.

One privacy consideration is that this conversation contains your personal application link. We should resolve how to share it safely before publishing the chat.

# 5. What should the video cover?

With your camera on and screen shared:

- Demonstrate the application.
- Explain how input becomes output.
- Explain architectural decisions.
- Discuss alternatives you rejected.
- Show how you guided AI.
- Demonstrate a genuine AI mistake and how you corrected it.

# 6. Next interview round

If shortlisted, you'll have a **30-minute live interview** where they ask you to modify your application using AI while explaining your approach.

# 7. My initial understanding

They haven't explicitly requested:

- Backend development.
- Database integration.
- Authentication.
- MCA API integration.
- Real-time company registration verification.

The assignment appears focused on **format validation and decoding information embedded in identification numbers**.

However, we need to research the official formats, particularly LLPIN, because some requested information may not be encoded in the identifier itself.

**My recommendation:** Before writing any code, we should understand the CIN and LLPIN formats thoroughly, identify edge cases, and then discuss architecture and UI.

I haven't started any implementation yet.

### User

Yes, go ahead. Let's understand the formattings of different numbers, especially CIN LLPIN

### Assistant

Let's understand both identifiers from scratch, because their structures are quite different.

# 1. CIN — Corporate Identity Number

A CIN is a **21-character alphanumeric identifier** assigned to Indian companies.

Let's take the example FileSure provided, which belongs to Reliance Industries.

### L17110MH1973PLC019786

L | 17110 | MH | 1973 | PLC | 019786
--- | --- | --- | --- | --- | ---
Listing | Industry | State | Year | Company type | Registration
1 | 5 | 2 | 4 | 3 | 6

Each section has a specific meaning.

## A. Listing status — 1 character

Code | Meaning
--- | ---
L | Listed
U | Unlisted

An important distinction is that a public limited company can also be unlisted.

## B. Industry code — 5 digits

Represents the company's economic activity using an industry classification code.

For our example, 17110 is the industry code.

FileSure hasn't explicitly requested industry decoding, but we could consider it an additional feature.

## C. State code — 2 characters

Represents the registered state or union territory.

Code | State
--- | ---
MH | Maharashtra
UP | Uttar Pradesh
DL | Delhi
KA | Karnataka
HR | Haryana
GJ | Gujarat
TN | Tamil Nadu
WB | West Bengal

We will need a comprehensive mapping, including historical codes.

## D. Incorporation year — 4 digits

1973 represents the year the company was incorporated.

Possible validation errors include:

- 20A5 — Contains a non-numeric character.
- 2030 — Future incorporation year.
- 0000 — Invalid year.

## E. Company type — 3 characters

This is slightly more interesting because there are multiple categories.

Code | Company type
--- | ---
PLC | Public Limited Company
PTC | Private Limited Company
OPC | One Person Company
GOI | Central Government Company
SGC | State Government Company
NPL | Not-for-Profit Company
FTC | Private subsidiary of a foreign company
GAP | General Association Public
GAT | General Association Private
ULL | Public Company with Unlimited Liability

These are examples, and we'll need to verify the complete mapping before implementation.

## F. Registration number — 6 digits

019786 is the registration number assigned by the Registrar of Companies (RoC).

We must preserve leading zeros, so we should store this as a string.

# 2. LLPIN — Limited Liability Partnership Identification Number

An LLPIN is much simpler.

### AAA-1234

AAA | - | 1234
--- | --- | ---
Alphabetic series | Separator | Numeric sequence
3 characters | 1 character | 4 digits

It consists of three letters, a hyphen and four digits.

Examples of structurally valid LLPINs:

```
AAA-1234
AAB-0001
ABC-9876
AAV-4567
```

### Here's the catch

Unlike CIN, LLPIN doesn't encode the state, incorporation year or company classification in separate fields. Those details require registry data.

This is an important ambiguity in FileSure's assignment.

# 3. What can we actually extract?

Information | CIN | LLPIN
--- | --- | ---
Format validity | ✅ | ✅
Entity type | ✅ | ✅
Listing status | ✅ | Not applicable
State | ✅ | Requires lookup
Incorporation year | ✅ | Requires lookup
Company type | ✅ | LLP
Industry code | ✅ | Requires lookup
Actual registration existence | Requires lookup | Requires lookup

# 4. How basic validation works

Technically, both structures can initially be checked using regular expressions.

**CIN**

```
^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$
```

**LLPIN**

```
^[A-Z]{3}-[0-9]{4}$
```

However, relying exclusively on regex would be a mistake.

Consider this example:

```
U12345ZZ2099XYZ123456
```

It passes the CIN regex, but contains three problems.

- ZZ — Unrecognised state code.
- 2099 — Future incorporation year.
- XYZ — Unrecognised company type.

Our application should identify all three problems individually, subject to verified code mappings.

# 5. Three levels of validation

I would separate validation into three levels.

Level | Responsibility | Database required
--- | --- | ---
Structural | Length, characters, positions, hyphen | No
Semantic | State codes, year, company types | No, static mappings suffice
Registry | Whether the company actually exists | Yes, or external API

**My recommendation is to implement the first two levels thoroughly** and clearly distinguish format validity from verified registration.

Before deciding on the third level, we should investigate whether reliable MCA data is freely accessible and whether adding it would genuinely improve this assignment.

The biggest challenge here is handling edge cases accurately without incorrectly rejecting legitimate identifiers.

### User

So as the user is entering many inputs, it can be CIN or LLPIN. So how do we pass and understand that we have to pass through CIN validation check or LLPIN validation check

### Assistant

We need an **identifier detection layer** before the actual validation.

Since users can enter mixed inputs, we process each line independently.

### 1. Input

```
L17110MH1973PLC019786
AAA-1234
U12345UP2025PTC123456
ABC-12
XYZ
```

### 2. Processing flow

```

```

### 3. How do we detect the type?

We should use **partial pattern matching** because even invalid identifiers need meaningful error messages.

Input | Detected type | Reason
--- | --- | ---
L17110MH1973PLC019786 | CIN | 21 characters
AAA-1234 | LLPIN | Three letters and hyphen
AAA-123 | LLPIN | Missing one digit
AAA1234 | LLPIN | Missing hyphen
U12345UP2025PTC12345 | CIN | CIN-like structure
X12345UP2025PTC123456 | CIN | Incorrect listing character
Hello | Unknown | Insufficient evidence

### 4. Example implementation

```
function detectType(value: string) {
    const input = value.trim().toUpperCase();

    if (/^[A-Z]{3}-/.test(input) ||
        /^[A-Z]{3}\d{4}$/.test(input)) {
        return "LLPIN";
    }

    if (input.length === 21 ||
        /^[A-Z]\d{5}[A-Z]{2}/.test(input)) {
        return "CIN";
    }

    return "UNKNOWN";
}
```

This is a starting heuristic that we can refine with test cases.

### 5. Why not use the complete regex for detection?

Suppose someone enters AAA-123.

A strict regex would reject it immediately, resulting in:

❌ Unknown identifier.

Our approach allows us to return:

✅ LLPIN detected. Expected 4 digits after the hyphen, received 3.

**Detection determines what the user probably intended to enter. Validation determines whether they entered it correctly.**

Keeping these responsibilities separate also improves our system architecture and maintainability.

### User

First thing, how does this regex for CIN and LPIN in test is working? Secondly, what text tag is best for using this? Because we have to develop a full web page for this. So what is the best text tag we can go with? And something I can explain as well easily

### Assistant

## 1. How does regex work?

Regex (Regular Expression) is simply a pattern used to check whether a string follows certain rules.

In JavaScript, .test() returns true or false.

```
const pattern = /^[A-Z]{3}$/;

pattern.test("ABC");  // true
pattern.test("AB1");  // false
pattern.test("ABCD"); // false
```

### LLPIN Regex

```
/^[A-Z]{3}-[0-9]{4}$/
```

Let's break it down using AAA-1234.

Expression | Meaning | Matches
--- | --- | ---
^ | Start of string | 
[A-Z] | Any uppercase alphabet | A
{3} | Exactly three occurrences | AAA
- | Literal hyphen | -
[0-9] | Any digit | 1
{4} | Exactly four occurrences | 1234
$ | End of string | 

```
regex.test("AAA-1234"); // true
regex.test("AAA-123");  // false
regex.test("AA1-1234"); // false
```

### CIN Regex

```
/^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/
```

Expression | Meaning | Example
--- | --- | ---
^ | Start | 
[LU] | Either L or U | L
\d{5} | Five digits | 17110
[A-Z]{2} | Two alphabets | MH
\d{4} | Four digits | 1973
[A-Z]{3} | Three alphabets | PLC
\d{6} | Six digits | 019786
$ | End | 

Here, \d is shorthand for [0-9].

### What about our detection regex?

```
/^[A-Z]{3}-/.test(input)
```

Notice there is no $ at the end. This means we only check the beginning of the string.

```
"AAA-1234"  // true
"AAA-12"    // true
"AAA-XYZ"   // true
"AAA-"      // true
```

That's intentional because we're detecting the probable identifier type before validating it.

## 2. Which tech stack should we use?

Considering your existing experience, the assignment complexity and the live interview round, I would recommend:

Component | Technology
--- | ---
Frontend | React
Language | TypeScript
Build tool | Vite
Styling | Tailwind CSS
Icons | Lucide React
Testing | Vitest
Deployment | Vercel
Backend | Not required initially
Database | Not required initially

### Why this stack?

- **React:** Reusable components and easy management of dynamic results.
- **TypeScript:** Clearly defined input, validation and result structures.
- **Vite:** Simple setup with minimal configuration.
- **Tailwind:** Faster responsive UI development.
- **Vitest:** Automated testing of validation rules and edge cases.

I wouldn't introduce Next.js, Express, Redux or a database at this stage. They would add unnecessary complexity for the current requirements.

## 3. Proposed project structure

```
src/
├── components/
│   ├── InputPanel.tsx
│   ├── ResultsTable.tsx
│   ├── Summary.tsx
│   └── ErrorMessage.tsx
│
├── validators/
│   ├── detectType.ts
│   ├── validateCIN.ts
│   ├── validateLLPIN.ts
│   └── processInput.ts
│
├── data/
│   ├── stateCodes.ts
│   └── companyTypes.ts
│
├── types/
│   └── identifier.ts
│
├── tests/
│   ├── cin.test.ts
│   └── llpin.test.ts
│
└── App.tsx
```

For the actual HTML input element, we'll use a <textarea> since users need to paste multiple lines.

## 4. Architecture

```

```

Everything runs locally in the browser. No server calls, no database queries, and no user-entered identifiers need to leave the browser.

**The architectural decision I particularly like is keeping the validation logic completely independent of React.** This makes it easy to test, reuse, explain and modify during your live interview.

Since system architecture carries 20 marks, this separation is worth doing properly.

### User

It's been lot of time I have not done React, Tailwind, JavaScript and all. But I have been working on Python related stuff. So I am thinking to go with Python and Flask. If you think that is a good option because that would be much easier for me to answer now because I don't have to revise things again. I have idea. It's on my mind. Also do you think system architecture, functionality, presentation, these are better in Python or in the stack you have recommended?

### Assistant

Honestly, considering your current familiarity with Python and the upcoming live interview, **I would recommend going with Flask.**

There is no requirement to use React, and FileSure hasn't allocated marks based on the technology used.

## 1. Comparing both approaches

Criteria | React + TypeScript | Python + Flask
--- | --- | ---
System architecture (20) | Excellent | Excellent
Functionality (20) | Excellent | Excellent
Presentation (15) | Good for you | Better for you
Design (10) | Excellent | Excellent
AI steering (35) | Equal potential | Equal potential
Deployment | Easier | Slightly more involved
Processing speed | Client-side, no network delay | Requires server request
Data privacy | Local processing | Inputs sent to server
Your current familiarity | Needs revision | High
Live interview modifications | Relatively harder | Easier

**Python doesn't inherently reduce your marks in any category.** The quality of implementation matters.

## 2. My recommended stack now

Component | Technology
--- | ---
Backend | Python + Flask
Frontend | HTML + CSS
Template engine | Jinja2
Interactivity | Minimal vanilla JavaScript
Validation | Python re module
Testing | Pytest
Deployment | Render or another Flask-compatible host

We can build a modern, professional-looking website using ordinary HTML and CSS. React isn't necessary for good design.

## 3. Proposed architecture

```

```

### Folder structure

```
cin-checker/
├── app.py
├── services/
│   └── processor.py
├── validators/
│   ├── detector.py
│   ├── cin.py
│   └── llpin.py
├── data/
│   ├── states.json
│   └── company_types.json
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
├── tests/
├── ai-chats/
├── requirements.txt
└── README.md
```

## 4. One architectural concern

An interviewer might ask you:

**"Why did you introduce a backend when everything could be validated in the browser?"**

That's a legitimate question because this assignment can be completed entirely client-side.

Your reasoning should cover:

- Python is your strongest current language.
- Validation rules are independently testable.
- The validation engine can later be reused as an API.
- Future MCA registry integration could be handled server-side.
- You understand the trade-offs of network latency and server-side processing.

## 5. My final recommendation

Go with **Flask + Jinja2 + HTML + CSS + minimal JavaScript**.

We should focus on four things:

- Clean, modular Python architecture.
- Comprehensive validation and automated testing.
- Premium, responsive UI.
- Code you genuinely understand and can modify independently.

You have a three-hour assignment followed by a potential 30-minute live coding interview. Spending time relearning React when you're already comfortable with Python doesn't make much sense for this assignment.

### User

So you are saying if I use Python, I have to do the validation at the server side only. But if I am using React and all, the validation can happen on the browser as well

### Assistant

Yes, exactly, with one small clarification. It's **JavaScript that enables browser-side validation**, and React is optional.

## 1. Python + Flask (Server-side)

```

```

- Requires a network request.
- Requires backend hosting.
- Inputs are transmitted to the server.
- Validation logic stays on the server.

## 2. React + JavaScript (Client-side)

```

```

- No network request for validation.
- No backend required.
- Inputs remain on the user's device.
- Works offline once everything is loaded.

## 3. Other possible approaches

Tech stack | Validation location
--- | ---
Python + Flask | Server
React + TypeScript | Browser
HTML + CSS + JavaScript | Browser
Flask + JavaScript | Either or both
Python + PyScript/Pyodide | Browser, with additional runtime overhead

**You could also use plain HTML, CSS and vanilla JavaScript without React.**

For this particular assignment, that's actually a very sensible option because:

- No complex state management is required.
- No backend is necessary.
- JavaScript regex is straightforward.
- Deployment is extremely simple.
- You only need to revise basic JavaScript.

From a purely architectural perspective, **client-side validation makes more sense for this assignment**, since all the required format validation can happen locally without any external dependencies.

### User

As system architecture and functionality has some marks. So I think client-side validation makes more sense for this assignment. So, I mean if it is required, I can go with React. That's not an issue. But the project should be the best

### Assistant

I agree with your reasoning. Since we want the strongest possible submission, I would choose **client-side validation with React and TypeScript**.

However, React itself won't earn us additional marks. Our architectural decisions will.

## Final tech stack

Technology | Purpose
--- | ---
React | Component-based UI
TypeScript | Type safety and structured results
Vite | Development and build tooling
Tailwind CSS | Responsive, professional design
Lucide React | Consistent icons
Vitest | Automated validation testing
Vercel | Deployment

No backend, database or external API initially.

## How we can maximise our score

### 1. System architecture — 20 marks

- Separate business logic from UI.
- Independent CIN and LLPIN validators.
- Centralised state and company-type mappings.
- Pure functions that can be tested independently.
- Client-side processing for privacy and performance.
- Architecture that can accommodate future registry integration.

### 2. Functionality — 20 marks

Beyond the basic requirements, I suggest:

Feature | Priority
--- | ---
Mixed CIN and LLPIN processing | Essential
Multiple errors per identifier | Essential
Individual field decoding | Essential
Lowercase and whitespace handling | Essential
Duplicate identification | High
Valid and invalid summary | High
Filter results | High
Export CSV | High
Sample input button | High
Visual CIN breakdown | High
Large input performance testing | High
Copy results | Medium

### 3. Design — 10 marks

We should aim for a professional financial SaaS interface that fits FileSure's existing brand.

- Clean typography and spacing.
- Responsive results table.
- Meaningful error messages.
- Colour-coded identifier breakdown.
- Accessible keyboard navigation.
- Proper empty and error states.

### 4. AI steering — 35 marks

This is where our approach matters most. We'll work incrementally, discuss decisions, verify assumptions and test generated code against difficult cases. You should understand every major decision.

### 5. Presentation — 15 marks

Throughout development, I'll explain the React and TypeScript concepts we actually use so you can comfortably demonstrate and modify the application yourself.

## Proposed development sequence

- **Research** — Verify identifier formats, mappings and exceptions.
- **Architecture** — Finalise data structures and validation flow.
- **UI/UX** — Design the interface before implementation.
- **Validation engine** — Implement and test business logic.
- **Frontend** — Integrate everything.
- **Quality assurance** — Test edge cases, responsiveness and performance.
- **Deployment and documentation.**

My recommendation is that we **finish the research first**, particularly historical state codes, uncommon company types, incorporation year limits and ambiguous inputs.

Those are likely to be the tricky cases in their automated evaluation.

### User

Okay, let's start with the project. So as AI sharing has the most of the marks. Divide this project into parts and don't go into many parts. But yeah. And I will just speak that or tell AI to do that way. You just tell me the way or the prompt or something, the way I should guide the AI. I mean from scratch. If an AI does not know what the project is, to the end project. We will be using React and not Python anywhere. So I think what you have recommended, you can just change as well. Use React for the UI and all. And for the backend probably Express backend. Also I will be using Bun because I'm more familiar with it. Or what do you think? I should use Bun or Node? Because it will be, it is mentioned right, it will be a part of file share probably in future

### Assistant

I would go with **Bun + React + TypeScript**, especially since you're already familiar with Bun.

One thing I would reconsider is introducing Express.

FileSure mentioned designing the application as if it were going live on their website tomorrow. That doesn't necessarily mean they will integrate your code into their existing infrastructure. We also don't know their internal tech stack.

A self-contained, reusable frontend with an independent validation engine would be easier to integrate into an existing product.

## 1. Final technology stack

Technology | Purpose
--- | ---
Bun | Package management and development tooling
React | User interface
TypeScript | Type safety
Vite | Build tooling
Tailwind CSS | Styling
Lucide React | Icons
Vitest | Automated testing
Vercel | Deployment

Vite supports Bun for project creation, and Vercel supports Bun through lockfile detection.

**No Express, no Python, no database.** We can introduce a backend later if a genuine requirement arises.

# 2. Divide the assignment into four phases

Phase | Focus | Estimated time
--- | --- | ---
1 | Research and architecture | 25 min
2 | Validation engine and testing | 45 min
3 | UI/UX and integration | 70 min
4 | Review, optimisation and deployment | 40 min

I would recommend maintaining a single dedicated development conversation so the AI retains context throughout.

Below is how I would guide the AI. Use these as talking points and adapt them based on the actual responses you receive.

# Phase 1 — Research and architecture

### Initial prompt

I have received a take-home assignment from FileSure, a business intelligence platform that provides information about Indian companies and LLPs.

I need to build a web application where users can paste multiple Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs), one per line.

For every identifier, the application should determine:

- Whether it is valid, with specific reasons if invalid.
- Whether it represents a company or LLP.
- Listed or unlisted status.
- State.
- Year of incorporation.
- Company type.

The target audience consists of chartered accountants, lawyers and business owners. The application should be professional enough to become part of FileSure's existing website.

The evaluation criteria are AI steering (35%), system architecture (20%), functionality (20%), presentation (15%) and design (10%).

I have decided to use React, TypeScript, Vite, Tailwind CSS and Bun. I prefer client-side processing for privacy, performance and simplicity.

Before writing any code, research the official CIN and LLPIN formats using reliable sources, preferably MCA and government documentation.

Identify all relevant codes, historical exceptions, ambiguous cases, validation constraints and information that cannot be extracted directly from these identifiers.

Then propose a maintainable architecture that separates validation logic from the presentation layer. Explain your decisions and challenge any assumptions I have made.

Keep the solution practical for a three-hour assignment. Do not start implementation yet.

### What you should review yourself

- Are the sources reliable?
- Has it assumed anything about LLPIN?
- How will it differentiate malformed identifiers?
- Is it introducing unnecessary dependencies?
- Can the validation engine work independently of React?

Discuss anything you genuinely disagree with before proceeding.

# Phase 2 — Validation engine and testing

### Prompt

Let's implement the validation engine first, independently of the UI.

Initialise the project using Bun, React, TypeScript and Vite.

I want the validation pipeline to handle input normalisation, identifier detection, structural validation, semantic validation and decoding separately.

My requirements are:

- Preserve the original input and line number.
- Handle mixed CIN and LLPIN entries.
- Handle lowercase characters and surrounding whitespace.
- Detect duplicate identifiers without silently removing them.
- Identify multiple validation errors in a single identifier wherever possible.
- Return specific, human-readable error messages.
- Distinguish format validity from actual company registration.
- Avoid making unsupported assumptions about missing information.

Keep the validation engine independent of React, using pure TypeScript functions and clearly defined types.

Write automated tests using Vitest covering valid, invalid, ambiguous, historical and boundary cases. Include realistic examples and large input batches.

Run the tests and explain any failures, assumptions and remaining limitations. Do not build the UI yet.

### What you should challenge

Try your own inputs, such as:

```
L17110MH1973PLC019786
l17110mh1973plc019786
AAA-1234
AAA1234
AAA-12
U12345ZZ2099XYZ123456
U12345UP2025PTC000001
ABC
123456789012345678901
```

Check whether the results make logical sense. Don't rely exclusively on tests generated by the same AI that wrote the implementation.

# Phase 3 — UI/UX and integration

### Prompt

Now let's build the user interface and integrate the existing validation engine.

First, inspect FileSure's public website at [https://filesure.in](https://filesure.in/) to understand its branding, typography, colour palette and visual language.

Design this application as a professional financial utility for CAs, lawyers and business owners.

I want a clean, modern and trustworthy interface that a first-time visitor can understand without instructions.

Include:

- A multiline input area with sample data and clear functionality.
- A prominent validation action.
- A summary of total, valid, invalid and duplicate entries.
- A structured results table with useful filters.
- A visual breakdown of individual CIN components.
- Specific inline validation errors.
- CSV export and copy functionality.
- Appropriate empty states and mobile layouts.

Prioritise usability and information hierarchy. Avoid unnecessary animations, excessive gradients, decorative elements and generic AI-generated dashboard styling.

Keep components reusable and avoid putting validation logic inside React components.

Before implementing, explain the proposed layout and user journey so I can review the design decisions.

Here, I would suggest you actively participate in the design. Review the actual interface, point out usability problems and request improvements based on what you see.

# Phase 4 — Critical review and deployment

### Prompt

Now act as a senior software engineer reviewing this project for a hiring assessment.

Review the implementation critically against the original assignment requirements.

Check for:

- Incorrect validation rules and false positives or negatives.
- Missing edge cases and historical identifier formats.
- Unnecessary complexity and duplicated code.
- Performance with 1,000 and 10,000 identifiers.
- Mobile responsiveness and accessibility.
- CSV export correctness and formula injection prevention.
- Privacy and unnecessary network requests.
- TypeScript errors, build errors and failing tests.

Test the actual application in a browser on desktop and mobile screen sizes.

Report findings by severity, with evidence and proposed fixes. Explain the trade-offs before making significant architectural changes.

Once reviewed, fix the confirmed issues, rerun the tests and production build, and prepare a professional README covering setup, architecture, validation methodology, sources, assumptions, limitations and future improvements.

Prepare the project for public GitHub submission and Vercel deployment.

# 3. How to genuinely score well in AI steering

The first prompt alone won't demonstrate strong AI steering. Your follow-up decisions will matter considerably.

Examples of useful questions throughout development:

- Why are we using this particular architecture?
- Can we simplify this without compromising maintainability?
- What happens if a valid identifier uses an older state code?
- What evidence supports this validation rule?
- Are we rejecting legitimate companies because of an assumption?
- How do we know the tests themselves are correct?
- Will this interface remain responsive with 10,000 entries?

Ask questions that arise from reviewing the actual work. Don't manufacture mistakes or disagreements for the assessment.

**One important submission detail:** FileSure requires every AI conversation used for this assignment, including planning conversations, in unedited Markdown format. This conversation contains your private candidate URL, so clarify with FileSure how to protect that link before publishing the transcript publicly.

My suggestion is to begin with **Phase 1 only**. Let the AI respond, understand its research, challenge its decisions where appropriate, and then proceed to implementation.

### User

Can you also create some designs? How the page should look and how it should work

### Assistant

I've created both desktop and mobile design concepts, taking inspiration from FileSure's actual website, particularly its purple accents, typography and subtle background patterns.

## How the application should work

### 1. Initial screen

- Empty multiline input with line numbers.
- **Try sample data** for first-time visitors.
- Dynamic button showing the number of entries.
- Format guide explaining CIN and LLPIN structures.
- Results remain hidden until validation.

### 2. After validation

The results appear below the input, with clickable filters.

Filter | Behaviour
--- | ---
All | Show every entry
Valid | Show successfully validated entries
Invalid | Show entries requiring correction
Duplicates | Show repeated identifiers

### 3. Interactive CIN breakdown

One additional feature I'd introduce is an expandable result row. Clicking a valid CIN reveals its individual components.

L | 17110 | MH | 1973 | PLC | 019786
--- | --- | --- | --- | --- | ---
Listed | Industry | Maharashtra | Year | Public | Registration

Each segment can have a subtle colour highlight and explanatory tooltip.

### 4. Smart error correction

Imagine a CA pastes 500 identifiers and 12 are incorrect.

Instead of manually searching through 500 lines, they can:

- Select the **Invalid** filter.
- Click **Edit line**.
- Correct the highlighted identifier.
- Revalidate without losing other entries.
- Export the corrected results as CSV.

This is the feature I particularly want us to implement because it solves a practical user problem.

### 5. Mobile experience

Use stacked, expandable result cards instead of forcing users to horizontally scroll through a large table.

**My recommendation:** Follow the desktop mockup as our primary design direction, with the interactive breakdown and duplicate detection added.

These are conceptual mockups. During implementation, we'll correct the illustrative mobile counts, use consistent branding and explicitly state that processing happens locally in the browser.

### User

Bro, okay, if someone enters 500 records and assuming there are 12 incorrects. And those 12 incorrects should be showed only to edit. And what if they enter 500 records and all of them are invalid or most of them are invalid? So showing a very long page which is infinitely scrollable just to edit those are bad. What can we do to fix?

### Assistant

Exactly. We need to design for both extremes — 12 invalid records out of 500 and 500 invalid records out of 500.

I'd recommend combining **pagination, inline editing and bulk correction**.

## 1. Paginated results

Feature | Behaviour
--- | ---
Default page size | 10 records
Page size options | 10, 25, 50, 100
Filters | All, Valid, Invalid, Duplicates
Search | Search by identifier or line number
Pagination | Previous, Next and Jump to page

Apply filtering before pagination.

If 12 out of 500 records are invalid, selecting **Invalid (12)** displays only those 12 records across two pages.

## 2. Dedicated bulk correction mode

Provide a **Fix invalid entries** button that opens an editable view containing only incorrect records.

Original line | Editable identifier | Error
--- | --- | ---
14 | ABC-12 | Expected 4 digits
27 | AAA1234 | Missing hyphen
89 | U12345ZZ2020PTC123456 | Unknown state code

- Each entry is editable directly.
- Changes are validated as the user types.
- Original line numbers are preserved.
- Corrected entries remain visible until the user applies changes, preventing rows from unexpectedly disappearing.

## 3. What if all 500 are invalid?

This is where I'd introduce something more useful.

**Group errors by reason.**

Error category | Records affected
--- | ---
Missing hyphen | 320
Incorrect length | 100
Invalid state code | 50
Unknown format | 30

Users can select a category and resolve similar issues together.

For predictable formatting mistakes, we can offer a **Preview fixes** option.

Original | Suggested correction
--- | ---
AAA1234 | AAA-1234
ABC5678 | ABC-5678
XYZ9876 | XYZ-9876

Users can approve corrections in bulk. We should never guess missing digits or unknown state codes.

## 4. Overall workflow

```

```

## What I would actually implement

Considering the three-hour assignment:

- **Must have:** Pagination, filters, inline editing and revalidation.
- **Should have:** Error grouping and bulk correction for unambiguous formatting mistakes.
- **Optional:** Undo corrections.

I would also collapse the original input section after validation, leaving an **Edit original list** button. That way, even with 10,000 records, the page remains compact and manageable.

This is also a good example of genuine AI steering for your assignment. You've identified a scalability problem in the initial design and challenged the proposed user experience.

### User

Let's start building this. So how would be the flow? So that I build it stepwise until end. Because I also have to share the chats with the AI I have done. So do that way

### Assistant

Let's build this like a real software engineering project, where **you are the engineer making decisions and AI is your development assistant.**

We'll divide the entire project into **5 development stages**, using one continuous development chat wherever possible.

# Project development roadmap

Stage | Task | Time
--- | --- | ---
1 | Research and requirement analysis | 20 min
2 | Architecture and project setup | 15 min
3 | Validation engine and unit testing | 40 min
4 | UI development and integration | 75 min
5 | Testing, optimisation and deployment | 30 min
 | **Total** | **3 hours**

## Stage 1 — Research and requirement analysis

Start with this prompt in your development environment.

I have received a take-home assignment from FileSure, a business intelligence platform providing information about Indian companies and LLPs.

The assignment is to build a web application where users can paste multiple CINs (Corporate Identity Numbers) and LLPINs (Limited Liability Partnership Identification Numbers), one per line, and receive the following information for each entry.

- Whether it is valid and, if invalid, exactly what is wrong.
- Company or LLP.
- Listed or unlisted.
- State.
- Year of incorporation.
- Company type, including public, private, one-person company, government company, etc.

The application should be suitable for CAs, lawyers and business owners. It should work well on desktop and mobile and handle empty, incorrect and very large inputs.

Before we start development, I want you to research CIN and LLPIN formats thoroughly using reliable sources, preferably official MCA and government documentation.

Identify their structure, possible values, historical exceptions, validation rules and limitations. Also investigate whether every requested field can actually be extracted from these identifiers without an external database.

Provide sources for your findings and highlight any ambiguities or assumptions.

Do not write any code yet. Let's first understand the problem properly.

**Your checkpoint:** Review the research, verify suspicious claims and resolve ambiguities.

## Stage 2 — Architecture and project setup

Once the research is satisfactory:

Considering that most of our functionality involves deterministic string processing, I have decided to perform validation entirely on the client side. This avoids unnecessary network requests, protects user privacy and simplifies deployment.

I want to use React, TypeScript, Vite, Tailwind CSS, Bun and Vitest.

Design a modular architecture where the validation engine is completely independent of React and can be reused in another application or backend later.

Consider separation of concerns, maintainability, testability and scalability. Avoid overengineering and unnecessary dependencies.

First explain the proposed architecture, folder structure, data flow and TypeScript interfaces. Explain why each major component is necessary.

Once we finalise the architecture, initialise the project using Bun.

**Your checkpoint:** Understand how data moves between modules and why each module exists.

## Stage 3 — Validation engine

Let's implement the core validation engine before developing the UI.

I want separate responsibilities for input normalisation, identifier detection, structural validation, semantic validation and decoding.

Consider that users can enter mixed identifiers, lowercase characters, whitespace, duplicates, malformed identifiers and incomplete values.

A malformed LLPIN should still be recognised as a probable LLPIN wherever possible so that we can provide meaningful errors.

Preserve original inputs and line numbers. Report multiple errors where possible and distinguish format validity from actual registration verification.

Implement the validation engine using pure TypeScript functions. Write comprehensive unit tests using Vitest, including edge cases and realistic examples.

Run the tests and explain the results, remaining limitations and any assumptions made.

**Your checkpoint:** Manually create tricky inputs and challenge the validation engine independently.

## Stage 4 — UI and integration

Attach the design mockups we generated earlier, along with this prompt.

Let's develop the frontend using the attached designs as visual references. Also inspect FileSure's actual website to understand its branding.

I want a clean, professional and responsive interface with minimal visual clutter.

Implement the following functionality:

- Multiline input with line numbers.
- Sample data, clear and validation buttons.
- Dynamic entry count.
- Collapsible input section after validation.
- Results with All, Valid, Invalid and Duplicate filters.
- Pagination with configurable page sizes.
- Expandable CIN breakdown.
- Specific error messages and inline editing.
- CSV export.
- Mobile-friendly result cards.

Consider a practical scenario where a user enters 500 records and 12 are invalid, or even where all 500 are invalid. Users should be able to correct errors efficiently without scrolling through hundreds of records.

Preserve original line references during filtering, pagination and editing. Prevent unexpected row disappearance while correcting entries.

Keep business logic independent of UI components and reuse the existing validation engine.

Explain the proposed interaction flow before implementing it.

**Your checkpoint:** Actually use the application and provide feedback based on your experience.

## Stage 5 — Quality assurance and deployment

Act as a critical senior software engineer reviewing this application against the original assignment.

Independently investigate validation correctness, edge cases, architectural weaknesses, accessibility, responsiveness, privacy and performance.

Test the application with 1,000 and 10,000 entries, including cases where most or all entries are invalid.

Check CSV export safety, duplicate handling, pagination, filtering and correction workflows.

Run unit tests, TypeScript checks and production builds. Test the actual application in desktop and mobile browser layouts.

Report issues with evidence and severity before implementing significant changes. Avoid introducing unnecessary complexity.

Finally, prepare a professional README covering setup, architecture, technical decisions, research sources, limitations and future improvements. Prepare the project for GitHub and Vercel deployment.

# How we'll manage the AI chats

FileSure explicitly requires complete, unedited conversations.

```
cin-checker/
├── ai-chats/
│   ├── 01-planning.md
│   └── 02-development.md
├── src/
├── tests/
├── public/
├── README.md
├── package.json
└── bun.lock
```

- Export actual conversations as Markdown.
- Include share links as required.
- Preserve genuine mistakes, corrections and discussions.
- Don't ask AI to reconstruct conversations.
- Resolve the private application link in this planning conversation with FileSure before publishing it.

**One important recommendation:** Don't just paste all five prompts consecutively. Treat them as starting points. Review each response, ask questions, make decisions and correct problems as they arise.

That's where your **35 marks for AI steering** will come from.

Let's begin with Stage 1 and only move to Stage 2 once we're satisfied with the research.

### User

project is done


