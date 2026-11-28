# JanSaathi – Your Voice. Your Rights. Your Protection.

**A voice-first civic assistance platform designed to make public grievance reporting simpler, more accessible, and more inclusive.**

## About the Project

JanSaathi is a civic-tech prototype that helps citizens communicate everyday civic problems through a simple voice-enabled interface.

Instead of navigating complicated forms, users can describe their issues in natural language. JanSaathi helps structure the information into a grievance record that can be reviewed and confirmed by the user.

The project focuses on accessibility, multilingual interaction, and simplified civic engagement.

## Key Features

### 1. Voice-Based Grievance Reporting
- Report civic issues using voice input.
- Convert speech into text using browser speech recognition.
- Organize complaints into structured records.
- Review and confirm complaint details before saving.

### 2. Civic Issue Classification
Users can select or report issues such as:
- Road damage and potholes
- Garbage and waste management
- Water leakage
- Streetlight problems
- Other civic issues

### 3. WhatsApp-Style Voice Interaction
- Interactive WhatsApp-style conversation simulator.
- Simulated citizen-to-assistant messaging workflow.
- Voice input and transcription.
- Complaint information can be processed through the same prototype workflow.

### 4. Complaint Dashboard
- View submitted prototype complaints.
- Track locally stored complaint records.
- Generate reference IDs for saved records.
- View complaint categories and status.

### 5. Multilingual Interface
- Language selection for a more accessible experience.
- Voice interaction through supported browser speech-recognition languages.
- Speech-recognition availability depends on the browser and selected language.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Development and Build | Vite |
| Programming Language | JavaScript |
| Styling | CSS |
| Speech Input | Web Speech API |
| Local Data Storage | Browser localStorage |
| Containerization | Docker |
| Web Server | Nginx |

## Application Architecture

The current prototype follows a frontend-based architecture.

1. Citizen interacts with the React application.
2. Voice input is captured through the browser's speech-recognition capability.
3. Recognized text is processed by the frontend grievance workflow.
4. The user reviews and confirms the complaint.
5. The complaint record is saved in browser localStorage.
6. The dashboard displays saved records from the same browser.

## Getting Started

### Prerequisites

For local development:
- Node.js (version 20 or later recommended)
- npm

For containerized execution:
- Docker Desktop
- Docker Compose

### Run Locally

Clone the repository:

```bash
git clone https://github.com/Prathyusha-degala/JanSaathi.git
```

Navigate to the project:

```bash
cd JanSaathi/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### Run Using Docker

From the root JanSaathi directory:

```bash
docker compose up --build
```

Open:

```text
http://localhost:8080
```

To stop the application:

```bash
docker compose down
```

## Environment Configuration

The project includes an `.env.example` file.

The current frontend prototype does not require external API keys or secret credentials.

## Dependencies and Fallbacks

| Dependency | Purpose | Fallback / Limitation |
|---|---|---|
| Browser speech recognition | Voice transcription | Users can enter complaint details manually |
| Browser localStorage | Store prototype complaints | Records remain limited to the same browser |
| Docker and Nginx | Containerized application hosting | Run locally using Node.js and Vite |

## Current Prototype Scope

JanSaathi is currently a functional frontend prototype.

The following limitations are important:

- Complaint records are stored locally in the browser and are not synchronized across devices.
- Generated reference IDs identify prototype records only.
- The WhatsApp-style interface is a simulator, not a live WhatsApp Business API integration.
- Complaints are not automatically submitted to government or municipal authorities.
- Speech recognition depends on browser capabilities and language support.

## Future Roadmap

- Backend integration with a centralized complaint database.
- Secure citizen authentication.
- Integration with authorized municipal grievance systems.
- Actual WhatsApp Business API integration.
- Improved multilingual speech recognition.
- Complaint status updates and notifications.
- Analytics for identifying recurring civic issues.

## Social Impact

JanSaathi aims to reduce the complexity of civic grievance reporting by making the process more conversational and accessible.

Its long-term vision is to help bridge the gap between citizens and public service delivery through inclusive digital infrastructure.

## Hackathon Project

**Wispr x Scaler Hackathon 2026 – Round 2**

Built with the vision of making civic participation simpler through voice-first technology.

---

**JanSaathi – Your Voice. Your Rights. Your Protection.**