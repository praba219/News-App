# 📰 Global News Hub

<div align="center">

**A stunning, production-ready news platform powered by NewsAPI**

[![Made with Flask](https://img.shields.io/badge/Made%20with-Flask-blue.svg)](https://flask.palletsprojects.com/)
[![NewsAPI](https://img.shields.io/badge/Powered%20by-NewsAPI-orange.svg)](https://newsapi.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

[Features](#features) • [Installation](#installation) • [Usage](#usage) • [API](#api-endpoints) • [Screenshots](#screenshots)

</div>

---

## ✨ Features

### 🎨 **Premium Design**
- **Glassmorphism UI** with vibrant gradient accents
- **Dark/Light Theme** with smooth transitions
- **Responsive Design** optimized for all devices
- **Smooth Animations** and micro-interactions
- **Modern Typography** using Inter and Outfit fonts

### 🔍 **Advanced Search**
- **Keyword Search** with real-time suggestions
- **Multi-language Support** (9+ languages)
- **Date Range Filtering** for historical articles
- **Sorting Options** (Latest, Relevancy, Popularity)
- **Customizable Results** (20-100 articles per page)

### 🎯 **Smart Features**
- **Trending Topics** quick-select chips
- **Article Bookmarking** with local storage
- **Search History** tracking
- **Toast Notifications** for user feedback
- **Skeleton Loaders** for smooth UX
- **Back to Top** floating button
- **Keyboard Shortcuts** (Ctrl+K to search)

### ⚡ **Performance**
- **Response Caching** (5-minute TTL)
- **Lazy Image Loading** for faster page loads
- **Optimized API Calls** to reduce rate limits
- **Error Handling** with graceful fallbacks
- **Health Check** endpoint for monitoring

---

## 🚀 Installation

### Prerequisites
- Python 3.8 or higher
- NewsAPI key ([Get one free here](https://newsapi.org/register))

### Quick Start

1. **Clone the repository**
   ```bash
   cd "c:\Users\prabashi\Downloads\NewsAPI 2"
   ```

2. **Create a virtual environment** (recommended)
   ```bash
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   
   Create a `.env` file in the project root:
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your NewsAPI key:
   ```env
   NEWS_API_KEY=your_actual_api_key_here
   FLASK_ENV=development
   FLASK_DEBUG=True
   CACHE_TTL=300
   ```

5. **Run the application**
   ```bash
   python app.py
   ```

6. **Open your browser**
   
   Navigate to: `http://localhost:5000`

---

## 🎯 Usage

### Basic Search
1. Enter keywords in the search box (e.g., "technology", "climate change")
2. Select language and sorting preference
3. Click "Search News"

### Advanced Filters
1. Click "Advanced Filters" to expand options
2. Set date range for articles
3. Choose number of results per page
4. Apply filters

### Trending Topics
- Click any trending topic chip for instant results
- Topics include: Technology, Business, Sports, Entertainment, Science, Health, Politics

### Bookmarking
- Click the ★ icon on any article card to bookmark
- Bookmarks are saved locally in your browser
- Click again to remove bookmark

### Theme Toggle
- Click the theme toggle button in the header
- Preference is automatically saved

---

## 📡 API Endpoints

### `GET /api/news`
Get news articles based on search criteria.

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `q` | string | Search keyword | `technology` |
| `language` | string | Language code (en, es, fr, etc.) | `en` |
| `sortBy` | string | Sort order (publishedAt, relevancy, popularity) | `publishedAt` |
| `from` | string | Start date (YYYY-MM-DD) | - |
| `to` | string | End date (YYYY-MM-DD) | - |
| `sources` | string | Comma-separated source IDs | - |
| `page` | number | Page number | `1` |
| `pageSize` | number | Results per page (max: 100) | `20` |

**Example:**
```bash
GET /api/news?q=bitcoin&language=en&sortBy=publishedAt&pageSize=20
```

### `GET /api/top-headlines`
Get top headlines by category.

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `category` | string | Category (business, entertainment, general, health, science, sports, technology) | `general` |
| `country` | string | 2-letter country code | `us` |
| `pageSize` | number | Results per page (max: 100) | `20` |

### `GET /api/sources`
Get available news sources.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `category` | string | Filter by category |
| `language` | string | Filter by language |
| `country` | string | Filter by country |

### `GET /health`
Health check endpoint for monitoring.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2026-01-09T10:41:34.123456"
}
```

---

## 🛠️ Tech Stack

### Backend
- **Flask 3.1.0** - Web framework
- **NewsAPI** - News data provider
- **python-dotenv** - Environment management
- **flask-cors** - CORS handling
- **cachetools** - Response caching

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Advanced styling (Grid, Flexbox, Animations)
- **Vanilla JavaScript** - No framework dependencies
- **Google Fonts** - Inter & Outfit typography

### Features
- **LocalStorage API** - Bookmarks & preferences
- **Fetch API** - Async HTTP requests
- **Intersection Observer** - Lazy loading
- **CSS Custom Properties** - Theme system

---

## 🎨 Color Palette

### Dark Theme
- **Background:** `#0a0e27` (Primary), `#111827` (Secondary)
- **Accent:** `#6366f1` (Indigo), `#8b5cf6` (Purple), `#ec4899` (Pink)
- **Text:** `#f8fafc` (Primary), `#94a3b8` (Secondary)

### Light Theme
- **Background:** `#f1f5f9` (Primary), `#ffffff` (Secondary)
- **Accent:** Same vibrant colors
- **Text:** `#0f172a` (Primary), `#475569` (Secondary)

---

## 📸 Screenshots

*Coming soon - Run the app and see the beautiful interface yourself!*

---

## ⚙️ Configuration

### Environment Variables

Edit `.env` file:

```env
# Required
NEWS_API_KEY=your_api_key_here

# Optional
FLASK_ENV=development          # or 'production'
FLASK_DEBUG=True              # False for production
CACHE_TTL=300                 # Cache duration in seconds (5 min default)
```

### Cache Configuration

The app uses in-memory caching to reduce API calls:
- **TTL (Time To Live):** 300 seconds (5 minutes) by default
- **Max Size:** 100 cached responses
- Customize via `CACHE_TTL` environment variable

---

## 🐛 Troubleshooting

### API Key Issues
- Ensure your API key is valid at [NewsAPI Dashboard](https://newsapi.org/account)
- Check `.env` file has correct key without quotes
- Free tier has 100 requests/day limit

### No Results Found
- Try broader search terms
- Check date range isn't too narrow
- Verify language and source filters

### Performance Issues
- Reduce `pageSize` in advanced filters
- Clear browser cache and cookies
- Check network connection

---

## 📝 Development

### Project Structure
```
NewsAPI 2/
├── app.py                 # Flask backend application
├── requirements.txt       # Python dependencies
├── .env                   # Environment variables (create this)
├── .env.example          # Environment template
├── .gitignore            # Git ignore rules
├── README.md             # This file
├── static/
│   ├── style.css         # Premium styling
│   └── script.js         # Frontend logic
└── templates/
    └── index.html        # Main HTML template
```

### Running in Production

1. Set environment variables:
   ```env
   FLASK_ENV=production
   FLASK_DEBUG=False
   ```

2. Use a production WSGI server:
   ```bash
   pip install gunicorn
   gunicorn -w 4 -b 0.0.0.0:5000 app:app
   ```

3. Consider using:
   - **Nginx** as reverse proxy
   - **Redis** for distributed caching
   - **PostgreSQL** for persistent data
   - **Docker** for containerization

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2026 Global News Hub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **NewsAPI** - For providing free news data access
- **Google Fonts** - For beautiful typography
- **Flask** - For the lightweight web framework
- **Community** - For inspiration and feedback

---

## 📧 Support

If you encounter any issues or have questions:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Review [NewsAPI Documentation](https://newsapi.org/docs)
3. Open an issue on GitHub

---

<div align="center">

**Made with ♥ by developers, for news enthusiasts**

⭐ Star this repo if you find it helpful!

</div>
