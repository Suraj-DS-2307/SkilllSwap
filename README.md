# skillswap
SkillSwap - Peer Skill Exchange Platform

<div align="center">

# 🤝 SkillSwap

### ⏳ Teach 1 Hour. Learn 1 Hour. ⏳

**A peer-to-peer skill exchange platform powered by time credits, not money 💸❌**

🎓 **Roll No: 2601070031**

[🚀 Live Demo](https://stellar-dolphin-0c2469.netlify.app/) • [💻 GitHub Repo](https://github.com/Suraj-DS-2307/SkilllSwap)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![WebGL](https://img.shields.io/badge/WebGL-990000?style=for-the-badge&logo=webgl&logoColor=white)

</div>

---

## ✨ About

Students teach what they know and learn what they need using **time credits** (1 to 5 credits per session). 🧠 ➡️ 🪙 ➡️ 📚

- 🔓 **No login required.** Opens directly, even in Incognito
- 💾 **Persistent data** via `localStorage` (survives refresh)
- 📄 **Single-file app:** `index.html`

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| 🧱 Structure | HTML5 |
| 🎨 Styling | Tailwind CSS (CDN), CSS 3D Transforms |
| ⚙️ Logic | Vanilla JavaScript |
| 🌌 Hero Effect | WebGL shader with CSS fallback |
| 💾 Storage | Browser `localStorage` |

---

## 🚀 Core Modules

### 🛒 Skill Marketplace
- 🎯 12+ seeded offers: title, mentor, category, level, duration, credits, rating, open slots
- 🔍 Live search, category/level filters, sort by rating or credits
- 🚫 "FULLY BOOKED" badge; mentors cannot book their own sessions

### 💰 Credit Wallet and Ledger
- 🎁 Every user starts with **10 credits**
- 🧮 `Balance = 10 + sum(all ledger transactions)`
- 📒 Types: `Initial Bonus` · `Booking Deduction` · `Cancellation Refund` · `Mentor Earning`
- ✅ Live ledger math verification banner

### 📅 Booking Engine (5 validations)
| # | Check |
|---|---|
| 1 | 💸 Insufficient credits |
| 2 | ⏰ Slot taken or in the past |
| 3 | 🔢 Max 3 active bookings |
| 4 | 🔁 Time overlap |
| 5 | 🚷 Self-booking block |

### 📋 My Sessions and Refunds
- 🟢 Cancel **2h or more** before start: **100% refund**
- 🟠 Cancel **under 2h**: **50% refund (rounded down)**
- 🔓 Cancelling reopens the slot and logs a refund
- ⭐ One 1 to 5 star rating after completion

### 🧑‍🏫 Mentor Desk
- ➕ Create offers with slot selection
- 👀 View peer bookings
- ✔️ **Mark Completed** unlocks only after session start
- 🏦 Credits go to the mentor **only on completion**

---

## 🎁 Bonus Features

| Feature | Description |
|---|---|
| 📆 Calendar Sync | Export sessions as `.ics` |
| 🔥 Daily Streak | +1 credit daily check-in |
| ⚖️ Dispute and Escrow | Flag mentor no-shows |
| 📣 Skill Request Board | Post topics you want to learn |

## 💎 UX Enhancements

- ⌨️ Command palette (`Ctrl/Cmd + K`) and shortcuts help (`?`)
- 🔢 Animated wallet with +/- delta chip
- 🗓️ Slot picker, booking summary dialog, inline validation errors
- ⭕ Active bookings progress ring and ⏱️ live countdown (amber "50% refund window")
- ❤️ Favorites with "Saved" filter, 👉 quick-view drawer
- 💀 Skeleton loaders and friendly empty states
- 🧭 First-visit onboarding tour
- 📊 Ledger filter and 📥 CSV export
- 📱 Mobile bottom tab bar

## 🎨 Visual Design

- 🌑 Dark neon glassmorphic theme (zinc-950 + emerald glow), Plus Jakarta Sans
- 🎬 Scroll-driven pinned hero, parallax layers, 3D title
- 🃏 Marketplace rises as a tilted 3D card that flattens on scroll
- 🌈 WebGL edge-blur skill marquee (CSS fallback)
- ♿ Respects `prefers-reduced-motion` · 📱 Fully responsive

---

## 👥 Demo Members

Switch users from the top bar 🔄

| 👤 User | 🎭 Focus |
|---|---|
| Alex Johnson | Learner / Code 💻 |
| Sarah Chen | Mentor / Design 🎨 |
| David Smith | Music 🎸 |
| Priya Patel | Languages 🗣️ |

🔁 **Reset Demo Data** clears `localStorage` and re-seeds defaults.

---

## ✅ Implemented Requirements

- ✅ 10 starting credits per user
- ✅ Ledger-based balance: `10 + sum(transactions)`
- ✅ 5 booking validation checks
- ✅ Unique Booking IDs (e.g. `SK-8942`)
- ✅ 100% refund (2h or more) and 50% refund rounded down (under 2h)
- ✅ Slot reopens on cancellation
- ✅ Mark Completed gated by session start time
- ✅ Mentor credits released only on completion
- ✅ Single 1 to 5 star rating per completed session
- ✅ No login, `localStorage` persistence
- ✅ Roll Number displayed on the landing header

---

## ▶️ How to Run

```bash
git clone https://github.com/your-username/SkilllSwap.git
cd SkilllSwap
# open index.html in your browser
```

---

## 🤖 AI Tools Used

- ✨ **Google AI Studio (Build mode):** generated the app via staged prompts (core app, visual upgrade, WebGL hero, UX features)
- 🧠 **Claude:** prompt planning, refinement, test checklists and deployment planning

---

<div align="center">

### 🎓 Built by Roll No: 2601070031

⭐ If you like this project, give it a star! ⭐

</div>
