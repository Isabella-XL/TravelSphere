# TravelSphere 🌍

An interactive travel application that lets users explore destinations around the world through a 3D globe and document their travel experiences.

TravelSphere combines geographical exploration, personal travel journaling, and destination discovery in one application.

## ✨ Features

### Implemented
- **Interactive 3D Globe:** Explore the world using CesiumJS.
- **Location Search:** Search for cities, countries, and landmarks using OpenStreetMap Nominatim.
- **Travel Journal:** Create and save personal travel entries associated with geographical locations.
- **Edit Journal Entries:** Update previously saved travel entries.
- **Database Integration:** Persist travel memories using PostgreSQL.

### In Development / Planned
- **Destination Photo Discovery:** Explore real photographs of destinations using the Unsplash API.
- **AI Destination Insights:** Get AI-generated descriptions and interesting facts about destinations.

## 🛠️ Tech Stack

| Area | Technology |
|---|---|
| Frontend | Angular 22, TypeScript |
| 3D Visualization | CesiumJS |
| Backend | ASP.NET Core Web API |
| Database | PostgreSQL |
| ORM | Entity Framework Core |
| Location Search | OpenStreetMap Nominatim |
| Photo Discovery | Unsplash API (planned) |

## 📁 Project Structure

The frontend and backend are maintained in a single repository.

```text
travelsphere-client/
│
├── src/
│   └── app/
│       ├── services/
│       └── ...
│
├── TravelSphere.Api/
│   ├── Models/
│   ├── Data/
│   ├── Migrations/
│   └── Program.cs
│
├── package.json
├── angular.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Angular CLI
- .NET SDK
- PostgreSQL

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd travelsphere-client
```

### 2. Start the Angular frontend

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm start
```

Open your browser at:

```text
http://localhost:4200/
```

### 3. Configure the database

Make sure PostgreSQL is running and create a database named:

```text
travelsphere
```

Configure the backend connection string using ASP.NET Core User Secrets. Do not commit database passwords or other secrets to Git.

### 4. Start the ASP.NET Core backend

Open a second terminal:

```bash
cd TravelSphere.Api
```

Run the backend:

```bash
dotnet run
```

The API is available at:

```text
http://localhost:5243
```

The frontend and backend should run simultaneously in separate terminals.

## 🧪 Testing and Building

### Frontend

Run unit tests:

```bash
npm test
```

Build the Angular application:

```bash
npm run build
```

### Backend

Build the ASP.NET Core project:

```bash
dotnet build
```

Run backend tests when a test project is available.

## 🌐 External Services

- [CesiumJS](https://cesium.com/platform/cesiumjs/)
- [OpenStreetMap Nominatim](https://nominatim.org/)
- [PostgreSQL](https://www.postgresql.org/)
- [Angular](https://angular.dev/)
- [ASP.NET Core](https://learn.microsoft.com/aspnet/core/)

Additional external services may be introduced as new features are developed.

## 📌 Project Status

TravelSphere is an ongoing personal development project.

The core globe exploration, location search, and travel journaling functionality are implemented. Destination photo discovery and AI-powered destination insights are planned next.

## 📄 License

This project is currently under development. A license may be added when the project is ready for public distribution.
