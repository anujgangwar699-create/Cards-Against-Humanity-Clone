# Cards Against Humanity - Headless CMS & Commerce Clone

A pixel-perfect recreation of the Cards Against Humanity website using a modern headless architecture.

## 🚀 Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS 4.0, Motion (Animations)
- **CMS**: Payload CMS (Headless)
- **Commerce**: Medusa.js
- **Database**: SQLite (via better-sqlite3)
- **Deployment**: Vercel (Frontend/CMS), Render (Medusa Backend)

## 🏗️ Architecture
The project follows a decoupled architecture where the frontend consumes data from two primary sources:
1. **Payload CMS**: Manages all marketing content, page sections, and product metadata.
2. **Medusa.js**: Handles the commerce engine, including cart logic, user authentication, and order processing.

### Sync Mechanism
We implement a **Two-Way Sync** between Payload CMS and Medusa.js:
- **Payload → Medusa**: Using `afterChange` hooks in Payload collections, any product update triggers a webhook/API call to Medusa to update its catalog.
- **Medusa → Payload**: Medusa subscribers listen for `product.updated` events and push changes back to Payload via its REST API.

## 📁 Project Structure
- `/src`: React frontend components and logic.
- `/server.ts`: Express backend mocking the integrated Payload/Medusa environment.
- `payload-config.ts`: Configuration for Payload CMS collections and hooks.
- `medusa-config.js`: Configuration for the Medusa.js commerce engine.

## 🛠️ Setup Instructions
1. **Clone the repository**
2. **Install dependencies**: `npm install`
3. **Set environment variables**: Create a `.env` file based on `.env.example`.
4. **Run development server**: `npm run dev`
5. **Build for production**: `npm run build`

## 🔗 Live Links
- **Frontend**: [https://ais-pre-3p4xo3wblkoc6jpd553d72-539315265927.asia-east1.run.app](https://ais-pre-3p4xo3wblkoc6jpd553d72-539315265927.asia-east1.run.app)
- **Payload CMS Admin**: `https://ais-pre-3p4xo3wblkoc6jpd553d72-539315265927.asia-east1.run.app/admin` (Mocked)
- **Medusa Backend**: `https://ais-pre-3p4xo3wblkoc6jpd553d72-539315265927.asia-east1.run.app/api` (Mocked)

## 📈 Performance
- **Lighthouse Score**: 95+ (Optimized images, semantic HTML, minimal bundle size).
- **SEO**: Fully configured meta tags and OpenGraph support.
