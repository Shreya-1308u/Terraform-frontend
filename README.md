# Terraform Code Generator - Frontend

A beautiful, production-ready frontend for the Terraform Code Generator. Convert natural language descriptions into production-ready Terraform infrastructure code using AI-powered multi-agent systems.

## ✨ Features

- 🎨 **Modern UI**: Beautiful gradients, animations, and interactive elements
- ⚡ **Real-time Generation**: Synchronous Terraform code generation with instant feedback
- 📁 **File Management**: View, copy, and download generated Terraform files
- 📊 **Job History**: Track all your generation jobs with detailed status
- 🎯 **Multi-Cloud Support**: AWS, Azure, and Google Cloud Platform
- 📱 **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- 🎭 **Dark Mode**: Full dark mode support

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed ([download here](https://nodejs.org/))
- Your Terraform Generator backend running (default: http://localhost:8000)

### Installation

1. **Extract/Clone the project to your local machine**

   ```bash
   # Navigate to your desired directory
   cd /path/to/your/projects
   
   # If you have the code, extract it here
   # The folder structure should be:
   # terraform-generator-frontend/
   # ├── src/
   # ├── public/
   # ├── package.json
   # └── ...
   ```

2. **Install dependencies**

   ```bash
   # Navigate to the project directory
   cd terraform-generator-frontend
   
   # Install all required packages
   npm install
   ```

3. **Configure the API endpoint**

   Create a `.env` file in the root directory:

   ```bash
   # Create .env file
   touch .env
   ```

   Add your backend API URL:

   ```env
   VITE_API_URL=http://localhost:8000
   ```

   If your backend is running on a different port or host, update accordingly:
   ```env
   VITE_API_URL=http://your-backend-host:port
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   The application will open at: **http://localhost:8080**

## 📁 Folder Structure

```
terraform-generator-frontend/
├── src/
│   ├── components/          # React components
│   │   ├── ui/             # shadcn UI components
│   │   ├── Header.tsx      # Header component
│   │   ├── HeroSection.tsx # Hero section
│   │   ├── GeneratorForm.tsx
│   │   ├── ResultsDisplay.tsx
│   │   └── JobHistory.tsx
│   ├── pages/              # Page components
│   │   ├── Index.tsx       # Main page
│   │   └── NotFound.tsx    # 404 page
│   ├── types/              # TypeScript types
│   │   └── terraform.ts
│   ├── lib/                # Utilities
│   │   ├── api.ts          # API functions
│   │   └── utils.ts
│   ├── hooks/              # Custom React hooks
│   ├── App.tsx             # Main App component
│   ├── index.css           # Global styles
│   └── main.tsx            # Entry point
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies
├── tailwind.config.ts      # Tailwind configuration
├── tsconfig.json           # TypeScript config
├── vite.config.ts          # Vite configuration
└── .env                    # Environment variables (create this)
```

## 🛠️ Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🔌 API Integration

The frontend connects to three main endpoints:

1. **POST /api/v1/generate** - Generate Terraform code
2. **GET /api/v1/jobs** - List all jobs
3. **GET /api/v1/jobs/{job_id}/download** - Download generated code

Ensure your backend is running and accessible at the URL specified in `.env`.

## 🎨 Customization

### Change Colors

Edit `src/index.css` to modify the color scheme:

```css
:root {
  --primary: 210 75% 45%;  /* Main brand color */
  --secondary: 210 15% 92%; /* Secondary color */
  /* ... more variables */
}
```

### Modify Animations

Edit `tailwind.config.ts` to add or modify animations:

```typescript
animation: {
  "fade-in": "fade-in 0.5s ease-out",
  // Add your custom animations
}
```

## 📦 Production Build

1. **Build the project**

   ```bash
   npm run build
   ```

   This creates an optimized build in the `dist/` folder.

2. **Preview the build**

   ```bash
   npm run preview
   ```

3. **Deploy**

   Upload the contents of `dist/` to your hosting provider (Vercel, Netlify, AWS S3, etc.)

## 🐛 Troubleshooting

### API Connection Issues

- Verify your backend is running: `curl http://localhost:8000/health`
- Check the `VITE_API_URL` in your `.env` file
- Check browser console for CORS errors
- Ensure backend has CORS enabled for your frontend URL

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf .vite
```

## 🤝 Backend Integration

Make sure your FastAPI backend has CORS enabled:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:8000` |

## 🚢 Deployment

### Vercel

```bash
vercel --prod
```

### Netlify

```bash
netlify deploy --prod
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "run", "preview"]
```

## 📄 License

This project is part of the Terraform Code Generator system.

## 🙏 Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure backend is running and accessible
4. Verify `.env` configuration

---

Built with ❤️ using React, TypeScript, Tailwind CSS, and Vite
