// CamRail Smart Ticketing System - Main JavaScript File

// Global variables
let currentUser = null;
let stations = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check authentication status
    checkAuthStatus();
    
    // Initialize offline capability
    initOfflineCapability();
    
    // Load initial data
    loadStations();
    
    // Set up event listeners
    setupEventListeners();
    
    // Initialize service worker for offline functionality
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/static/js/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    }
}

function setupEventListeners() {
    // User menu toggle
    const userMenuButton = document.getElementById('user-menu-button');
    const userDropdown = document.getElementById('user-dropdown');
    
    if (userMenuButton && userDropdown) {
        userMenuButton.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.classList.toggle('hidden');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function() {
            userDropdown.classList.add('hidden');
        });
    }
    
    // Form validation
    setupFormValidation();
}

function setupFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input[required], select[required]');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                if (this.classList.contains('error')) {
                    validateField(this);
                }
            });
        });
        
        form.addEventListener('submit', function(e) {
            let isValid = true;
            
            inputs.forEach(input => {
                if (!validateField(input)) {
                    isValid = false;
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showMessage('Please correct the errors in the form', 'error');
            }
        });
    });
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Required validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = `${getFieldLabel(field)} is required`;
    }
    
    // Type-specific validation
    if (value && field.type === 'email' && !isValidEmail(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
    }
    
    if (value && field.type === 'tel' && !isValidPhone(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid phone number';
    }
    
    // Password strength validation
    if (field.type === 'password' && field.id === 'password' && value.length < 6) {
        isValid = false;
        errorMessage = 'Password must be at least 6 characters long';
    }
    
    // Update field appearance
    if (isValid) {
        field.classList.remove('error');
        removeFieldError(field);
    } else {
        field.classList.add('error');
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

function getFieldLabel(field) {
    const label = document.querySelector(`label[for="${field.id}"]`);
    return label ? label.textContent.replace('*', '').trim() : field.placeholder || 'Field';
}

function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function isValidPhone(phone) {
    const regex = /^\+?[\d\s\-\(\)]+$/;
    return regex.test(phone) && phone.replace(/\D/g, '').length >= 9;
}

function showFieldError(field, message) {
    removeFieldError(field);
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error text-red-500 text-sm mt-1';
    errorElement.textContent = message;
    
    field.parentNode.insertBefore(errorElement, field.nextSibling);
}

function removeFieldError(field) {
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
}

// Authentication functions
function checkAuthStatus() {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
        currentUser = JSON.parse(userData);
        updateAuthState(currentUser);
    }
}

function updateAuthState(user) {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (user && authButtons && userMenu) {
        authButtons.classList.add('hidden');
        userMenu.classList.remove('hidden');
        if (userName) {
            userName.textContent = user.name;
        }
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
    } else if (authButtons && userMenu) {
        authButtons.classList.remove('hidden');
        userMenu.classList.add('hidden');
        currentUser = null;
        localStorage.removeItem('currentUser');
    }
}

function getCurrentUser() {
    return currentUser;
}

async function logout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });
        
        const result = await response.json();
        
        if (result.success) {
            updateAuthState(null);
            showMessage('Logged out successfully', 'success');
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Logout error:', error);
        // Force logout on client side
        updateAuthState(null);
        window.location.href = '/';
    }
}

// Data loading functions
async function loadStations() {
    try {
        // Try to load from cache first (offline capability)
        const cachedStations = localStorage.getItem('stations');
        if (cachedStations) {
            stations = JSON.parse(cachedStations);
            populateStationSelects();
        }
        
        // Always try to fetch fresh data
        const response = await fetch('/api/stations');
        const result = await response.json();
        
        if (result.success) {
            stations = result.stations;
            localStorage.setItem('stations', JSON.stringify(stations));
            populateStationSelects();
        }
    } catch (error) {
        console.error('Error loading stations:', error);
        
        // Use cached data if available
        if (stations.length === 0) {
            const cachedStations = localStorage.getItem('stations');
            if (cachedStations) {
                stations = JSON.parse(cachedStations);
                populateStationSelects();
                showMessage('Using offline data', 'info');
            }
        }
    }
}

function populateStationSelects() {
    const selects = document.querySelectorAll('select#origin, select#destination');
    
    selects.forEach(select => {
        // Clear existing options except the first one
        while (select.children.length > 1) {
            select.removeChild(select.lastChild);
        }
        
        // Add station options
        stations.forEach(station => {
            const option = document.createElement('option');
            option.value = station.id;
            option.textContent = `${station.name} (${station.city})`;
            select.appendChild(option);
        });
    });
}

// Message system
function showMessage(message, type = 'info', duration = 5000) {
    const container = document.getElementById('flash-messages');
    if (!container) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = `flash-message flash-${type} fade-in`;
    
    // Add icon based on type
    let icon = '';
    switch (type) {
        case 'success':
            icon = '<i class="fas fa-check-circle mr-2"></i>';
            break;
        case 'error':
            icon = '<i class="fas fa-exclamation-circle mr-2"></i>';
            break;
        case 'warning':
            icon = '<i class="fas fa-exclamation-triangle mr-2"></i>';
            break;
        default:
            icon = '<i class="fas fa-info-circle mr-2"></i>';
    }
    
    messageElement.innerHTML = `
        <div class="flex items-center justify-between">
            <div class="flex items-center">
                ${icon}
                <span>${message}</span>
            </div>
            <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-current opacity-75 hover:opacity-100">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    container.appendChild(messageElement);
    
    // Auto-remove after duration
    if (duration > 0) {
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.classList.add('slide-out');
                setTimeout(() => messageElement.remove(), 300);
            }
        }, duration);
    }
}

// Offline capability
function initOfflineCapability() {
    // Listen for online/offline events
    window.addEventListener('online', function() {
        showMessage('Connection restored', 'success');
        syncOfflineData();
    });
    
    window.addEventListener('offline', function() {
        showMessage('You are now offline. Some features may be limited.', 'warning');
    });
    
    // Check initial online status
    if (!navigator.onLine) {
        showMessage('You are offline. Using cached data where available.', 'info');
    }
}

async function syncOfflineData() {
    // Sync any offline data when connection is restored
    const offlineBookings = localStorage.getItem('offlineBookings');
    
    if (offlineBookings) {
        try {
            const bookings = JSON.parse(offlineBookings);
            
            for (const booking of bookings) {
                await fetch('/api/book/ticket', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(booking)
                });
            }
            
            localStorage.removeItem('offlineBookings');
            showMessage('Offline bookings synced successfully', 'success');
        } catch (error) {
            console.error('Error syncing offline data:', error);
        }
    }
}

// Utility functions
function formatCurrency(amount, currency = 'FCFA') {
    return `${amount.toLocaleString()} ${currency}`;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatTime(timeString) {
    return timeString.slice(0, 5); // HH:MM format
}

function generateQRCode(data) {
    // In a real implementation, this would use a QR code library
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(JSON.stringify(data))}`;
}

// Form helpers
function setLoading(button, loading = true) {
    const text = button.querySelector('.btn-text') || button;
    const spinner = button.querySelector('.spinner');
    
    if (loading) {
        button.disabled = true;
        button.classList.add('loading');
        if (spinner) spinner.classList.remove('hidden');
        button.dataset.originalText = text.textContent;
        text.textContent = 'Loading...';
    } else {
        button.disabled = false;
        button.classList.remove('loading');
        if (spinner) spinner.classList.add('hidden');
        if (button.dataset.originalText) {
            text.textContent = button.dataset.originalText;
        }
    }
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('JavaScript error:', e.error);
    showMessage('An unexpected error occurred. Please refresh the page.', 'error');
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showMessage('Network error. Please check your connection.', 'error');
});

// Performance monitoring
function logPerformance(label, fn) {
    const start = performance.now();
    const result = fn();
    const end = performance.now();
    console.log(`${label}: ${end - start}ms`);
    return result;
}

// Export functions for use in other files
window.CamRail = {
    getCurrentUser,
    showMessage,
    loadStations,
    updateAuthState,
    logout,
    formatCurrency,
    formatDate,
    formatTime,
    generateQRCode,
    setLoading
};