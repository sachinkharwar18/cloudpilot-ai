# CloudPilot AI ☁️

### A smarter way to monitor and manage cloud infrastructure.

CloudPilot AI is a cloud infrastructure management platform built to make server monitoring and infrastructure management easier. It brings important operations together in one place, helping users monitor servers, track performance, manage workloads, and understand infrastructure activity through a centralized dashboard.

The project combines a React-based frontend with a Python FastAPI backend, with a focus on a clean interface, modular architecture, and room for future AI-driven infrastructure management.

---

## What can you do with CloudPilot AI?

- **Dashboard:** Get a centralized view of infrastructure activity and performance.
- **Server Management:** View and manage server-related information.
- **Monitoring:** Access infrastructure monitoring data and performance information.
- **Load Balancing:** Explore load-balancing strategies for distributing workloads.
- **Predictive Analytics:** Work with workload prediction and analytics features.
- **Authentication:** User authentication and security-related functionality.
- **Organization Management:** Organize infrastructure data around organizations.
- **Alerts:** View alerts related to infrastructure activity.
- **Cross-Platform Foundation:** React frontend with Capacitor-based Android and iOS project support.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Database | SQLAlchemy, SQLite / PostgreSQL configuration |
| Authentication | JWT, Passlib |
| API Communication | Axios |
| Analytics | Scikit-learn, Pandas, NumPy |
| Containerization | Docker, Docker Compose |
| Mobile Foundation | Capacitor |

---

## Project Structure

```text
cloudpilot-ai/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── loadbalancer.py
│   │   │   ├── monitoring.py
│   │   │   ├── organizations.py
│   │   │   ├── predictions.py
│   │   │   └── servers.py
│   │   │
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   │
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
│   │
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

---

## Getting Started

Want to run the project locally? Follow these steps.

### Prerequisites

Make sure you have the following installed:

- Python
- Node.js and npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sachinkharwar18/cloudpilot-ai.git

cd cloudpilot-ai
```

### 2. Set up the backend

```bash
cd backend

python -m venv venv
```

Activate the virtual environment:

**macOS / Linux**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend API:

`http://localhost:8000`

Interactive API documentation:

`http://localhost:8000/docs`

### 3. Set up the frontend

Open a new terminal from the project root:

```bash
cd frontend

npm install

npm run dev
```

Vite will display the local development URL in your terminal.

Open that URL in your browser to access the frontend.

---

## Backend API Modules

The backend is organized into separate modules to keep the application maintainable:

| Module | Responsibility |
|---|---|
| Authentication | User authentication |
| Servers | Server management |
| Monitoring | Infrastructure monitoring |
| Load Balancer | Load-balancing functionality |
| Predictions | Workload prediction |
| Organizations | Organization management |

---

## Screenshots

A few screenshots of the application will be added here to show the dashboard, monitoring interface, server management, and other important sections.

<!-- Add screenshots here after uploading them to the repository. -->

---

## Future Improvements

Some areas I would like to explore as the project evolves:

- More advanced workload prediction models.
- Automated cloud resource scaling.
- Integration with cloud providers such as AWS.
- Real-time monitoring improvements.
- Better deployment and CI/CD workflows.
- Expanded testing and reliability improvements.

---

## Why I Built This

I wanted to explore how cloud infrastructure management, backend development, frontend engineering, and machine learning concepts could come together in one project.

Building CloudPilot AI has given me an opportunity to work with React, FastAPI, database integration, API development, Docker, and application architecture while understanding the challenges involved in managing infrastructure.

This project is a work in progress, and I plan to keep improving it as I learn more.

---

## Author

**Sachin Kharwar**

B.Tech Computer Science & Engineering

- GitHub: [@sachinkharwar18](https://github.com/sachinkharwar18)
- Project Repository: [CloudPilot AI](https://github.com/sachinkharwar18/cloudpilot-ai)

---

If you find this project interesting, feel free to explore the repository or share your feedback.

⭐ Thanks for visiting CloudPilot AI!
