// ============================================
// Global News Hub - Advanced JavaScript
// ============================================

// State Management
const AppState = {
    theme: localStorage.getItem('theme') || 'dark',
    bookmarks: JSON.parse(localStorage.getItem('bookmarks') || '[]'),
    searchHistory: JSON.parse(localStorage.getItem('searchHistory') || '[]'),
    currentQuery: '',
    isLoading: false
};

// ============================================
// Initialization
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Initialize theme
    applyTheme(AppState.theme);

    // Setup event listeners
    setupEventListeners();

    // Load initial news
    fetchNews('technology');

    // Update last updated time
    updateLastUpdatedTime();
    setInterval(updateLastUpdatedTime, 60000); // Update every minute
}

// ============================================
// Event Listeners
// ============================================
function setupEventListeners() {
    // Search form
    const searchForm = document.getElementById('search-form');
    searchForm.addEventListener('submit', handleSearch);

    // Trending chips
    const trendingChips = document.querySelectorAll('.chip');
    trendingChips.forEach(chip => {
        chip.addEventListener('click', () => handleTrendingClick(chip));
    });

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    themeToggle.addEventListener('click', toggleTheme);

    // Advanced filters toggle
    const advancedToggle = document.getElementById('advanced-toggle');
    advancedToggle.addEventListener('click', toggleAdvancedFilters);

    // Back to top button
    const backToTop = document.getElementById('back-to-top');
    backToTop.addEventListener('click', scrollToTop);
    window.addEventListener('scroll', handleScroll);

    // Debounced search input
    const keywordInput = document.getElementById('keyword');
    keywordInput.addEventListener('input', debounce(handleSearchInput, 500));
}

// ============================================
// Search Functionality
// ============================================
function handleSearch(e) {
    e.preventDefault();

    const keyword = document.getElementById('keyword').value || 'technology';
    const language = document.getElementById('language').value;
    const sortBy = document.getElementById('sort-by').value;
    const fromDate = document.getElementById('from-date').value;
    const toDate = document.getElementById('to-date').value;
    const pageSize = document.getElementById('page-size').value || '20';

    // Save to search history
    addToSearchHistory(keyword);

    // Build query params
    const params = {
        q: keyword,
        language,
        sortBy,
        pageSize
    };

    if (fromDate) params.from = fromDate;
    if (toDate) params.to = toDate;

    fetchNews(keyword, params);
}

function handleTrendingClick(chip) {
    // Remove active from all chips
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));

    // Add active to clicked chip
    chip.classList.add('active');

    // Fetch news for topic
    const topic = chip.dataset.topic;
    document.getElementById('keyword').value = topic;
    fetchNews(topic);

    showToast('Loading trending ' + topic + ' news...', 'info');
}

function handleSearchInput(e) {
    // Could implement search suggestions here
    const value = e.target.value;
    if (value.length > 2) {
        console.log('Search suggestion for:', value);
    }
}

// ============================================
// API Functions
// ============================================
async function fetchNews(query = 'technology', additionalParams = {}) {
    if (AppState.isLoading) return;

    AppState.isLoading = true;
    AppState.currentQuery = query;

    // Show loading state
    displayLoadingState();

    try {
        // Build query string
        const params = new URLSearchParams({
            q: query,
            language: additionalParams.language || 'en',
            sortBy: additionalParams.sortBy || 'publishedAt',
            pageSize: additionalParams.pageSize || '20',
            ...additionalParams
        });

        const response = await fetch(`/api/news?${params}`);
        const data = await response.json();

        if (data.status === 'ok' && data.articles) {
            displayNews(data.articles);
            showToast(`Found ${data.totalResults || data.articles.length} articles`, 'success');
        } else {
            showError(data.message || 'Failed to fetch news');
            showToast('Failed to load news', 'error');
        }
    } catch (error) {
        console.error('Error fetching news:', error);
        showError('Network error. Please check your connection and try again.');
        showToast('Network error occurred', 'error');
    } finally {
        AppState.isLoading = false;
    }
}

// ============================================
// Display Functions
// ============================================
function displayLoadingState() {
    const container = document.getElementById('news-container');
    container.innerHTML = '';

    // Create skeleton cards
    for (let i = 0; i < 6; i++) {
        const skeleton = createSkeletonCard();
        skeleton.style.animationDelay = `${i * 0.1}s`;
        container.appendChild(skeleton);
    }
}

function createSkeletonCard() {
    const card = document.createElement('div');
    card.className = 'skeleton-card';
    card.innerHTML = `
        <div class="skeleton skeleton-image"></div>
        <div class="skeleton skeleton-title"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text"></div>
        <div class="skeleton skeleton-text"></div>
    `;
    return card;
}

function displayNews(articles) {
    const container = document.getElementById('news-container');
    container.innerHTML = '';

    if (!articles || articles.length === 0) {
        showEmptyState();
        return;
    }

    articles.forEach((article, index) => {
        if (!article.title || !article.url) return;

        const card = createNewsCard(article, index);
        container.appendChild(card);
    });
}

function createNewsCard(article, index) {
    const card = document.createElement('article');
    card.className = 'news-card';
    card.style.animationDelay = `${index * 0.05}s`;

    const imageUrl = article.urlToImage || 'https://via.placeholder.com/400x220/1a1f3a/6366f1?text=No+Image';
    const isBookmarked = AppState.bookmarks.some(b => b.url === article.url);

    // Format date with relative time
    const dateStr = formatDate(article.publishedAt);

    // Sanitize content
    const title = sanitizeHTML(article.title);
    const description = sanitizeHTML(article.description || 'No description available.');
    const source = sanitizeHTML(article.source?.name || 'Unknown Source');

    card.innerHTML = `
        <div class="card-image-wrapper">
            <img 
                src="${imageUrl}" 
                alt="${title}" 
                class="card-image"
                loading="lazy"
                onerror="this.src='https://via.placeholder.com/400x220/1a1f3a/6366f1?text=Image+Error'"
            >
            <button 
                class="bookmark-btn ${isBookmarked ? 'bookmarked' : ''}" 
                onclick="toggleBookmark(event, ${JSON.stringify(article).replace(/"/g, '&quot;')})"
                aria-label="${isBookmarked ? 'Remove bookmark' : 'Add bookmark'}"
            >
                ${isBookmarked ? '★' : '☆'}
            </button>
        </div>
        <div class="card-content">
            <h2 class="card-title">${truncate(title, 100)}</h2>
            <p class="card-description">${truncate(description, 150)}</p>
            <div class="card-meta">
                <span class="card-source">${source}</span>
                <time datetime="${article.publishedAt}">${dateStr}</time>
            </div>
            <a 
                href="${article.url}" 
                target="_blank" 
                rel="noopener noreferrer" 
                class="read-more"
            >
                Read Article
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
            </a>
        </div>
    `;

    return card;
}

function showEmptyState() {
    const container = document.getElementById('news-container');
    container.innerHTML = `
        <div class="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3>No Articles Found</h3>
            <p>Try adjusting your search criteria or browse trending topics</p>
        </div>
    `;
}

function showError(message) {
    const container = document.getElementById('news-container');
    container.innerHTML = `
        <div class="empty-state">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3>Oops! Something went wrong</h3>
            <p>${message}</p>
        </div>
    `;
}

// ============================================
// Bookmark Functions
// ============================================
function toggleBookmark(event, article) {
    event.preventDefault();
    event.stopPropagation();

    const index = AppState.bookmarks.findIndex(b => b.url === article.url);

    if (index > -1) {
        // Remove bookmark
        AppState.bookmarks.splice(index, 1);
        event.currentTarget.classList.remove('bookmarked');
        event.currentTarget.innerHTML = '☆';
        event.currentTarget.setAttribute('aria-label', 'Add bookmark');
        showToast('Bookmark removed', 'info');
    } else {
        // Add bookmark
        AppState.bookmarks.push(article);
        event.currentTarget.classList.add('bookmarked');
        event.currentTarget.innerHTML = '★';
        event.currentTarget.setAttribute('aria-label', 'Remove bookmark');
        showToast('Article bookmarked', 'success');
    }

    // Save to localStorage
    localStorage.setItem('bookmarks', JSON.stringify(AppState.bookmarks));
}

// ============================================
// Theme Functions
// ============================================
function toggleTheme() {
    AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
    applyTheme(AppState.theme);
    localStorage.setItem('theme', AppState.theme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);

    const sunIcon = document.getElementById('theme-icon-sun');
    const moonIcon = document.getElementById('theme-icon-moon');
    const themeText = document.getElementById('theme-text');

    if (theme === 'light') {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
        themeText.textContent = 'Dark';
    } else {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
        themeText.textContent = 'Light';
    }
}

// ============================================
// UI Interaction Functions
// ============================================
function toggleAdvancedFilters() {
    const filters = document.getElementById('advanced-filters');
    filters.classList.toggle('show');
}

function handleScroll() {
    const backToTop = document.getElementById('back-to-top');

    if (window.scrollY > 300) {
        backToTop.classList.add('show');
    } else {
        backToTop.classList.remove('show');
    }
}

function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ============================================
// Toast Notifications
// ============================================
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';

    toast.innerHTML = `
        <span style="font-size: 1.2rem;">${icon}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideInRight 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ============================================
// Utility Functions
// ============================================
function truncate(str, length) {
    if (!str) return '';
    if (str.length <= length) return str;
    return str.substring(0, length).trim() + '...';
}

function sanitizeHTML(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
        return `${diffMins}m ago`;
    } else if (diffHours < 24) {
        return `${diffHours}h ago`;
    } else if (diffDays < 7) {
        return `${diffDays}d ago`;
    } else {
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    }
}

function updateLastUpdatedTime() {
    const lastUpdated = document.getElementById('last-updated');
    if (lastUpdated) {
        const now = new Date();
        lastUpdated.textContent = `Last updated: ${now.toLocaleTimeString()}`;
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function addToSearchHistory(query) {
    if (!query || query.trim() === '') return;

    // Remove duplicates and add to beginning
    AppState.searchHistory = AppState.searchHistory.filter(q => q !== query);
    AppState.searchHistory.unshift(query);

    // Keep only last 10 searches
    AppState.searchHistory = AppState.searchHistory.slice(0, 10);

    // Save to localStorage
    localStorage.setItem('searchHistory', JSON.stringify(AppState.searchHistory));
}

// ============================================
// Keyboard Shortcuts
// ============================================
document.addEventListener('keydown', (e) => {
    // Ctrl+K or Cmd+K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('keyword').focus();
    }

    // Escape to clear focus
    if (e.key === 'Escape') {
        document.activeElement.blur();
    }
});

// ============================================
// Export for global access
// ============================================
window.toggleBookmark = toggleBookmark;
