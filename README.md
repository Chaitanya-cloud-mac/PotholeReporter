# 🛣️ Pothole Reporter

> A modern, fast, and fully localized application to report, track, and manage road hazards. 

Welcome to **Pothole Reporter**! This web application empowers citizens and municipalities to collaboratively track and repair road issues. Built with a responsive interface, interactive maps, and real-time updates to ensure a seamless experience.

---

## ✨ Key Features

- **Interactive Maps:** Pinpoint pothole locations accurately with integrated map support.
- **Fast Geolocation:** Quick and responsive GPS acquisition for frictionless on-the-go reporting.
- **Photo Uploads:** Attach visual evidence to your reports. Stored locally for maximum privacy and speed.
- **Local First Database:** Uses a blazing fast SQLite database to keep all data locally on your device.
- **Beautiful UI:** Polished interface featuring Radix UI primitives, Tailwind CSS, and Framer Motion animations.
- **Fully Offline-Capable:** Everything from authentication to database and file storage runs entirely locally.

---

## 🛠️ Tech Stack

This project is built using modern web technologies:

- **Frontend:** React, Vite, Wouter, Tailwind CSS, Framer Motion, Radix UI
- **Backend:** Node.js, Express, tRPC
- **Database:** Drizzle ORM with Better SQLite3
- **Validation & Tooling:** TypeScript, Zod, Prettier

---

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or pnpm

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd pothole-reporter
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Initialize the Database:**
   Push the schema to your local SQLite database:
   ```bash
   npm run db:push
   ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The app will now be running locally. Open your browser and navigate to the local URL provided in the terminal (usually `http://localhost:5000`).

---

## 🤝 Credits

Special thanks to the amazing open-source community. This project leverages incredible tools like **React**, **Vite**, **Tailwind CSS**, and **Drizzle ORM** to deliver a premium user experience.

---

## License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details. 

Developed by [Chaitanya Rathi, Parth Raut, and Prashil Ruparelia].
