# PlanCity

Repository: https://github.com/emmanuelarchi30-alt/plantcity

PlanCity is a platform for discovering local events and experiences designed to help users explore activities, save favorites, and manage their profile in a clear and modern way. The application combines a robust REST API in NestJS with a frontend in React + Vite, with a premium dark visual language and glassmorphism-inspired styling influenced by the aesthetic of iPhone.

I developed this app with the goal of creating a fast, visually appealing, and useful experience for both users and administrators. The idea was that anyone could browse events, discover categories, reserve or save content, and that the team behind the platform could also manage it without friction.

---

## 1. Project objective

The goal of PlanCity was to create a complete solution for:

- discovering events by category and date
- viewing full details of each activity
- saving favorites
- signing in and registering with secure authentication
- managing profiles with editable name and avatar
- reserving or activating purchase-related actions depending on the event flow
- allowing administrators to manage users, categories, and events
- offering a modern interface with a premium visual style in dark mode

What began as an event portal idea became a functional platform with real authentication flows, roles, catalog management, and polished visual experience.

---

## 2. Technology stack

### Backend
- Node.js
- NestJS
- TypeScript
- TypeORM
- PostgreSQL / Supabase
- JWT for authentication
- Swagger for API documentation

### Frontend
- React
- Vite
- TypeScript
- React Router
- Axios
- Modern CSS and custom visual design

### Infrastructure and utilities
- PostgreSQL as the main database
- Supabase as infrastructure and database connection provider
- TypeORM migrations to version the schema
- Validation with class-validator
- Seed data for development environment

---

## 3. Real problems I faced and how I solved them

During development, there were several significant challenges. They were not only UI bugs; many came from the database, consistency between frontend and backend, and the actual user experience.

### 3.1. The page was not loading properly

There were times when the app became static or did not respond as expected. The cause was not always a broken component; often it came from inconsistent data, duplicate files, and issues in the auth context flow and rendering pipeline.

What I did:
- reviewed the real project structure
- removed and fixed duplicate files, routes, and components that were causing ambiguity
- revalidated the rendering and authentication flow
- stabilized the app so the frontend and backend could work together without conflicts

### 3.2. Categories and events were not showing images

This was one of the most visible problems for the user: the app looked incomplete because many cards had empty or broken images. After tracing the source, I found that the real `categories` table did not have the `image_url` column in the schema, and several records were missing valid image URLs.

What I did:
- added the `image_url` column to the `Category` entity
- added the property to the create and update DTOs
- updated the service to assign a default image when the value is empty or invalid
- created a migration to populate the existing data
- added a visual fallback so cards do not remain blank

This was a key fix because the issue was not mainly in the interface; the real data was incomplete.

### 3.3. The event “Taller de Cerámica Artesanal” was not displaying an image

This was a clear example that the issue was not only in rendering but in data consistency. The event existed, but the URL or media structure was not aligned with what the frontend expected.

What I fixed:
- added a normalization flow for event images
- validated the first available image
- added a fallback for the poster/gallery
- kept the seeding with real and stable Unsplash URLs for demo projects

### 3.4. The default avatar had a feminine style and was not neutral

At first, the generated default avatar had a style that made it look feminine. I wanted it to be generic and neutral so it would work better for any user.

What I did:
- changed the default avatar generation to a neutral style
- kept the same pattern across the frontend and backend to avoid inconsistencies
- validated that the fallback image would always render consistently

### 3.5. The profile did not save correctly

This was a critical issue because users could type an image URL, but it would not persist. At first it looked like a form bug, but the real cause was backend validation and database connectivity issues.

What I fixed:
- validated that only real URLs or valid base64 images are saved
- added clearer error messages for the user
- ensured the avatar is normalized before saving
- reviewed the real PostgreSQL/Supabase connectivity and left the root cause visible and traceable

### 3.6. The database connection was failing due to network/DNS issues

When the connection to Supabase failed, the real error appeared:

`getaddrinfo EAI_AGAIN aws-0-us-east-1.pooler.supabase.com`

This meant the backend could not resolve or connect to the database. Even though the issue was technical and outside the UI layer, it was a real reason why profile updates failed and the API returned errors.

What I did:
- reviewed the connection flow
- validated the `DATABASE_URL` configuration
- clarified that the issue was connectivity, not just form logic

### 3.7. Lack of consistency between the database schema and frontend DTOs

There were several spots where the backend and frontend were out of sync: missing fields, unexpected properties, DTOs without proper validation, and inconsistent types.

What I improved:
- aligned entities and DTOs
- validated the user schema
- fixed the serialization of the user response
- ensured avatar and last-login data are handled correctly

### 3.8. Visual design and light/dark theme

The application looked good in dark mode, but when switched to light mode, readability dropped and the glassmorphism effect did not feel consistent. This made the interface feel fragmented.

What I adjusted:
- kept a base palette with black, dark gray, and subtle warm tones
- improved text contrast and element readability
- reinforced the translucent glass aesthetic to make it feel more premium
- created a style closer to the feel of a modern iPhone interface

---

## 4. Implemented features

### Authentication and roles
- user registration
- login with JWT
- access control by roles (`admin` and `user`)
- predefined leader user: `emmanuel@gmail.com`

### Users
- editable profile
- configurable name
- configurable avatar via URL or base64
- neutral default avatar fallback
- user statistics view for administrators
- user management from the admin panel

### Events
- event listing
- event detail page
- category filtering
- image and video display
- prices formatted in COP
- favorites actions

### Categories
- category listing
- category detail page
- images per category
- fallback if an image is missing

### Administration
- category management
- event management
- user management
- role-based access control

---

## 5. Project structure

```text
plancity-project/
├── backend/
│   ├── src/
│   │   ├── common/
│   │   ├── migrations/
│   │   ├── modules/
│   │   ├── app.module.ts
│   │   ├── data-source.ts
│   │   ├── main.ts
│   │   └── ...
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── README.md
├── seed-database.ts
├── package.json
├── .gitignore
└── README.md
```

---

## 6. Prerequisites

You need the following installed:

- Node.js 18+ or 20+
- npm
- PostgreSQL access or a configured Supabase project

---

## 7. Local setup

### 7.1. Backend

Go to the `backend` folder and install dependencies:

```bash
cd backend
npm install
```

Create your `.env` file from `.env.example`:

```bash
cp .env.example .env
```

Fill in the following values:

```env
DATABASE_URL=postgresql://usuario:password@host:puerto/dbname
JWT_SECRET=your_super_secure_secret
JWT_EXPIRES_IN=1d
PORT=3000
```

If using Supabase, the format is typically:

```env
DATABASE_URL=postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres
```

Then apply the migrations:

```bash
npm run migration:run
```

And start the backend in development mode:

```bash
npm run start:dev
```

### 7.2. Frontend

From the project root or the `frontend` folder, install dependencies and start the app:

```bash
cd frontend
npm install
npm run dev
```

The frontend is usually available at:

```bash
http://localhost:5173
```

The backend API usually runs at:

```bash
http://localhost:3000
```

---

## 8. Available scripts

### Backend

```bash
npm run build
npm run start
npm run start:dev
npm run test
npm run test:e2e
npm run migration:run
npm run migration:generate
npm run migration:revert
```

### Frontend

```bash
npm run dev
npm run build
npm run preview
```

---

## 9. Credentials and roles

A default admin user is created in the database for testing:

- Email: `emmanuel@gmail.com`
- Password: `Emmanuel123!`

This user is used as the leader and has early access in the platform. I had to define this clearly in the permissions logic so the leader role is detected correctly.

---

## 10. How the solution worked in practice

I worked on the app from both the user and admin points of view:

- the user can sign up or log in
- can save favorite events
- can edit their profile and avatar
- can view exclusive content if they are the leader
- the admin can manage users, events, and categories
- the system adapts the UI according to role and authentication state

The goal was for the app to feel modern, smooth, useful, and clear, not just functional.

---

## 11. The hardest issues to fix

The most difficult points were:

1. syncing the backend with the real database
2. fixing missing images in events and categories
3. completing the user schema and profile fields
4. correcting the role and leader logic
5. ensuring image URLs were validated and not destroyed
6. making the UI feel premium without sacrificing readability and contrast

In other words, I was not just fixing components; I was fixing the integrity of the entire system.

---

## 12. Current status

The app is in a functional and stable state for the main flow:

- authentication
- event catalog
- categories
- user profile
- favorites
- admin management
- improved visual design
- avatar validation
- image fallback handling

---

## 13. Final recommendations

If you continue working on the app, I recommend:

- keeping the database managed via migrations and avoiding manual schema edits in production
- using real and stable URLs for event and category images
- always validating `DATABASE_URL` connectivity before debugging the UI
- keeping role logic explicit and clear
- avoiding inconsistent or duplicated frontend data

---

## 14. Conclusion

PlanCity is not only an event app; it is a complete product exercise: frontend, backend, authentication, roles, database, visual design, and resolution of real integration issues.

I focused on turning a functional idea into an app with coherence, order, and stronger user experience. Much of the work was not just writing code, but understanding why things were failing, fixing the root cause, and leaving the final experience much more professional.

---

## 15. License

This project is intended for internal team/development use and can be adapted to the specific needs of the business or client.
>>>>>>> 857e34b (Initial commit for PlanCity)
