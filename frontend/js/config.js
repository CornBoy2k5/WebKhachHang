// ==========================================
// Configuration
// ==========================================

// Cấu hình API URL - TỰ ĐỘNG detect môi trường
const getApiUrl = () => {
    const hostname = window.location.hostname;
    
    // Local development
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
        return 'http://localhost:3000/api';
    }
    
    // Production - thay YOUR_RENDER_APP_NAME bằng tên app trên Render
    return 'https://nhahang-api.onrender.com/api';
};

const CONFIG = {
    // API Base URL
    API_URL: getApiUrl(),
    
    // Default images khi không có ảnh
    DEFAULT_FOOD_IMAGE: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop',
    DEFAULT_PROMO_IMAGE: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=200&fit=crop',
    DEFAULT_EVENT_IMAGE: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=200&fit=crop',
    
    // Slideshow images cho hero section
    SLIDESHOW_IMAGES: [
        {
            url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1920&h=1080&fit=crop',
            title: 'Không gian ấm cúng'
        },
        {
            url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&h=1080&fit=crop',
            title: 'Ẩm thực đỉnh cao'
        },
        {
            url: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1920&h=1080&fit=crop',
            title: 'Trải nghiệm tuyệt vời'
        },
        {
            url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&h=1080&fit=crop',
            title: 'Món ăn ngon'
        }
    ],
    
    // Token key trong localStorage
    TOKEN_KEY: 'restaurant_token',
    USER_KEY: 'restaurant_user',
    
    // Toast display duration (ms)
    TOAST_DURATION: 4000,
    
    // Slideshow interval (ms)
    SLIDESHOW_INTERVAL: 5000
};

// ==========================================
// Utility Functions
// ==========================================

// Format tiền VND
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND'
    }).format(amount);
}

// Format ngày
function formatDate(dateString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('vi-VN', options);
}

// Format ngày ngắn
function formatShortDate(dateString) {
    return new Date(dateString).toLocaleDateString('vi-VN');
}

// Format giờ
function formatTime(timeString) {
    if (!timeString) return '';
    return timeString.substring(0, 5);
}

// Show loading
function showLoading() {
    document.getElementById('loading-overlay').classList.add('active');
}

// Hide loading
function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}

// Show toast notification
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-times-circle',
        warning: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle'
    };
    
    toast.innerHTML = `
        <i class="toast-icon ${icons[type]}"></i>
        <div class="toast-content">${message}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after duration
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, CONFIG.TOAST_DURATION);
}

// API call helper
async function apiCall(endpoint, options = {}) {
    const url = `${CONFIG.API_URL}${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include'
    };
    
    // Add auth token if exists
    const token = localStorage.getItem(CONFIG.TOKEN_KEY);
    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }
    
    const mergedOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        const response = await fetch(url, mergedOptions);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Có lỗi xảy ra');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Get image URL (use default if not available)
function getImageUrl(imageUrl, type = 'food') {
    if (imageUrl && (imageUrl.startsWith('http') || imageUrl.startsWith('/'))) {
        return imageUrl;
    }
    
    const defaults = {
        food: CONFIG.DEFAULT_FOOD_IMAGE,
        promo: CONFIG.DEFAULT_PROMO_IMAGE,
        event: CONFIG.DEFAULT_EVENT_IMAGE
    };
    
    return defaults[type] || defaults.food;
}
