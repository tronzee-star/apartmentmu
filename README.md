# PropertyConnect Murang'a

A web-based property rental platform designed to connect landlords and prospective tenants within Murang'a County, Kenya.

## Features

### For Tenants
- **Property Search**: Search for rental properties by location, price, bedrooms, and property type
- **Property Details**: View detailed property information with multiple photographs
- **Save Properties**: Bookmark properties for later viewing
- **Viewing Requests**: Request physical property viewings with preferred dates and times
- **Messaging**: Communicate directly with landlords through the platform
- **Tenant Dashboard**: Track viewing requests, saved properties, and messages

### For Landlords
- **Property Management**: Add, edit, and delete property listings
- **Image Upload**: Upload multiple property photographs (via Cloudinary)
- **Vacancy Management**: Update property vacancy status
- **Viewing Requests**: Receive and manage tenant viewing requests
- **Messaging**: Communicate with prospective tenants
- **Landlord Dashboard**: Overview of properties, vacancies, and inquiries

### Platform Features
- **Location-Based**: Focused on 7 areas in Murang'a County (Mukuyu, Town, Pioneer, Catholic Area, Hill Top, Francfort, Prisons)
- **Property Types**: Apartments, Houses, Studios, Bed-sitters
- **Authentication**: Secure JWT-based authentication for tenants and landlords
- **Responsive Design**: Modern UI built with React and Tailwind CSS

## Tech Stack

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Flask** - Web framework
- **Flask-SQLAlchemy** - ORM
- **Flask-Migrate** - Database migrations
- **Flask-JWT-Extended** - JWT authentication
- **Flask-CORS** - CORS support
- **PostgreSQL** - Database
- **Cloudinary** - Image storage

## Project Structure

```
apartmentmu/
├── backend/
│   ├── app.py                 # Flask application entry point
│   ├── config.py              # Configuration settings
│   ├── extensions.py          # Flask extensions initialization
│   ├── models.py              # Database models
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example          # Environment variables template
│   ├── render.yaml           # Render deployment config
│   └── routes/
│       ├── auth.py           # Authentication endpoints
│       ├── properties.py     # Property CRUD endpoints
│       ├── viewing_requests.py  # Viewing request endpoints
│       ├── messages.py       # Messaging endpoints
│       └── saved_properties.py  # Saved properties endpoints
└── frontend/
    ├── index.html            # HTML entry point
    ├── package.json          # Node dependencies
    ├── vite.config.js        # Vite configuration
    ├── tailwind.config.js    # Tailwind configuration
    ├── vercel.json          # Vercel deployment config
    └── src/
        ├── main.jsx          # React entry point
        ├── App.jsx           # Main app component
        ├── index.css         # Global styles
        ├── context/
        │   └── AuthContext.jsx  # Authentication context
        ├── components/
        │   ├── Navbar.jsx
        │   ├── PropertyCard.jsx
        │   └── ProtectedRoute.jsx
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── SearchResults.jsx
        │   ├── PropertyDetails.jsx
        │   ├── TenantDashboard.jsx
        │   ├── LandlordDashboard.jsx
        │   ├── Messages.jsx
        │   └── SavedProperties.jsx
        └── utils/
            └── api.js        # Axios instance
```

## Getting Started

### Prerequisites
- Node.js 18+
- Python 3.9+
- PostgreSQL
- Cloudinary account (for image uploads)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your configuration:
```
APP_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=postgresql://username:password@localhost:5432/propertyconnect
CORS_ORIGINS=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

5. Apply database migrations:
```bash
flask --app app db upgrade
```

6. Run the Flask server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get single property
- `POST /api/properties` - Create property (landlord only)
- `PUT /api/properties/:id` - Update property (landlord only)
- `DELETE /api/properties/:id` - Delete property (landlord only)
- `GET /api/properties/landlord` - Get landlord's properties
- `POST /api/properties/upload-image` - Upload image to Cloudinary

### Viewing Requests
- `POST /api/viewing-requests` - Create viewing request (tenant only)
- `PUT /api/viewing-requests/:id` - Update viewing request status (landlord only)
- `GET /api/viewing-requests/tenant` - Get tenant's viewing requests
- `GET /api/viewing-requests/landlord` - Get landlord's viewing requests
- `DELETE /api/viewing-requests/:id` - Delete viewing request (tenant only)

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/conversations` - Get user conversations
- `GET /api/messages/:userId` - Get messages with specific user
- `PUT /api/messages/:id/read` - Mark message as read
- `GET /api/messages/unread-count` - Get unread message count

### Saved Properties
- `POST /api/saved` - Save property (tenant only)
- `DELETE /api/saved/:propertyId` - Remove saved property (tenant only)
- `GET /api/saved` - Get saved properties (tenant only)
- `GET /api/saved/:propertyId/check` - Check if property is saved

## Deployment

### Recommended: Vercel + Render + PostgreSQL

The repository includes Vercel configuration for the React/Vite frontend and a Render Blueprint at `backend/render.yaml` for the Flask API and PostgreSQL database.

1. Push the project to a private GitHub repository.
2. In Vercel, import the repository and set **Root Directory** to `frontend`. Use `npm run build` and `dist` if prompted; note the Vercel domain assigned to the project.
3. In Render, create a Blueprint from the repository using `backend/render.yaml`. It creates a web service and PostgreSQL database. The Blueprint uses `backend` as the service root directory and runs database migrations before starting Gunicorn.
4. In Render, set `CORS_ORIGINS` to the exact Vercel frontend origin, such as `https://your-project.vercel.app` (no trailing slash). Add any custom frontend domain as another comma-separated origin. Add the three Cloudinary credentials if property image uploads are needed.
5. In Vercel, set `VITE_API_URL` in the production environment to the backend's full API prefix, for example `https://propertyconnect-backend.onrender.com/api`, then redeploy the frontend.
6. Check `https://your-backend.onrender.com/api/health`, then test registration, login, property search, uploads, and saved properties. Keep all secrets in the hosting provider's environment settings; never put production values in Git or a `VITE_*` variable.

The Render Blueprint generates `SECRET_KEY` and `JWT_SECRET_KEY` values and provisions PostgreSQL. Do not use SQLite for production: its local file is not appropriate for persistent data on an ephemeral web-service filesystem. Back up the database before running migrations on any database that already contains data.

### Other hosting options

- **Frontend:** Vercel is the simplest fit for this Vite SPA; Netlify or Cloudflare Pages can also serve the `frontend/dist` build. Configure `VITE_API_URL` on whichever frontend host you choose.
- **Backend:** Render is the easiest fit for the included Blueprint. Railway, Fly.io, or a managed container host can run the Flask app with Gunicorn; configure the same environment variables and run `python -m flask --app app db upgrade` before starting `python -m gunicorn app:app`.
- **Database:** Use managed PostgreSQL from Render, Neon, Supabase, or Railway. Keep it private and use the provider's SSL-enabled connection string. Cloudinary remains the image store; uploaded files should not be stored on the backend's local filesystem.

## Environment Variables

### Backend (.env)
- `APP_ENV` - Set to `production` in deployment; production requires explicit secrets
- `SECRET_KEY` - Flask secret key
- `JWT_SECRET_KEY` - JWT secret key
- `DATABASE_URL` - PostgreSQL connection string
- `CORS_ORIGINS` - Comma-separated frontend origins allowed to call the API
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

### Frontend
- `VITE_API_URL` - Backend API prefix, including `/api` (for example `https://your-backend.onrender.com/api`). Leave unset for local development, where Vite proxies `/api` to Flask.

## Future Enhancements

- M-Pesa integration for rent payments
- Digital rental agreements
- Interactive maps for property locations
- Automated notifications (email/SMS)
- Subscription plans for landlords
- AI-powered property recommendations
- Real-time chat with WebSockets
- Property verification badges
- Advanced analytics dashboard

## Copyright and License

Copyright © 2026 Bonfas Ogaro. All Rights Reserved.

This project, including its source code, design, user interface, graphics, documentation, and other original materials, is the intellectual property of the project owner.

**Restrictions:**

- No unauthorized copying, reproduction, or redistribution of this project's source code.
- No modification, republishing, or commercial use without prior written permission from the copyright owner.
- No unauthorized use of the project's branding, design, or other original assets.

Permission to use, copy, modify, or distribute any part of this project must be obtained from the copyright owner.

All rights reserved.

## Support

For support, please contact the development team or open an issue on GitHub.
