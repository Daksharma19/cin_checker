### User

I have got a homework assignment from FileShare where I have to build a CI and checker webpage. It should take a list of CIN and LLPIN numbers, one per line, and display their validity, company or LLP, listed or unlisted, state, incorporation year, and company type. So the architecture will be split the input by newline, trim it, uppercase each entry, and identify whether it's a CIN like or LLPIN like. Implementation: do validation checks first, structural for length, characters and positions, semantic for state codes, years and company types. These validation should be on the client side only. Create a frontend folder and build this using Bun, React, TypeScript and Tailwind CSS. Keep the UI clean, responsive, and consistent with color palette attached

### User

हैंडल invalid numbers instead of just telling me what's wrong, also highlight the exact part of the identifier that has the issue and suggest how to fix it. Keep the input empty by default. And also highlight the number as it is blended into the other data as well

### User

Also highlight the invalid parts directly in the input box and update the results as I correct them without having to click Validate again.I have tested this with large records and it rendered everything at once. So add pagination with options for 10, 25, 50, and 100 and so on records per page. Also add valid and invalid filters, applying filtering before pagination and collapse the input section after validation and don't even this.

### User

Suppose I enter 500 records and and 50 are invalid. So I don't want to manually find those records in the input and allow me to edit them directly from the results and re-validate them. I also have noticed duplicate records are appearing multiple times. Show them once with their occurrence count in original line number. Also create a CSV file or text file with 1000 records to test. Implement duplications, edge cases. Use some tricky characters other than English or numbers in some example

### User

Don't write line number below the number. Show it like you did in identifier input. And if there are occurrences, just show them the way you are showing now, keeping the original line number as it is. Also for invalid numbers, show the edit option. Just write to them. It's harder for a user to see if there is any edit option or not

### User

MVP version is ready, I think. We can add more features to it,

- don't show empty fields in a mobile view
- while entering LLPIN number after three characters, dash automatically adds even if user is not entering or entering it
- Instead of capitalizing everything, you can capitalize while the user is writing it

### User

Also add an option to upload CSV or TXT files directly instead of copying and pasting large records. Allow drag and drop as well, and keep the existing validation and duplicate handling.

### User

Add another small feature, button called auto fix. So when user clicks it add like dash is in LLPI numbers or somewhere possible. It fixes those issues. But if they are still invalid numbers, just show them a popped up message The number of fixed number. And the number of invalid numbers, you are not able to solve. So for example, if there are 40 total numbers and out of them 15 are incorrect. So after clicking auto fix, it fixes, for example, 9. And there are still 6 left. So just show them a message like 9 fixed, 6 not able to fix

### User

Before finally uploading this project do some checks and as required by the project requirement. It is given that we have It should be clear and pleasant to use especially for the first-time user without no instruction. Layout, typography, spacing and colors should be best. What it shows when the input is empty, wrong or very long? Do these checks and finalize this


