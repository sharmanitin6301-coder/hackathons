# Delhi Emergency Route AI 🚑🚨

An AI-powered emergency routing system designed for ambulances operating in Delhi. This application calculates the fastest available paths for high-priority emergency response teams by processing dynamic urban attributes including traffic congestion, road closures, civil protests/rallies, crowd density, and emergency traffic control center alerts.

## Project Architecture

This application is built with a lightweight, high-performance modular frontend stack designed to compile seamlessly in offline or sandboxed deployment setups.

- **Framework**: React 18 (TypeScript)
- **Bundler**: Vite 5
- **Icons**: Custom embedded SVG modules replicating standard telemetry shapes
- **Theme**: Premium Emergency Control Center dark-mode aesthetic (Slate & Crimson color palette)

## Key Dashboard Core Sections (Initial Mock Layout)

1. **Live Map Panel**: Main GIS tracking interface designed to overlay real-time routing paths, live ambulance positions, and active roadblocks.
2. **Emergency Route Panel**: Dedicated hub to set destination terminals and select dynamic emergency parameters.
3. **Traffic & Road Alerts**: Consolidates alerts on blockades, rallies, protests, dense crowds, and police advisories.
4. **AI Recommendation (Latent AI Router)**: Direct action interface indicating estimated arrival times and routing advisories computed by the intelligent agent.

---

## File Structure

```text
delhi-emergency-route-ai/
├── dist/                     # Optimized deployment build assets
├── src/
│   ├── components/
│   │   ├── Icons.tsx         # Inline high-performance SVG icon templates
│   │   ├── Header.tsx        # Control Center Header with live-heartbeat badge
│   │   ├── LiveMapSection.tsx # GIS Navigation simulation board
│   │   ├── EmergencyRouteSection.tsx # Terminal path selection hub
│   │   ├── TrafficAlertsSection.tsx # Real-time emergency-alert notifications
│   │   └── AIRecommendationSection.tsx # Latent AI routing recommendations module
│   ├── App.tsx               # Primary dashboard page structure and telemetry cards
│   ├── main.tsx              # React initialization entrypoint
│   └── index.css             # Specialized application typography and styles
├── index.html                # Web app document skeleton
├── tsconfig.json             # TypeScript rules configuration
├── tsconfig.node.json        # Vite bundler TS rules
├── vite.config.ts            # Vite asset compiler pipeline config
└── package.json              # Project dependencies and script runner manifest
```

---

## Installation & Running the Application

### 1. Requirements
Ensure you have **Node.js** (v18.x or above recommended) and **npm** installed on your workstation.

### 2. Launch Local Development Server
Execute the following commands in your shell terminal from the project's root folder:

```bash
# Navigate to the workspace (if not already inside)
cd delhi-emergency-route-ai

# Start the Vite development hot-reload server
npm run dev
```

This will run the server locally, typically accessible at:
👉 **`http://localhost:3000`**

### 3. Compile Production Assets
To compile the static production-ready single page application bundle, run:

```bash
npm run build
```

This creates highly optimized index files within the `dist/` directory, ready to be served by any web server.
