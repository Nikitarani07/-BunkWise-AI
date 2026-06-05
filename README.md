# BunkWise AI 🎓🤖

BunkWise AI is an intelligent attendance tracking, prediction, and simulator platform built for college students in India. Featuring a premium dark-mode glassmorphic user interface inspired by Stripe and Vercel, it uses offline-first local persistence to help students plan absences responsibly and avoid exam detention warnings.

## 🚀 Key Features

*   **Real-time Attendance Tracker**: Log daily class status (Present / Bunked) with single-tap quick loggers.
*   **Predictive Simulator**: Forecast future attendance by planning upcoming bunks, holiday weeks, or extra class hours using fine-grained sliders.
*   **Safe Bunk Calculator**: Instantly computes the maximum number of consecutive classes you can skip without falling below your target threshold.
*   **Roadmap Recovery Planner**: Computes the exact number of consecutive sessions you must attend to recover your compliance metrics.
*   **AI Copilot Virtual Advisor**: Context-aware mock advisor that queries your actual course grades, timetable schedule, and thresholds to answer: *"Can I miss tomorrow?"*
*   **Interactive SVG Charts**: Dynamic weekly trajectory lines, risk profile doughnut gauges, and attendance density heatmaps built with custom animated SVGs (fully compatible with SSR).
*   **Weekly Timetable Organizer**: A scheduler grid from Monday to Saturday to structure your day-to-day slots.
*   **Custom Threshold Settings**: Configure targets (e.g. 75%, 80%, or 85%) corresponding to your university rules.

---

## 🛠️ Tech Stack

*   **Framework**: Next.js 15 (App Router, static compilation)
*   **Language**: TypeScript (Strict typing enabled)
*   **Styling**: Tailwind CSS & Vanilla CSS glassmorphic layers
*   **Animations**: Framer Motion (Page routing transitions, visual slider feedback, card load-ins)
*   **Icons**: Lucide React
*   **State Persistence**: `localStorage` (Client-side offline state sync, eliminating database key latency)

---

## 📐 Attendance Formulas

BunkWise AI implements standard university formulas to compute parameters:

### 1. Attendance Percentage
$$\text{Attendance \%} = \min\left(100, \max\left(0, \frac{\text{Attended Classes}}{\text{Conducted Classes}} \times 100\right)\right)$$
*If conducted classes equal 0, defaults to 100% (fully on track).*

### 2. Safe Bunks Formula
$$\text{Safe Bunks} = \max\left(0, \left\lfloor \frac{100 \times \text{Attended}}{\text{Target \%}} \right\rfloor - \text{Conducted}\right)$$
*Calculates how many consecutive classes can be missed before falling below the threshold.*

### 3. Recovery Classes Formula
$$\text{Recovery Classes} = \max\left(0, \left\lceil \frac{\text{Target \%} \times \text{Conducted} - 100 \times \text{Attended}}{100 - \text{Target \%}} \right\rceil\right)$$
*Calculates how many consecutive classes must be attended to rise back up to target.*

---

## 💻 Local Quickstart

Follow these commands to configure the development pipeline:

1.  **Clone / Download the workspace**:
    Ensure you are in the project folder containing `package.json`.

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run compilation validation**:
    Confirm there are zero typescript or static compilation errors:
    ```bash
    npm run build
    ```

4.  **Launch the development server**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:3000](http://localhost:3000) to view your site.

---

## ⚡ Vercel Deployment Instructions

BunkWise AI is fully optimized for static deployment on Vercel:

### Option A: Deployment via Vercel CLI

1.  Install the Vercel CLI globally:
    ```bash
    npm install -g vercel
    ```
2.  Log into your Vercel Account:
    ```bash
    vercel login
    ```
3.  Execute the deployment wizard inside the root directory:
    ```bash
    vercel
    ```
    *Select default options. Vercel automatically detects Next.js configurations and handles compilation.*
4.  Publish to production:
    ```bash
    vercel --prod
    ```

### Option B: Deployment via GitHub Git Integration

1.  Push your workspace code to a new private or public GitHub repository.
2.  Log in to the [Vercel Dashboard](https://vercel.com).
3.  Click **"Add New"** > **"Project"**.
4.  Import your GitHub repository from the list.
5.  Keep default build parameters:
    *   **Framework Preset**: `Next.js`
    *   **Build Command**: `next build`
    *   **Output Directory**: `.next`
    *   **Install Command**: `npm install`
6.  Click **"Deploy"**. Your application will be live at a custom `vercel.app` domain in less than a minute!
