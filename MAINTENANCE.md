# Looking after sign-in and student progress

The guide works without any of this. Sign-in, progress sync and the teacher dashboard use a Firebase project on the free Spark plan. Never add a payment method to it: without one, it cannot produce a bill.

Google and Cloudflare rename their menus often, so a label may differ a little.

## Turn sign-in on or off

1. Open the repository's **Settings > Secrets and variables > Actions > Variables**.
2. Set `PUBLIC_SIGN_IN`:
   - `off`: nobody sees sign-in.
   - `pilot`: only browsers that have opened the site once with `#pilot` at the end of the address see it.
   - `on`: everyone sees it.
3. Open **Actions > Publish** and press **Run workflow** on `main`. The change is live when it finishes.

If something goes wrong, set it to `off`. Students keep the progress that is in their browsers, and it is sent when sign-in is back.

## Publish the database rules

Do this once before the first student signs in, and again whenever [`firebase/firestore.rules`](firebase/firestore.rules) changes. Nothing publishes them by itself.

1. Check that the **Database rules** job passed on the pull request that changed them.
2. In the Firebase console, open **Firestore > Rules**, replace everything with the contents of the file, and press **Publish**.

## Add or remove a teacher

1. In **Firestore > Data**, open the `teachers` collection.
2. To add a teacher, add a document. Its ID is the college email in lower case. Give it three fields: `name` (string), `dept` (string: `CSE`, `IT` or `CSBS`) and `sections` (array of strings, such as `A`). The dashboard opens on that department and those sections, and the teacher can choose any other.
3. To remove a teacher, delete the document. Access ends at their next request.

A person who signed in as a student before they were added keeps a student record. Delete it, or it stays in the figures of the class.

Never write the list of teachers in this repository, because it is public.

## Correct a student's batch, department or section

Open the student in the teacher dashboard, and choose the right values at the top of the page. Students cannot change these themselves.

## Remove a student's progress

1. In **Authentication > Users**, find the student and delete the account.
2. Wait at least an hour. Their last sign-in expires in that time, so their browser cannot send the progress back.
3. In **Firestore > Data > students**, open the document of the student. Delete the `pages` document in its `private` collection first, then the student's document.

Their browser signs out and clears its copy the next time it opens the site.

## Check the free limits

**Firestore > Usage** shows the reads and writes of today. The limits are 50,000 reads and 20,000 writes a day, and they start again in the early afternoon in India. If a limit is used up, the guide works as usual, scores wait in the browsers, and the dashboard does not load until the next day.

Each student on screen in the dashboard costs one read, once for each time the page is opened or **Refresh** is pressed. Google also allows only 100 new accounts an hour from one internet address, so invite one or two sections at a time.

## Each summer

The About page promises students that their progress is deleted after 5 years. Save a copy of the records to the college Google Drive, never to this repository, and delete the records whose `joinedAt` is more than 5 years ago.

## Hand it over

If you leave the college, first make sure that a second owner can use the Firebase project, the Cloudflare account and this repository.
