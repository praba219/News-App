from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import requests
from dotenv import load_dotenv
import os
from datetime import datetime, timedelta
from cachetools import TTLCache
import logging

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
API_KEY = os.getenv('NEWS_API_KEY', '3c959958520b425a9554070cbb708cc6')
BASE_URL = 'https://newsapi.org/v2/'
CACHE_TTL = int(os.getenv('CACHE_TTL', 300))  # 5 minutes default

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize cache (stores 100 items with 5 minute TTL)
cache = TTLCache(maxsize=100, ttl=CACHE_TTL)

@app.route('/')
def index():
    """Render the main application page"""
    return render_template('index.html')

@app.route('/health')
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/news')
def get_news():
    """
    Get news articles based on search criteria
    Query params:
        - q: search keyword (required)
        - language: language code (default: en)
        - sortBy: publishedAt, relevancy, or popularity (default: publishedAt)
        - from: start date (YYYY-MM-DD)
        - to: end date (YYYY-MM-DD)
        - sources: comma-separated source IDs
        - page: page number (default: 1)
        - pageSize: results per page (default: 20, max: 100)
    """
    try:
        # Extract query parameters
        query = request.args.get('q', 'technology')
        language = request.args.get('language', 'en')
        sort_by = request.args.get('sortBy', 'publishedAt')
        from_date = request.args.get('from')
        to_date = request.args.get('to')
        sources = request.args.get('sources')
        page = request.args.get('page', 1, type=int)
        page_size = min(request.args.get('pageSize', 20, type=int), 100)
        
        # Create cache key
        cache_key = f"{query}_{language}_{sort_by}_{from_date}_{to_date}_{sources}_{page}_{page_size}"
        
        # Check cache first
        if cache_key in cache:
            logger.info(f"Cache hit for query: {query}")
            return jsonify(cache[cache_key])
        
        # Build API parameters
        params = {
            'q': query,
            'apiKey': API_KEY,
            'language': language,
            'sortBy': sort_by,
            'page': page,
            'pageSize': page_size
        }
        
        # Add optional parameters
        if from_date:
            params['from'] = from_date
        if to_date:
            params['to'] = to_date
        if sources:
            params['sources'] = sources
        
        # Make API request
        logger.info(f"Fetching news for query: {query}")
        response = requests.get(f"{BASE_URL}everything", params=params, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        
        # Cache the response
        cache[cache_key] = data
        
        return jsonify(data)
        
    except requests.exceptions.Timeout:
        logger.error("Request timeout")
        return jsonify({
            'status': 'error',
            'message': 'Request timeout. Please try again.'
        }), 504
        
    except requests.exceptions.RequestException as e:
        logger.error(f"API request failed: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Failed to fetch news. Please check your connection and try again.'
        }), 500
        
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'An unexpected error occurred.'
        }), 500

@app.route('/api/top-headlines')
def get_top_headlines():
    """
    Get top headlines by category or country
    Query params:
        - category: business, entertainment, general, health, science, sports, technology
        - country: 2-letter ISO country code (default: us)
        - pageSize: results per page (default: 20, max: 100)
    """
    try:
        category = request.args.get('category', 'general')
        country = request.args.get('country', 'us')
        page_size = min(request.args.get('pageSize', 20, type=int), 100)
        
        # Create cache key
        cache_key = f"headlines_{category}_{country}_{page_size}"
        
        # Check cache
        if cache_key in cache:
            logger.info(f"Cache hit for top headlines: {category}")
            return jsonify(cache[cache_key])
        
        params = {
            'apiKey': API_KEY,
            'category': category,
            'country': country,
            'pageSize': page_size
        }
        
        logger.info(f"Fetching top headlines for category: {category}")
        response = requests.get(f"{BASE_URL}top-headlines", params=params, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        cache[cache_key] = data
        
        return jsonify(data)
        
    except requests.exceptions.RequestException as e:
        logger.error(f"API request failed: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Failed to fetch top headlines.'
        }), 500

@app.route('/api/sources')
def get_sources():
    """
    Get available news sources
    Query params:
        - category: filter by category
        - language: filter by language
        - country: filter by country
    """
    try:
        cache_key = "sources_all"
        
        if cache_key in cache:
            logger.info("Cache hit for sources")
            return jsonify(cache[cache_key])
        
        params = {
            'apiKey': API_KEY
        }
        
        # Add optional filters
        if request.args.get('category'):
            params['category'] = request.args.get('category')
        if request.args.get('language'):
            params['language'] = request.args.get('language')
        if request.args.get('country'):
            params['country'] = request.args.get('country')
        
        logger.info("Fetching news sources")
        response = requests.get(f"{BASE_URL}sources", params=params, timeout=10)
        response.raise_for_status()
        
        data = response.json()
        cache[cache_key] = data
        
        return jsonify(data)
        
    except requests.exceptions.RequestException as e:
        logger.error(f"API request failed: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': 'Failed to fetch news sources.'
        }), 500

@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors"""
    return jsonify({
        'status': 'error',
        'message': 'Resource not found'
    }), 404

@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors"""
    logger.error(f"Server error: {str(e)}")
    return jsonify({
        'status': 'error',
        'message': 'Internal server error'
    }), 500

if __name__ == '__main__':
    # Create .env file if it doesn't exist
    if not os.path.exists('.env'):
        logger.warning(".env file not found. Using default API key from code.")
        logger.info("Please create .env file based on .env.example for production use.")
    
    app.run(debug=os.getenv('FLASK_DEBUG', 'True') == 'True')
