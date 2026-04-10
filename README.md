# FastCart

FastCart is a fast, responsive e-commerce web application featuring a React frontend and an Express Node.js backend. It includes modern integrations like Firebase for authentication and Clarifai.

## Project Structure

This project is structured as a monorepo with separate directories for the client and server code:

- `frontend/`: The React-based user interface.
- `backend/`: The Node.js Express server that serves product data.

## Technologies Used

**Frontend**
- **React 18** (bootstrapped with Create React App)
- **Framer Motion** for smooth UI animations
- **Lucide React** for beautiful iconography
- **Firebase** for backend services / authentication
- **Clarifai Integration**
- **Axios** for API requests

**Backend**
- **Node.js**
- **Express**
- **CORS**

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher recommended)
- **npm** (comes with Node.js)

## Getting Started

Follow these instructions to set up the project locally.

### 1. Installation

From the root `FastCart` directory, install all required dependencies for the root, frontend, and backend packages:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
npm install --prefix frontend

# Install backend dependencies
npm install --prefix backend
```

### 2. Running Locally

You can manage the servers easily using the npm scripts defined in the root `package.json`.

**Start the Backend Server** (runs on `http://localhost:5000`):
```bash
npm run start:backend
```

**Start the Frontend Development Server** (runs on `http://localhost:3000` by default):
```bash
npm run start
```

The frontend application uses a proxy (configured in `frontend/package.json`) to forward API requests to the backend on port 5000.
