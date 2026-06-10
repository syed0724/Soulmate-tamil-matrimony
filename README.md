# 🌸 SOULMATE - Tamil Matrimony Website
## Complete Setup Guide for Windows with Node.js

---

## 📁 PROJECT STRUCTURE

```
soulmate/
├── server.js             ← Main server file
├── db.js                 ← MySQL connection
├── package.json          ← Dependencies
├── .env                  ← Config (DB password etc.)
├── database.sql          ← Run this in MySQL first
├── middleware/
│   └── auth.js
├── routes/
│   ├── home.js
│   ├── auth.js
│   ├── profile.js
│   └── interest.js
├── views/
│   ├── home.ejs
│   ├── search.ejs
│   ├── view-profile.ejs
│   ├── 404.ejs
│   ├── partials/
│   │   ├── header.ejs
│   │   └── footer.ejs
│   ├── auth/
│   │   ├── login.ejs
│   │   └── register.ejs
│   └── profile/
│       ├── dashboard.ejs
│       ├── create.ejs
│       ├── edit.ejs
│       ├── interests.ejs
│       └── shortlist.ejs
└── public/
    ├── css/style.css
    ├── js/main.js
    └── images/           ← Profile photos saved here
```

---

## ✅ STEP 1 — Install VS Code Extensions (Optional but useful)
Open VS Code → Extensions (Ctrl+Shift+X) → Search & Install:
- **EJS Language Support** (by DigitalBrainstem)
- **Prettier - Code formatter**
- **REST Client** (for testing APIs)

---

## ✅ STEP 2 — Install MySQL

1. Download MySQL Installer from: https://dev.mysql.com/downloads/installer/
2. Install **MySQL Server** + **MySQL Workbench**
3. Set a root password (remember it!)
4. Keep port as **3306** (default)

---

## ✅ STEP 3 — Setup the Database

### Option A: Using MySQL Workbench
1. Open MySQL Workbench
2. Connect to localhost with your root password
3. Click File → Open SQL Script
4. Open the `database.sql` file from this project
5. Click the ⚡ (Execute All) button

### Option B: Using Command Prompt
```cmd
mysql -u root -p
```
Enter your password, then:
```sql
source C:/path/to/soulmate/database.sql
```

---

## ✅ STEP 4 — Configure .env File

Open `.env` and update your MySQL password:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_password_here
DB_NAME=soulmate_db
SESSION_SECRET=soulmate_secret_key_2024
PORT=3000
```

---

## ✅ STEP 5 — Install Node Packages

Open VS Code Terminal (Ctrl + `) and run:

```bash
npm install
```

This installs ALL these packages automatically:
| Package | Purpose |
|---------|---------|
| express | Web framework |
| mysql2 | MySQL database driver |
| ejs | HTML template engine |
| bcryptjs | Password hashing |
| express-session | User sessions/login |
| connect-flash | Flash messages |
| multer | Photo uploads |
| dotenv | Environment variables |
| nodemon | Auto-restart on changes (dev) |

---

## ✅ STEP 6 — Create Images Folder

```bash
mkdir public\images
```

Or manually create the folder: `soulmate/public/images/`

---

## ✅ STEP 7 — Run the Website

### Normal Start:
```bash
node server.js
```

### Development (auto-restart on file changes):
```bash
npm run dev
```

---

## ✅ STEP 8 — Open in Browser

Go to: **http://localhost:3000**

---

## 🔐 TEST LOGIN CREDENTIALS
After running database.sql, you can login with:
- Email: `kavitha@test.com` / Password: `password`
- Email: `arjun@test.com` / Password: `password`
- Email: `meena@test.com` / Password: `password`
- Email: `karthik@test.com` / Password: `password`

---

## 🌐 WEBSITE FEATURES

| Page | URL | Description |
|------|-----|-------------|
| Home | / | Landing page with featured profiles |
| Search | /search | Filter & browse profiles |
| View Profile | /view/:id | Full profile details |
| Register | /auth/register | Create account |
| Login | /auth/login | Login |
| Dashboard | /profile/dashboard | My profile + stats |
| Create Profile | /profile/create | Fill matrimony profile |
| Edit Profile | /profile/edit | Update profile |
| Interests | /profile/interests | Sent/received interests |
| Shortlist | /profile/shortlist | Saved profiles |

---

## ❗ TROUBLESHOOTING

**Error: ER_ACCESS_DENIED_ERROR**
→ Check DB_PASSWORD in .env file

**Error: ER_BAD_DB_ERROR (Unknown database)**
→ Run database.sql in MySQL first (Step 3)

**Error: Cannot find module 'express'**
→ Run `npm install` again

**Port already in use**
→ Change PORT=3001 in .env

**Photos not showing**
→ Make sure `public/images/` folder exists
