# 💰 FinZen — Personal Financial Planning System

FinZen is a full-stack personal finance web application that helps young adults manage their money in one place. Users can track their monthly budget, set savings goals, explore financial tips, and manage their personal profile — all through a clean and easy-to-use interface.

---

## 🌟 Features

- **Budget Management** — Set monthly spending limits by category and log daily expenses
- **Savings Goals** — Create and track savings goals with target amounts and deadlines
- **Financial Tips** — Browse, filter, save favourite tips, and submit your own
- **Profile Management** — View and update personal info, change password, or delete account
- **Admin Dashboard** — Manage user accounts and moderate community-submitted tips
- **Responsive Design** — Works on both desktop and mobile devices

---

## 🛠️ Technologies Used

**Frontend**
- HTML5, CSS3, JavaScript
- Bootstrap 5
- Bootstrap Icons
- Google Fonts (DM Sans, DM Serif Display)

**Backend**
- Node.js
- Express.js
- MongoDB Atlas (Mongoose)
- express-session (authentication)
- bcrypt (password hashing)

---

## 🚀 How to Run the Project

1. Make sure you have **Node.js** installed on your machine
   - Download from [nodejs.org](https://nodejs.org)

2. Clone this repository
```bash
   git clone https://github.com/fatinauni02-coder/FinZen.git
```

3. Navigate into the project folder
```bash
   cd FinZen
```

4. Install dependencies
```bash
   npm install
```

5. Set up environment variables

   Create a `.env` file in the root folder (use `.env.example` as a template):
```bash
   PORT=3000
   MONGODB_URI=your_mongodb_connection_string_here
```

   > ⚠️ Never commit your `.env` file. It's already excluded via `.gitignore`.

6. Start the server
```bash
   node app.js
```

7. Open your browser and go to
http://localhost:3000

---

## 🗄️ Accessing the MongoDB Database

FinZen uses **MongoDB Atlas** as its database. To view or manage the data:

1. Download and install **[MongoDB Compass](https://www.mongodb.com/products/compass)**
2. Open Compass and paste your connection string (the same value as `MONGODB_URI` in your `.env` file)
3. Click **Connect**
4. Navigate to the **`finzen`** database — you'll see the following collections:
   - `users` — registered user accounts (passwords are hashed with bcrypt)
   - `budgets` — each user's monthly budget and expense records
   - `goals` — savings goals per user
   - `tips` — community financial tips (with approval status)
   - `favourites` — tips users have saved as favourites

> 💡 Tip: If data doesn't appear updated after testing, click the **refresh icon** in Compass — it doesn't auto-refresh.

To grant a user **admin access**, manually set `isAdmin: true` on their document in the `users` collection via Compass.

---

## 📁 Project Structure

```
FinZen/
├── app.js                  # Main server file (Express)
├── auth.js                  # Authentication, session, profile routes
├── budget.js                 # Budget API routes
├── goalRouter.js              # Savings goals routes
├── goalController.js          # Savings goals logic
├── models/
│   ├── User.js
│   ├── Budget.js
│   ├── Goal.js
│   └── Tip.js                # includes Tip and Favourite schemas
├── .env.example               # Template for environment variables
├── Public/
│   ├── index.html / index.css
│   ├── budget.html / budget.css / budget.js
│   ├── savings.html / savings.css / savings.js
│   ├── tips.html / tips.css / tips.js
│   ├── profile.html / profile.css / profile.js
│   ├── manageaccount.html / manageaccount.js
│   ├── admin.html / admin.css / admin.js
│   ├── login.html / login.css / login.js
│   ├── register.html / register.js
│   ├── navbar.js             # Shared session-aware navbar
│   └── style.css             # Global stylesheet
```
---

## 👥 Team Members

| Name | Student ID |
|------|-----------|
|FATIN AUNI BINTI IBRAHIM|23002176|
|ZULAIKHA BINTI ZAINUDDIN|23002731|
|AZNUR ANAK JITWIL @ JIKUIL|23001792|
|SYAMIL ASYRAF BIN MOHD ALI JAAFAR|23001663|
|SHARIFAH NUR QISTIKA AKHTAR BINTI ABDULLAH|23001783|
|VERONICA YAPP YEE HONG|24063664|
|SAMIO AYMAN|22082403|

---

## 📚 Course Information

- **Course:** WIF2003 Web Programming
- **Team:** Team 10
- **Year:** 2026