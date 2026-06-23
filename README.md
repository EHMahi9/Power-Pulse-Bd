# PowerPulse BD ⚡

Community-driven load shedding and solar intelligence platform for Bangladesh.

PowerPulse BD is a full-stack web application designed to address real-world electricity and energy challenges in Bangladesh. The platform allows users to report local power outages, monitor community-driven load shedding activity, and estimate solar/IPS backup efficiency for essential home appliances.

Built as a Desktop & Web Programming Lab project, the system combines frontend engineering, backend APIs, authentication, OOP principles, and deployment architecture into a practical Bangladesh-focused solution.

---

# Live Demo

## Frontend (Vercel)

https://power-pulse-bd.vercel.app

## Backend API (Render)

https://power-pulse-bd.onrender.com

---

# 🇧🇩 Real-World Problem

Bangladesh continues to experience:

* unpredictable load shedding
* regional power instability
* lack of real-time outage visibility
* increasing dependence on IPS and solar backup systems

PowerPulse BD aims to provide:

* community outage intelligence
* local outage reporting
* energy awareness
* basic solar backup planning tools

---

# Core Features

## Community Load Shedding Reports

Users can:

* report outages
* track affected districts
* monitor outage duration
* view severity levels
* browse community updates

---

## Live Dashboard Analytics

Dashboard includes:

* total outage reports
* active outage areas
* recent reports
* verified reports
* top affected districts

---

## Solar Backup Estimator

Built using Object-Oriented Programming concepts.

Users can:

* select appliances
* calculate estimated backup duration
* estimate IPS/solar runtime
* save personal energy estimates

---

## Authentication System

* user registration
* login/logout
* JWT-style signed authentication
* password hashing using PBKDF2

---

## Admin Moderation

Admins can:

* verify reports
* update outage status
* moderate community submissions

---

# OOP Concepts Used

The solar estimation module demonstrates practical OOP implementation using:

| OOP Concept   | Implementation                       |
| ------------- | ------------------------------------ |
| Encapsulation | Appliance and Battery classes        |
| Inheritance   | Specialized appliance subclasses     |
| Abstraction   | Power calculation system             |
| Polymorphism  | Different appliance behavior         |
| Composition   | PowerCalculator combining components |

## Main OOP Classes

* Battery
* Appliance
* Fan
* Light
* Router
* Laptop
* PhoneCharger
* PowerCalculator

---

# Project Architecture

User
↓
Frontend (Vercel)
↓ API Requests
Backend API (Render)
↓
JSON Database Storage

---

# Technology Stack

| Layer             | Technology              |
| ----------------- | ----------------------- |
| Frontend          | HTML5, CSS3, JavaScript |
| Backend           | Node.js                 |
| Authentication    | JWT-style tokens        |
| Password Security | PBKDF2 hashing          |
| Database          | JSON-based persistence  |
| Deployment        | Vercel + Render         |
| Version Control   | Git + GitHub            |

---

# Project Structure

PowerPulseBD/
├── frontend/
├── backend/
├── backend/src/routes/
├── backend/src/services/
├── backend/src/middleware/
├── backend/src/utils/
├── backend/tests/
└── README.md

---

# Run Locally

Start backend server:

node backend/src/server.js

Then open:

http://localhost:4200

Database file:

backend/data/powerpulse.db.json

---

# Tests

Run solar system tests:

node backend/tests/solar.test.js

Run API tests:

node backend/tests/api-smoke.test.js

---

# REST API Endpoints

| Endpoint     | Purpose             |
| ------------ | ------------------- |
| /api/auth    | Authentication      |
| /api/outages | Outage management   |
| /api/solar   | Solar calculations  |
| /api/metrics | Dashboard analytics |

---

# Course Concept Mapping

| Course Topic         | Implementation           |
| -------------------- | ------------------------ |
| HTML/CSS             | Frontend UI              |
| JavaScript DOM       | Interactive frontend     |
| REST APIs            | Backend routing          |
| Authentication       | JWT system               |
| Database Integration | JSON persistence         |
| OOP                  | Solar estimation module  |
| Deployment           | Render + Vercel          |
| Git/GitHub           | Version control workflow |

---

# Future Improvements

* PostgreSQL migration
* React + Vite frontend
* Real-time outage updates
* Interactive Bangladesh map
* SMS/email alerts
* Bangla localization
* Official utility integration
* Mobile-first redesign

---

# Developer

Developed as a full-stack academic and portfolio project focused on solving real-world Bangladesh energy challenges through practical software engineering.
