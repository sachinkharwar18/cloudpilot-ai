☁️ CloudPilot AI
AI-Powered Cloud Infrastructure Management Platform
CloudPilot AI is a cloud infrastructure management platform designed to monitor servers, manage infrastructure, visualize performance metrics, and support intelligent load balancing and predictive workload analysis.


🚀 Features

Dashboard: Centralized infrastructure overview.


Server Management: Manage and monitor server resources.


Monitoring: View infrastructure monitoring information.


Load Balancing: Manage load-balancing strategies.


Predictive Analytics: Workload prediction API and analytics interface.


Authentication: User authentication and security.


Organization Management: Organization-based data management.


Alerts: View infrastructure alerts.


Cross-Platform Foundation: React frontend with Capacitor Android and iOS projects.


Containerization: Docker-based frontend and backend deployment.

🛠️ Technology Stack
Layer	Technologies
Frontend	React 18, TypeScript, Vite
Backend	Python, FastAPI
Database	SQLAlchemy, SQLite / PostgreSQL support
Authentication	JWT, Passlib
Analytics	Scikit-learn, Pandas, NumPy
API Communication	Axios
Deployment	Docker, Docker Compose
Mobile Framework	Capacitor
🏗️ Project Structure
cloudpilot-ai/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── .gitignore
⚙️ Getting Started
Prerequisites

Python 3.12+


Node.js 20+


npm


Docker Desktop (optional)

1. Clone Repository
git clone https://github.com/sachinkharwar18/cloudpilot-ai.git
cd cloudpilot-ai
2. Start Backend
cd backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload --port 8000
Backend API:
http://localhost:8000
Interactive API documentation:
http://localhost:8000/docs
3. Start Frontend
Open another terminal:
cd cloudpilot-ai/frontend

npm install
npm run dev
Open the Vite development URL shown in your terminal (usually http://localhost:5173).
4. Run with Docker
From the project root:
docker compose up --build
Frontend: http://localhost:3000
Backend API: http://localhost:8000
API Documentation: http://localhost:8000/docs
📡 Backend API Modules
The FastAPI application includes these modules:

Authentication


Organizations


Servers


Monitoring


Load Balancing


Predictions

📸 Screenshots
Add actual screenshots of your application here.
Suggested screenshots:

Dashboard


Server Monitoring


Load Balancer


Predictions


Alerts

🔮 Future Improvements

Advanced AI-based workload forecasting


Automated cloud resource scaling


AWS infrastructure integration


Real-time monitoring enhancements


Improved deployment and CI/CD automation


Comprehensive automated testing

👨‍💻 Author
Sachin Kharwar
GitHub: @sachinkharwar18
Project: CloudPilot AI

⭐ If you find this project interesting, consider giving it a star!
