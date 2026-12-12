# TravelSphere 🌍

**TravelSphere** is an interactive travel journal and destination discovery application. Explore destinations on a 3D globe, save personal travel journals, upload photos, and discover places through AI-powered insights.

## Live Demo

- **Frontend:** https://travelsphere-693x.onrender.com
- **Backend API:** https://travelsphere-api-2o2l.onrender.com


## Architecture

TravelSphere follows a three-tier architecture, with external services integrated through the backend.

```mermaid
flowchart TB
    U["User"] --> FE["Angular Frontend<br/>TypeScript · CesiumJS"]
    FE <-->|"HTTPS / REST API · JSON"| BE["ASP.NET Core Web API<br/>C#"]
    BE <-->|"Entity Framework Core"| DB[("PostgreSQL")]
    BE <-->|"Image Upload / Secure URL"| CL["Cloudinary"]
    BE <-->|"Destination Search"| US["Unsplash API"]
    BE <-->|"AI Destination Insights"| OA["OpenAI API"]
```

### Architecture Responsibilities

- **Frontend:** Handles the user interface, interactive globe, destination search and journal interactions.
- **Backend:** Handles API requests, application logic, validation and external service integrations.
- **Database:** Stores journal entries, geographic coordinates and photo URLs.
- **External services:** Provide AI-generated destination information, destination photography and persistent image storage.

## Features

- **Interactive 3D Globe** – Explore the world using CesiumJS.
- **Destination Search** – Search for locations and navigate directly to them.
- **Travel Journals** – Create, edit, and save personal journal entries associated with geographic locations.
- **Photo Uploads** – Upload journal photos and store them permanently using Cloudinary.
- **Saved Locations** – Display saved journal locations as markers on the globe.
- **AI Destination Discovery** – Generate destination overviews, highlights, cultural facts, and exploration tips using OpenAI.
- **Destination Photo Gallery** – Discover real destination photographs using the Unsplash API.

## Screenshots

### Interactive 3D Globe
![TravelSphere Globe](screenshots/globe.png)

### Travel Journal
![Travel Journal](screenshots/journal.png)

### AI Destination Discovery
![AI Destination Discovery](screenshots/ai-discovery.png)

### Destination Photo Gallery
![Destination Photo Gallery](screenshots/photo-gallery.png)

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| 3D Globe | CesiumJS |
| Backend | ASP.NET Core Web API |
| Programming Language | C# |
| Database | PostgreSQL |
| ORM | Entity Framework Core |
| AI Integration | OpenAI API |
| Destination Photography | Unsplash API |
| Image Storage | Cloudinary |
| Hosting | Render |

## Project Structure

```text
travelsphere-client/
├── src/
│   └── app/
│       ├── services/
│       ├── app.ts
│       ├── app.html
│       ├── app.css
│       └── cesium-config.example.ts
│
├── scripts/
│   └── create-cesium-config.js
│
├── TravelSphere.Api/
│   ├── Data/
│   ├── Models/
│   ├── Options/
│   ├── Services/
│   ├── Migrations/
│   ├── Program.cs
│   └── TravelSphere.Api.csproj
│
├── package.json
└── README.md
```

## Running Locally

### Prerequisites

- Node.js and npm
- .NET 10 SDK
- PostgreSQL
- API credentials for the external services you want to use

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd travelsphere-client
```

### 2. Configure the Angular application

Create your local Cesium configuration using the example file:

```text
src/app/cesium-config.example.ts
```

Create `src/app/cesium-config.ts` with your own Cesium ion access token:

```typescript
export const CESIUM_ACCESS_TOKEN = 'YOUR_CESIUM_ION_TOKEN';
```

This configuration file is excluded from Git.

### 3. Start the Angular frontend

From the repository root:

```bash
npm install
npm start
```

Open:

```text
http://localhost:4200/
```

### 4. Configure the backend

Navigate to the backend project:

```bash
cd TravelSphere.Api
```

Configure local secrets using .NET User Secrets:

```bash
dotnet user-secrets set "ConnectionStrings:TravelSphere" "YOUR_POSTGRESQL_CONNECTION_STRING"
dotnet user-secrets set "OpenAI:ApiKey" "YOUR_OPENAI_API_KEY"
dotnet user-secrets set "Unsplash:AccessKey" "YOUR_UNSPLASH_ACCESS_KEY"
dotnet user-secrets set "Cloudinary:CloudName" "YOUR_CLOUDINARY_CLOUD_NAME"
dotnet user-secrets set "Cloudinary:ApiKey" "YOUR_CLOUDINARY_API_KEY"
dotnet user-secrets set "Cloudinary:ApiSecret" "YOUR_CLOUDINARY_API_SECRET"
```

Never commit API keys, passwords, or other credentials to GitHub.

### 5. Apply database migrations

If setting up a fresh database:

```bash
dotnet ef database update
```

### 6. Start the backend

From the backend project directory:

```powershell
$env:ASPNETCORE_ENVIRONMENT = "Development"
dotnet .\bin\Debug\net10.0\TravelSphere.Api.dll
```

The API runs at:

```text
http://localhost:5000
```

Run the frontend and backend in separate terminals.

## Deployment

TravelSphere is deployed using Render.

- The Angular frontend is hosted as a static site.
- The ASP.NET Core backend runs as a web service.
- PostgreSQL stores journal entries and location information.
- Cloudinary stores uploaded journal photos.
- API credentials are configured through backend environment variables.
- The Cesium access token is configured through the frontend build environment.

## Security Notes

- Keep API keys and secrets out of source control.
- Use environment variables or .NET User Secrets for sensitive configuration.
- Do not expose backend API credentials in Angular code.
- Keep local configuration files excluded from Git.

## Future Improvements

Potential enhancements include:

- User authentication and individual accounts.
- Private journals for different users.
- Journal photo galleries.
- Travel routes and itinerary planning.
- Improved destination recommendations.

## Author

Created by Xiaoxu

Full-stack travel exploration and journaling project.
