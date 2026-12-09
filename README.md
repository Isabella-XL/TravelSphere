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
- **Destination Photo Discovery:** Browse real destination photographs using the Unsplash API.
- **AI Destination Insights:** Generate destination overviews and travel information using the OpenAI API.

### In Development / Planned
- **Photo Preview:** View destination photographs in a larger format.
- **Favourite Destinations:** Save and revisit interesting places.
- **Enhanced Destination Information:** Add more geographical, cultural, and historical details.
- **Responsive Design:** Improve the experience across desktop, tablet, and mobile devices.

## 🛠️ Tech Stack

| Area | Technology |
|---|---|
| Frontend | Angular 22, TypeScript |
| 3D Visualization | CesiumJS |
| Backend | ASP.NET Core Web API |
| Database | PostgreSQL |
| ORM | Entity Framework Core |
| Location Search | OpenStreetMap Nominatim |
| Photo Discovery | Unsplash API |
| AI Integration | OpenAI API |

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
### 2. Configure Cesium ion

TravelSphere uses Cesium ion to provide resources for its interactive 3D globe.

1. Create an account at https://ion.cesium.com/.
2. Create an access token with the required permissions.
3. Copy `src/app/cesium-config.example.ts`.
4. Rename the copy to `cesium-config.ts`.
5. Replace the placeholder with your own Cesium ion access token.

The `cesium-config.ts` file is excluded from Git.

Never commit your personal access token. Cesium tokens are used in the browser, so restrict their permissions and allowed URLs.

### 3. Start the Angular frontend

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

### 4. Configure the database

Make sure PostgreSQL is running and create a database named:

```text
travelsphere
```

Configure the backend connection string using ASP.NET Core User Secrets. Do not commit database passwords or other secrets to Git.

### 5. Start the ASP.NET Core backend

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
http://localhost:5000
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

The core globe exploration, location search, travel journaling, destination photo discovery, and AI-powered destination insights are implemented. The project is currently being prepared for deployment, with additional improvements planned for future development.

## 📄 License

This project is currently under development. A license may be added when the project is ready for public distribution.
