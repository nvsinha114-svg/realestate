# Real Estate Marketplace Application

This repository contains the code for a comprehensive Real Estate Marketplace Application, built using Angular for the frontend and Spring Boot for the backend. The live website is accessible [here](https://real-estate-marketplace-pi.vercel.app/), and it has undergone more than 100 commits.

## Features

- **Browse and filter real estate listings:** Explore a diverse range of property listings.
- **Search for properties:** Utilize various criteria to find properties tailored to your needs.
- **User authentication and authorization:** Securely manage access to the application.
- **Add new properties:** Easily contribute new properties to the platform.
- **Edit and delete existing property listings:** Maintain accurate and up-to-date information.
- **User profiles and related information:** Displays user profiles.
- **Detailed property information:** Shows detailed information about a specific property.
- **Image upload for property listings:** Handles the uploading of images for property listings.
- **Alerts and notifications:** Handles and displays alerts or notifications to users.
- **Image carousel:** Implements a carousel for showcasing multiple images.
- **Loading spinner:** Indicates loading or processing status with a spinner.

## Technologies Used

### Front End:

- Angular
- TypeScript
- TailwindCSS (CSS framework for styling)
- Swiper (JavaScript slider library)

### Back End:

- Spring Boot
- Spring Security
- Spring Data JPA

### Database:

- MySQL Database

## Pages

- **Home page**
- **Search page**
- **Property details page**
- **Profile page**
- **Login page**
- **Sign up page**
- **Add property page**
- **Update property page**

## Screenshots

### Hero Section
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/e6f0c16d-0aa4-4f1f-9d3c-e26f0d934dc8" alt="Hero Section" width="800" height="auto">

---

### Home Page
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/3c1a8bb3-02c3-4676-b087-153a5601664a" alt="Home Page" width="800" height="auto">

---

### Search Page
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/19943110-c12f-443f-aec8-56c043e4a2ce" alt="Search Page" width="800" height="auto">

---

### Property Details
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/a2d4d9a5-ae6e-479e-8ea7-458429446fd4" alt="Property Details" width="800" height="auto">

---

### Profile
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/057bcf9a-f3d5-4d95-ac0b-79fb6ddd67ef" alt="Profile" width="800" height="auto">

---

### Sign Up
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/76fcc96e-6663-48f1-8ed4-905016dc6d15" alt="Sign Up" width="800" height="auto">

---

### Login
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/c3628363-761e-4c65-8b33-c23b1bc3d40f" alt="Login" width="800" height="auto">

---

### Add Property Page
<img src="https://github.com/Aymen-Nacer/Sorting-Algorithms-Visualizer/assets/67188835/8885cca3-4c37-4ffa-bd2a-4eb5ab1c1b5e" alt="Add Property Page" width="800" height="auto">

---

## AI Features Integration

The application integrates Spring AI with OpenAI to provide intelligent features.

### AI Endpoints

All AI endpoints are secured under `/api/ai/**` and require a valid JWT passed in the `access_token` cookie:

- `POST /api/ai/generate-description` - Generates a professional property description and features based on its details.
- `POST /api/ai/analyze-document` - Performs AI-assisted analysis of deeds, contracts, or lease agreements.
- `POST /api/ai/analyze-investment` - Computes deterministic investment metrics in Java (rental yield, ROI, price/sqft) and passes them to AI for market interpretation.
- `POST /api/ai/compare-properties` - Compares multiple listings side-by-side.
- `POST /api/ai/chat` - Interactive real estate AI assistant.

### Setup and Environment Variables

1. Add your OpenAI API key to the environment:
   ```env
   OPENAI_API_KEY=your-openai-api-key-here
   ```
2. Configure properties in `src/main/resources/application.properties`:
   - `spring.ai.openai.api-key=${OPENAI_API_KEY}`
   - `spring.ai.openai.chat.options.model=gpt-3.5-turbo`

### AI Limitations & Disclaimers

- **AI-Assisted Investment Analysis — Not Financial Advice**: AI investment recommendations and ratings are based on static calculations and estimates. Users should consult a certified financial advisor before making decisions.
- **AI-assisted analysis — Final verification by Admin/Registrar**: AI does not declare documents legally valid or invalid. Final verification must be performed by human administrators or registrars.
- **Graceful Fallback**: If the API key is missing, incorrect, or quota is exhausted, the backend falls back to deterministic local rule-based heuristics to ensure application uptime.


