# NutriScan AI - Product Analyzer

NutriScan AI is a full-stack production-ready AI application that analyzes product ingredients (like food, cosmetics, cleaning supplies) from photos of their backside labels. It uses the OpenAI API to extract ingredients, detect harmful chemicals, generate safety scores, and provide professional recommendations.

## Project Structure

This is a full-stack project with separate frontend and backend directories:

*   **`frontend/`**: Vite + React + Framer Motion (for professional UI animations)
*   **`backend/`**: Node.js + Express + Multer + OpenAI SDK

## Installation & Setup Instructions

### 1. Backend Setup

The backend handles image processing and API communication with OpenAI.

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set up your Environment Variables:
    *   Open the `backend/.env` file.
    *   Replace the placeholder with your actual OpenAI API Key.
4.  Start the Backend Server:
    ```bash
    npm start
    ```
    *(Or run `node server.js`)*
    The server will start on `http://localhost:5000`.

### 2. Frontend Setup

The frontend provides a responsive, professional UI for image upload, camera capture, and dashboard results.

1.  Navigate to the frontend directory from the project root:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Frontend Development Server:
    ```bash
    npm run dev
    ```
4.  Open your browser to the URL provided (usually `http://localhost:5173`).

## Environment Variable Setup

The only required environment variable is for the backend to securely access the OpenAI API.

File: `backend/.env`

```env
OPENAI_API_KEY=your_actual_api_key_here
PORT=5000
```

*Note: Never commit your actual API key to version control. The `.env` file should be ignored in `.gitignore`.*

## Features Implemented

*   **Proper Architecture:** Complete frontend and backend separation.
*   **Image Capture:** Scan product backside using the device camera or upload an image file.
*   **Secure API Integration:** AI analysis runs entirely on the backend, protecting your API keys.
*   **Structured AI Data:** Generates precise JSON responses containing:
    *   Product Name & Category
    *   Important & Harmful Ingredients
    *   Benefits, Side Effects, Pros, and Cons
    *   Safety Score & Recommendation
*   **Professional UI:** Modern, dynamic design utilizing Framer Motion for smooth animations, glassmorphism, responsive dashboard layout, and error/loading states.
