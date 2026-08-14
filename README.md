# RailMind AI 🚆🇮🇳

### AI-powered precise train traffic control for SIH25022

RailMind AI is an AI-powered railway traffic decision-support system that predicts train delays, detects potential conflicts, analyzes network-wide ripple effects, and recommends efficient traffic-management actions.

Instead of considering a delayed train in isolation, RailMind evaluates how a disruption can propagate through connected railway sections and provides an explainable recommendation for the next control action.

## Features

- India-inspired railway network visualization
- Train and section monitoring
- Delay propagation and ripple analysis
- Conflict detection
- What-if disruption simulation
- Priority-aware traffic recommendations
- Network impact scoring
- Explainable recommendations with confidence scores
- Human-in-the-loop action approval
- REST API for simulation and decision support

## Technology

- Frontend: HTML, CSS, JavaScript
- Backend: Python, FastAPI
- Decision engine: Python-based simulation and rule engine
- Data: JSON-based railway simulation dataset
- Testing: Pytest

## Project Structure

```text
RailMind-AI/
├── backend/
│   ├── main.py
│   ├── engine.py
│   ├── models.py
│   └── data/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── docs/
│   └── architecture.md
├── tests/
│   └── test_engine.py
├── README.md
├── requirements.txt
└── .gitignore
```

## Running the project

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn backend.main:app --reload
```

For the frontend:

```bash
python -m http.server 5500 --directory frontend
```

Then open the local frontend server in a browser.

## Architecture

```text
Train / Network State
        ↓
Delay & Disruption Analysis
        ↓
Ripple Effect Prediction
        ↓
Conflict Detection
        ↓
Priority & Impact Analysis
        ↓
Explainable Recommendation
        ↓
Controller Approval
```

## Future Scope

- Real-time train tracking and GPS integration
- Railway signalling and timetable data integration
- Platform and track occupancy feeds
- Weather and infrastructure condition data
- Predictive maintenance integration
- Advanced ML models for historical delay prediction
- Digital-twin based railway simulation
- Production-grade authentication, logging and safety validation

## Disclaimer

This repository is a simulation and decision-support prototype developed for SIH25022. It is not connected to real railway signalling or movement-authority systems and is not intended for operational railway control.
