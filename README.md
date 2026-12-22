# CampusConnect – Assignment #2 (CLO-2)

This is a local Express.js project demonstrating:
1. An insecure SQL query for comparison.
2. A secure login using a parameterized SQLite query.
3. Secure profile-picture upload using Multer and file validation.

## Requirements
- Node.js and npm installed
- VS Code (optional)

## Run the project
1. Extract this ZIP file.
2. Open the `CampusConnect-Security-Assignment` folder in VS Code.
3. Open the terminal in this folder.
4. Run:

   ```bash
   npm install
   npm start
   ```

5. Open `http://localhost:3000` in your browser.

If PowerShell blocks `npm.ps1`, open **Command Prompt** in VS Code (Terminal > New Terminal > select Command Prompt) and run the same commands there.

## Demo login
- Username: `student1`
- Password: `campus123`

The demo password is stored as plain text only to keep the SQL-injection comparison simple for this local assignment. A real application must store salted password hashes (for example, bcrypt), not plain-text passwords.

## Task 1 – SQL Injection protection
- `/login-insecure` shows the unsafe method: input is joined directly into an SQL query.
- `/login` uses `?` placeholders and passes the values separately with `.get(username, password)`.
- The secure query treats input as data, not as part of the SQL command.

Test the secure login with the demo account and with an incorrect password. The correct account should log in; incorrect details should be rejected.

## Task 2 – Secure file upload
- Multer allows only JPG/PNG MIME types and extensions.
- The file-size limit is 2 MB.
- `file-type` checks the actual file signature.
- `crypto.randomUUID()` creates a unique filename.
- Files are saved in `private_uploads`, which is not served as a public static folder.

Test:
1. Upload a genuine JPG or PNG smaller than 2 MB: it should succeed.
2. Upload a TXT/PDF file: it should be rejected.
3. Upload an image larger than 2 MB: it should be rejected.

## Screenshots to take for submission
Take your own screenshots after running the project:
1. Browser showing successful secure login.
2. Browser showing incorrect login rejected.
3. Browser showing successful valid image upload.
4. Browser showing unsupported file type rejected.
5. Browser showing oversized file rejected.
6. VS Code showing the parameterized SQL query.
7. VS Code showing Multer limits, file validation, and private storage.

Do not submit screenshots that you have not personally captured from your running application.

## Important security note
The insecure route is included only to compare the unsafe and safe approaches in a local test environment. Never deploy it. For a production portal, also use password hashing, authenticated upload access, CSRF protection, HTTPS, and proper session management.
