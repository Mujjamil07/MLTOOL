# 🔹 AutoML Development & Production Workflow

## 🚀 Quick Start

### Development Mode (Fast & Easy)
```bash
# Windows
dev_start.bat

# Linux/Mac
./dev_start.sh

# Or manually
npm run dev
```

### Production Mode (Single Server)
```bash
# Windows
prod_start.bat

# Linux/Mac
./prod_start.sh

# Or manually
npm run build-prod
```

---

## 🔹 Development Workflow (Fast & Easy)

### Why Separate Backend & Frontend?
- **Backend**: `localhost:5000` (FastAPI)
- **Frontend**: `localhost:3000` (React)
- **Proxy Setting**: React automatically forwards API calls to backend
- **Hot Reload**: Both servers restart automatically on code changes

### Setup Details

#### 1. Package.json Configuration
```json
{
  "scripts": {
    "dev": "concurrently \"npm run server\" \"npm run client\"",
    "server": "cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 5000",
    "client": "react-scripts start"
  },
  "proxy": "http://localhost:5000"
}
```

#### 2. CORS Configuration (Backend)
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### 3. API Calls (Frontend)
```javascript
// No need to specify full URL - proxy handles it
const response = await fetch('/api/upload-data', {
  method: 'POST',
  body: formData
});
```

---

## 🔹 Production Workflow (One Command, Single Server)

### How It Works
1. **Build Frontend**: `npm run build` creates optimized `build/` folder
2. **Backend Serves Frontend**: FastAPI serves static files from `build/`
3. **Single Port**: Everything runs on `localhost:5000`

### Setup Details

#### 1. Backend Static File Serving
```python
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

# Check if build folder exists (production mode)
build_path = Path("../build")
is_production = build_path.exists()

# Mount static files
if is_production:
    app.mount("/static", StaticFiles(directory="../build/static"), name="static")

# Catch-all route for React Router
@app.get("/{full_path:path}")
async def serve_react_app(full_path: str):
    if is_production:
        if full_path.startswith("static/"):
            return FileResponse(f"../build/{full_path}")
        return FileResponse("../build/index.html")
```

#### 2. Production Scripts
```json
{
  "scripts": {
    "build-prod": "npm run build && npm run server-prod",
    "server-prod": "cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 5000"
  }
}
```

---

## 📁 Project Structure

```
phase1_streamlit/
├── src/                    # React frontend source
├── backend/               # FastAPI backend
│   ├── main.py           # Main API server
│   └── requirements.txt  # Python dependencies
├── build/                # Production build (generated)
├── package.json          # Node.js dependencies & scripts
├── dev_start.bat         # Windows development script
├── dev_start.sh          # Linux/Mac development script
├── prod_start.bat        # Windows production script
└── prod_start.sh         # Linux/Mac production script
```

---

## 🔧 Available Commands

### Development Commands
```bash
npm run dev          # Start both backend & frontend
npm run server       # Start only backend
npm run client       # Start only frontend
```

### Production Commands
```bash
npm run build        # Build frontend only
npm run build-prod   # Build + start production server
npm run server-prod  # Start production server only
```

### Other Commands
```bash
npm start            # Start React dev server only
npm run test         # Run tests
npm run eject        # Eject from Create React App
```

---

## 🌐 Access URLs

### Development Mode
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Docs**: http://localhost:5000/docs

### Production Mode
- **Application**: http://localhost:5000
- **API Docs**: http://localhost:5000/docs

---

## 🔄 Workflow Comparison

| Aspect | Development | Production |
|--------|-------------|------------|
| **Servers** | 2 (Backend + Frontend) | 1 (Backend serves Frontend) |
| **Ports** | 3000 + 5000 | 5000 only |
| **Hot Reload** | ✅ Both servers | ❌ Manual restart |
| **Build Process** | ❌ Not needed | ✅ Optimized build |
| **Performance** | Fast development | Optimized for users |
| **Deployment** | ❌ Not suitable | ✅ Single server |

---

## 🚨 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process on port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

#### 2. CORS Errors
- Ensure proxy is set in `package.json`
- Check CORS origins in `backend/main.py`
- Verify backend is running on port 5000

#### 3. Build Errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

#### 4. Python Dependencies
```bash
cd backend
pip install -r requirements.txt
```

---

## 📝 Notes

- **Development**: Use `npm run dev` for fastest development experience
- **Production**: Use `npm run build-prod` for deployment-ready setup
- **API Calls**: Always use relative paths (proxy handles backend routing)
- **Environment**: Backend automatically detects production mode by checking for `build/` folder
- **Static Files**: Production mode serves optimized static files from `build/static/`








