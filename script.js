// API Configuration
const API_BASE_URL = 'https://api.bigbookapi.com';

// Enhanced Theme Toggle
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const body = document.body;

function setTheme(theme) {
    if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        body.classList.add('dark');
        body.classList.remove('light');
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
        localStorage.setItem('theme', 'dark');
    } else {
        body.classList.add('light');
        body.classList.remove('dark');
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
        localStorage.setItem('theme', 'light');
    }
}

setTheme(localStorage.getItem('theme'));

themeToggle.addEventListener('click', function() {
    themeToggle.classList.add('scale-90');
    setTimeout(() => {
        themeToggle.classList.remove('scale-90');
    }, 150);

    if (body.classList.contains('dark')) {
        setTheme('light');
    } else {
        setTheme('dark');
    }
});

// API Service Class
class BigBookAPIService {
    constructor() {
        this.baseUrl = API_BASE_URL;
    }

    async fetchData(endpoint, params = {}) {
        try {
            const queryString = new URLSearchParams(params).toString();
            const url = `${this.baseUrl}${endpoint}${queryString ? `?${queryString}` : ''}`;
            
            const response = await fetch(url);
            if (!response.ok) throw new Error('API request failed');
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            // Fallback to mock data
            return this.getMockData(endpoint, params);
        }
    }

    getMockData(endpoint, params) {
        // Mock data implementation for demonstration
        const mockData = {
            '/search-books': this.generateMockBooks(12),
            '/search-authors': this.generateMockAuthors(6),
        };
        
        return new Promise(resolve => {
            setTimeout(() => resolve(mockData[endpoint] || []), 1000);
        });
    }

    generateMockBooks(count) {
        const books = [];
        const titles = [
            "The Midnight Library", "Project Hail Mary", "Klara and the Sun", 
            "The Silent Patient", "Where the Crawdads Sing", "Educated",
            "The Vanishing Half", "Circe", "The Night Circus", "Pachinko"
        ];
        
        for (let i = 0; i < count; i++) {
            books.push({
                id: i + 1,
                title: titles[i % titles.length],
                author: `Author ${i + 1}`,
                description: "A captivating story that will keep you turning pages.",
                rating: (Math.random() * 2 + 3).toFixed(1),
                genre: ["Fiction", "Mystery", "Sci-Fi", "Fantasy"][i % 4],
                cover_url: `https://picsum.photos/200/300?random=${i}`
            });
        }
        return books;
    }

    generateMockAuthors(count) {
        const authors = [];
        const names = ["Stephen King", "J.K. Rowling", "Margaret Atwood", "George R.R. Martin"];
        
        for (let i = 0; i < count; i++) {
            authors.push({
                id: i + 1,
                name: names[i % names.length],
                bio: "Renowned author with multiple bestselling books.",
                book_count: Math.floor(Math.random() * 50) + 10
            });
        }
        return authors;
    }

    // API Methods
    async searchBooks(query, filters = {}) {
        return await this.fetchData('/search-books', { q: query, ...filters });
    }

    async searchAuthors(query) {
        return await this.fetchData('/search-authors', { q: query });
    }

    async getBookDetails(id) {
        return await this.fetchData(`/${id}`);
    }

    async getSimilarBooks(id) {
        return await this.fetchData(`/${id}/similar`);
    }

    async getAIRecommendations(preferences) {
        // Simulate AI recommendations based on preferences
        return new Promise(resolve => {
            setTimeout(() => {
                resolve(this.generateMockBooks(6));
            }, 2000);
        });
    }
}

// Initialize API Service
const apiService = new BigBookAPIService();

// DOM Elements
const aiRecommendationBtn = document.getElementById('get-ai-recommendations');
const aiResultsSection = document.getElementById('ai-results-section');
const similarBooksSection = document.getElementById('similar-books-section');
const searchBooksInput = document.getElementById('search-books');
const searchAuthorsInput = document.getElementById('search-authors');
const searchButton = document.getElementById('search-button');

// AI Recommendation Engine
aiRecommendationBtn.addEventListener('click', async function() {
    const favoriteBook = document.getElementById('favorite-book').value;
    
    if (!favoriteBook) {
        showNotification('Please enter a book you love to get recommendations', 'error');
        return;
    }

    // Show loading state
    aiRecommendationBtn.innerHTML = '<i class="fas fa-robot mr-2"></i>Analyzing Preferences<span class="loading-dots"></span>';
    aiRecommendationBtn.disabled = true;

    try {
        // Get AI recommendations
        const recommendations = await apiService.getAIRecommendations({
            favoriteBook: favoriteBook
        });

        // Display recommendations
        displayAIRecommendations(recommendations);
        
        // Show similar books section
        similarBooksSection.classList.remove('hidden');
        
        showNotification('AI recommendations generated successfully!', 'success');
    } catch (error) {
        showNotification('Error generating recommendations', 'error');
    } finally {
        aiRecommendationBtn.innerHTML = '<i class="fas fa-robot mr-2"></i>Get AI Recommendations';
        aiRecommendationBtn.disabled = false;
    }
});

// Display AI Recommendations
function displayAIRecommendations(books) {
    const container = document.getElementById('ai-recommendation-results');
    container.innerHTML = '';

    books.forEach(book => {
        const bookCard = createBookCard(book, true);
        container.appendChild(bookCard);
    });

    aiResultsSection.classList.remove('hidden');
    aiResultsSection.scrollIntoView({ behavior: 'smooth' });
}

// Create Book Card
function createBookCard(book, isAI = false) {
    const card = document.createElement('div');
    card.className = `bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl border border-gray-200 dark:border-gray-700 ${isAI ? 'border-2 border-gold-500' : ''}`;
    
    card.innerHTML = `
        <div class="relative">
            <img src="${book.cover_url}" alt="${book.title}" class="w-full h-64 object-cover book-cover" onerror="this.src='https://via.placeholder.com/200x300/4A5568/FFFFFF?text=Book+Cover'">
            ${isAI ? `
                <div class="absolute top-4 left-4">
                    <span class="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                        <i class="fas fa-robot mr-1"></i>AI Pick
                    </span>
                </div>
            ` : ''}
            <div class="absolute top-4 right-4">
                <span class="bg-white/90 dark:bg-gray-800/90 text-gold-600 px-3 py-1 rounded-full text-sm font-medium backdrop-blur-sm">
                    <i class="fas fa-star mr-1"></i>${book.rating}
                </span>
            </div>
        </div>
        <div class="p-6">
            <h3 class="font-display font-bold text-xl mb-2 line-clamp-2">${book.title}</h3>
            <p class="text-gray-600 dark:text-gray-400 mb-4">by ${book.author}</p>
            <p class="text-gray-500 dark:text-gray-500 text-sm mb-6 line-clamp-3">${book.description}</p>
            <div class="flex justify-between items-center">
                <button class="view-details bg-gold-500 hover:bg-gold-600 text-white px-4 py-2 rounded-lg transition-colors font-medium" data-book-id="${book.id}">
                    View Details
                </button>
                <button class="like-book text-gray-400 hover:text-red-500 transition-colors" data-book-id="${book.id}">
                    <i class="far fa-heart text-xl"></i>
                </button>
            </div>
        </div>
    `;

    return card;
}

// Search Books
searchButton.addEventListener('click', async function() {
    const query = searchBooksInput.value;
    await performBookSearch(query);
});

async function performBookSearch(query = '') {
    const bookResults = document.getElementById('book-results');
    bookResults.innerHTML = '<div class="col-span-full text-center py-12"><div class="loading-dots text-2xl text-gold-500">Searching</div></div>';

    try {
        const books = await apiService.searchBooks(query);
        displayBookResults(books);
    } catch (error) {
        showNotification('Error searching books', 'error');
    }
}

function displayBookResults(books) {
    const container = document.getElementById('book-results');
    container.innerHTML = '';

    if (books.length === 0) {
        container.innerHTML = '<div class="col-span-full text-center py-12 text-gray-500">No books found</div>';
        return;
    }

    books.forEach(book => {
        const bookCard = createBookCard(book);
        container.appendChild(bookCard);
    });
}

// Search Authors
searchAuthorsInput.addEventListener('input', debounce(async function(e) {
    const query = e.target.value;
    if (query.length < 2) return;

    try {
        const authors = await apiService.searchAuthors(query);
        displayAuthorResults(authors);
    } catch (error) {
        showNotification('Error searching authors', 'error');
    }
}, 500));

function displayAuthorResults(authors) {
    const container = document.getElementById('author-results');
    container.innerHTML = '';

    authors.forEach(author => {
        const authorCard = document.createElement('div');
        authorCard.className = 'bg-white dark:bg-gray-700 rounded-2xl p-6 shadow-lg';
        
        authorCard.innerHTML = `
            <div class="flex items-center space-x-4 mb-4">
                <div class="w-16 h-16 bg-gradient-to-r from-gold-500 to-gold-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                    ${author.name.charAt(0)}
                </div>
                <div>
                    <h3 class="font-display font-bold text-lg">${author.name}</h3>
                    <p class="text-gray-600 dark:text-gray-400">${author.book_count} books</p>
                </div>
            </div>
            <p class="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">${author.bio}</p>
            <button class="w-full bg-gray-100 dark:bg-gray-600 hover:bg-gold-500 hover:text-white text-gray-700 dark:text-gray-300 py-2 rounded-lg transition-colors font-medium">
                View Books
            </button>
        `;

        container.appendChild(authorCard);
    });
}

// Load Featured AI Books on Hero Section
async function loadFeaturedAIBooks() {
    const container = document.getElementById('ai-featured-books');
    
    try {
        const featuredBooks = await apiService.getAIRecommendations({});
        
        container.innerHTML = '';
        featuredBooks.slice(0, 3).forEach(book => {
            const bookElement = document.createElement('div');
            bookElement.className = 'flex items-center space-x-4 p-4 bg-white/50 dark:bg-gray-700/50 rounded-xl backdrop-blur-sm';
            
            bookElement.innerHTML = `
                <img src="${book.cover_url}" alt="${book.title}" class="w-12 h-16 object-cover rounded-lg" onerror="this.src='https://via.placeholder.com/100x150/4A5568/FFFFFF?text=Cover'">
                <div class="flex-1">
                    <h4 class="font-bold text-sm line-clamp-1">${book.title}</h4>
                    <p class="text-gray-600 dark:text-gray-400 text-xs">${book.author}</p>
                    <div class="flex items-center space-x-1 mt-1">
                        <i class="fas fa-star text-yellow-400 text-xs"></i>
                        <span class="text-xs text-gray-600 dark:text-gray-400">${book.rating}</span>
                    </div>
                </div>
            `;
            
            container.appendChild(bookElement);
        });
    } catch (error) {
        console.error('Error loading featured books:', error);
    }
}

// Utility Functions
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

function showNotification(message, type = 'info') {
    // Simple notification implementation
    console.log(`${type.toUpperCase()}: ${message}`);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadFeaturedAIBooks();
    performBookSearch(); // Load initial books
    
    // Initialize reading stats
    document.getElementById('books-read').textContent = '24';
    document.getElementById('reading-streak').textContent = '15';
    document.getElementById('pages-read').textContent = '3,842';
});