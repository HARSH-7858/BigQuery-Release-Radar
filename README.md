# BigQuery Release Radar

A modern, responsive, and glassmorphic web application built with Python Flask and vanilla HTML/CSS/JavaScript. It automatically parses and tracks Google Cloud BigQuery Release Notes, provides categorization and full-text search, and enables easy draft sharing of specific updates directly to X/Twitter.

## Project Structure

- `app.py`: Python Flask backend that fetches and parses the BigQuery release notes XML feed dynamically.
- `templates/index.html`: Fully styled modern glassmorphic web interface layout.
- `static/style.css`: Clean dark theme with rich HSL colors, timeline designs, custom badges, and smooth animations.
- `static/script.js`: Client-side logic for real-time search, category pill filtering, loading states, stats bar syncing, and interactive mock tweet composer modal.
- `requirements.txt`: Python package dependencies.
- `README.md`: Project documentation.

## Getting Started

### 1. Prerequisites

Make sure you have Python 3 installed. You can check it by running:
```bash
python --version
```

### 2. Install Dependencies

Install the required Python packages:
```bash
pip install -r requirements.txt
```

### 3. Run the Application

Start the Flask development server:
```bash
python app.py
```

Open your web browser and navigate to:
[http://127.0.0.1:5000](http://127.0.0.1:5000)

## Features

- **Dynamic Feed Parsing**: Directly pulls and structures the latest XML feed from Google Cloud.
- **Categorization**: Groups release items by Feature, Change, Issue, Announcement, and Breaking.
- **Visual Analytics Dashboard**: Visual summary count of updates with synchronised filter controls.
- **Instant Search & Filter**: Real-time client-side search across all updates.
- **Draft & Tweet on X**: Select any specific release item to open a mock tweet composer modal with character limits, live progress rings, and standard URL intent mapping.
- **Responsive Layout**: Fluid design tailored for mobile, tablet, and desktop screens.
