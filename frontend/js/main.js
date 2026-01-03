// ==========================================
// Main Application Module
// ==========================================

let currentSlide = 0;
let slideInterval;

// ==========================================
// Static Data (Fallback khi không có API)
// ==========================================
const STATIC_DATA = {
    bestSellers: [
        {
            ItemID: 1,
            ItemName: 'Phở Bò Đặc Biệt',
            Description: 'Phở bò với nước dùng hầm xương 12 tiếng, thịt bò tái chín mềm ngọt, bánh phở tươi dai ngon',
            Price: 75000,
            CategoryName: 'Món chính',
            ImageURL: 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=400&h=300&fit=crop'
        },
        {
            ItemID: 2,
            ItemName: 'Cơm Tấm Sườn Bì Chả',
            Description: 'Cơm tấm với sườn nướng than hoa thơm lừng, bì giòn, chả trứng béo ngậy',
            Price: 65000,
            CategoryName: 'Món chính',
            ImageURL: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400&h=300&fit=crop'
        },
        {
            ItemID: 3,
            ItemName: 'Bún Chả Hà Nội',
            Description: 'Bún chả với thịt nướng than hoa truyền thống, nước mắm chua ngọt đậm đà',
            Price: 70000,
            CategoryName: 'Món chính',
            ImageURL: 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&h=300&fit=crop'
        },
        {
            ItemID: 4,
            ItemName: 'Gỏi Cuốn Tôm Thịt',
            Description: 'Gỏi cuốn tươi với tôm, thịt, rau sống, bún, chấm mắm nêm đặc biệt',
            Price: 45000,
            CategoryName: 'Khai vị',
            ImageURL: 'https://images.unsplash.com/photo-1553163147-622ab57be1c7?w=400&h=300&fit=crop'
        },
        {
            ItemID: 5,
            ItemName: 'Bánh Mì Thịt Nướng',
            Description: 'Bánh mì giòn rụm với thịt nướng, pate, rau thơm và nước sốt đặc biệt',
            Price: 35000,
            CategoryName: 'Món ăn nhẹ',
            ImageURL: 'https://images.unsplash.com/photo-1600688640154-9619e002df30?w=400&h=300&fit=crop'
        },
        {
            ItemID: 6,
            ItemName: 'Bò Lúc Lắc',
            Description: 'Thịt bò Úc thượng hạng xào với ớt chuông, hành tây, sốt tiêu đen',
            Price: 150000,
            CategoryName: 'Món chính',
            ImageURL: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop'
        }
    ],
    promotions: [
        {
            PromotionID: 1,
            Title: 'Giảm 20% Cuối Tuần',
            Description: 'Giảm ngay 20% cho tất cả các món ăn vào Thứ 7 và Chủ nhật. Áp dụng cho hóa đơn từ 200.000đ trở lên.',
            DiscountPercent: 20,
            StartDate: '2026-01-01',
            EndDate: '2026-01-31'
        },
        {
            PromotionID: 2,
            Title: 'Combo Gia Đình 399K',
            Description: 'Combo 4 người bao gồm: 4 món chính + 2 khai vị + 4 đồ uống. Tiết kiệm đến 150.000đ!',
            DiscountAmount: 150000,
            StartDate: '2026-01-01',
            EndDate: '2026-02-28'
        },
        {
            PromotionID: 3,
            Title: 'Happy Hour - Giảm 30% Đồ Uống',
            Description: 'Giảm 30% tất cả đồ uống từ 14h - 17h mỗi ngày. Áp dụng cho sinh tố, nước ép và trà.',
            DiscountPercent: 30,
            StartDate: '2026-01-01',
            EndDate: '2026-03-31'
        },
        {
            PromotionID: 4,
            Title: 'Sinh Nhật Vui Vẻ',
            Description: 'Tặng 1 bánh sinh nhật miễn phí cho khách có sinh nhật trong tháng (đặt bàn trước 2 ngày)',
            StartDate: '2026-01-01',
            EndDate: '2026-12-31'
        }
    ],
    events: [
        {
            EventID: 1,
            Title: 'Đêm Nhạc Acoustic Thứ 6',
            Description: 'Thưởng thức âm nhạc acoustic nhẹ nhàng cùng các nghệ sĩ trẻ tài năng mỗi tối Thứ 6 từ 19h-21h.',
            EventDate: '2026-01-10',
            StartDate: '2026-01-01',
            EndDate: '2026-03-31'
        },
        {
            EventID: 2,
            Title: 'Workshop Nấu Phở Truyền Thống',
            Description: 'Học cách nấu phở chuẩn vị Hà Nội từ đầu bếp có 20 năm kinh nghiệm. Mỗi học viên được thực hành và mang về.',
            EventDate: '2026-01-15',
            StartDate: '2026-01-15',
            EndDate: '2026-01-15'
        },
        {
            EventID: 3,
            Title: 'Tiệc Tất Niên 2026',
            Description: 'Đặt tiệc tất niên cho công ty với menu đặc biệt, giảm 15% cho nhóm trên 20 người. Có phòng riêng và karaoke.',
            EventDate: '2026-01-25',
            StartDate: '2026-01-01',
            EndDate: '2026-01-30'
        },
        {
            EventID: 4,
            Title: 'Lễ Hội Ẩm Thực Đường Phố',
            Description: 'Trải nghiệm 30+ món ăn đường phố nổi tiếng 3 miền Bắc - Trung - Nam tại không gian sân vườn.',
            EventDate: '2026-02-01',
            StartDate: '2026-02-01',
            EndDate: '2026-02-07'
        }
    ],
    restaurantInfo: {
        RestaurantName: 'Nhà Hàng Việt Nam',
        Address: '123 Đường Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh',
        Phone: '0901088317',
        Email: 'Ducthangduong8@gmail.com',
        OpeningHours: '10:00 - 22:00 (Thứ 2 - Chủ nhật)',
        Description: 'Nhà hàng ẩm thực Việt Nam với không gian sang trọng, phục vụ các món ăn truyền thống được chế biến từ nguyên liệu tươi ngon nhất.'
    }
};

// ==========================================
// Initialization
// ==========================================
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();
    
    // Initialize slideshow
    initSlideshow();
    
    // Load restaurant data
    loadRestaurantInfo();
    loadBestSellers();
    loadPromotions();
    loadEvents();
    
    // Setup event listeners
    setupNavigation();
    setupModals();
    setupReservationForm();
    
    // Set minimum date for reservation
    setMinReservationDate();
});

// ==========================================
// Navigation
// ==========================================
function setupNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Hamburger menu toggle
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });
    
    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
    
    // Active link on scroll
    window.addEventListener('scroll', () => {
        const sections = document.querySelectorAll('section');
        const scrollPos = window.scrollY + 100;
        
        sections.forEach(section => {
            if (section.offsetTop <= scrollPos && 
                (section.offsetTop + section.offsetHeight) > scrollPos) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${section.id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
        
        // Navbar background on scroll
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ==========================================
// Slideshow
// ==========================================
function initSlideshow() {
    const container = document.getElementById('slideshow');
    const dotsContainer = document.getElementById('slide-dots');
    
    // Create slides
    CONFIG.SLIDESHOW_IMAGES.forEach((image, index) => {
        const slide = document.createElement('div');
        slide.className = `slide ${index === 0 ? 'active' : ''}`;
        slide.innerHTML = `<img src="${image.url}" alt="${image.title}" class="slide-image">`;
        container.appendChild(slide);
        
        // Create dot
        const dot = document.createElement('div');
        dot.className = `slide-dot ${index === 0 ? 'active' : ''}`;
        dot.onclick = () => goToSlide(index);
        dotsContainer.appendChild(dot);
    });
    
    // Start auto slideshow
    startSlideshow();
}

function startSlideshow() {
    slideInterval = setInterval(() => {
        changeSlide(1);
    }, CONFIG.SLIDESHOW_INTERVAL);
}

function stopSlideshow() {
    clearInterval(slideInterval);
}

function changeSlide(direction) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slide-dot');
    
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide += direction;
    
    if (currentSlide >= slides.length) currentSlide = 0;
    if (currentSlide < 0) currentSlide = slides.length - 1;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    // Reset interval
    stopSlideshow();
    startSlideshow();
}

function goToSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slide-dot');
    
    slides[currentSlide].classList.remove('active');
    dots[currentSlide].classList.remove('active');
    
    currentSlide = index;
    
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
    
    // Reset interval
    stopSlideshow();
    startSlideshow();
}

// ==========================================
// Load Restaurant Data
// ==========================================
async function loadRestaurantInfo() {
    try {
        const response = await apiCall('/restaurant/info');
        
        if (response.success && response.data) {
            displayRestaurantInfo(response.data);
        } else {
            // Fallback to static data
            displayRestaurantInfo(STATIC_DATA.restaurantInfo);
        }
    } catch (error) {
        console.error('Error loading restaurant info:', error);
        // Fallback to static data
        displayRestaurantInfo(STATIC_DATA.restaurantInfo);
    }
}

function displayRestaurantInfo(info) {
    document.getElementById('restaurant-name').textContent = info.RestaurantName || 'Nhà Hàng Việt Nam';
    document.getElementById('restaurant-desc').textContent = info.Description || 'Trải nghiệm ẩm thực Việt Nam đích thực';
    
    // Contact info
    document.getElementById('contact-address').textContent = info.Address || '123 Đường ABC';
    document.getElementById('contact-phone').textContent = info.Phone || '0901088317';
    document.getElementById('contact-email').textContent = info.Email || 'Ducthangduong8@gmail.com';
    document.getElementById('contact-hours').textContent = info.OpeningHours || '10:00 - 22:00';
    
    // Social links
    if (info.FacebookURL) {
        document.getElementById('social-facebook').href = info.FacebookURL;
    }
    if (info.InstagramURL) {
        document.getElementById('social-instagram').href = info.InstagramURL;
    }
    if (info.MapEmbedURL) {
        document.getElementById('contact-map-iframe').src = info.MapEmbedURL;
    }
}

async function loadBestSellers() {
    const grid = document.getElementById('bestsellers-grid');
    
    try {
        const response = await apiCall('/restaurant/bestsellers');
        
        if (response.success && response.data.length > 0) {
            displayBestSellers(response.data);
        } else {
            // Fallback to static data
            displayBestSellers(STATIC_DATA.bestSellers);
        }
    } catch (error) {
        console.error('Error loading bestsellers:', error);
        // Fallback to static data
        displayBestSellers(STATIC_DATA.bestSellers);
    }
}

function displayBestSellers(items) {
    const grid = document.getElementById('bestsellers-grid');
    
    if (items && items.length > 0) {
        grid.innerHTML = items.map(item => `
            <div class="food-card">
                <div class="food-card-image">
                    <img src="${getImageUrl(item.ImageURL, 'food')}" alt="${item.ItemName}">
                    <span class="food-card-badge"><i class="fas fa-fire"></i> Best Seller</span>
                </div>
                <div class="food-card-content">
                    <div class="food-card-category">${item.CategoryName || 'Món ăn'}</div>
                    <h3 class="food-card-title">${item.ItemName}</h3>
                    <p class="food-card-desc">${item.Description || ''}</p>
                    <div class="food-card-price">${formatCurrency(item.Price)}</div>
                </div>
            </div>
        `).join('');
    } else {
        grid.innerHTML = '<p class="text-center text-muted">Chưa có món best seller nào</p>';
    }
}

async function loadPromotions() {
    const grid = document.getElementById('promotions-grid');
    
    try {
        const response = await apiCall('/restaurant/promotions');
        
        if (response.success && response.data.length > 0) {
            displayPromotions(response.data);
        } else {
            // Fallback to static data
            displayPromotions(STATIC_DATA.promotions);
        }
    } catch (error) {
        console.error('Error loading promotions:', error);
        // Fallback to static data
        displayPromotions(STATIC_DATA.promotions);
    }
}

function displayPromotions(promos) {
    const grid = document.getElementById('promotions-grid');
    
    if (promos && promos.length > 0) {
        grid.innerHTML = promos.map(promo => {
            let discountText = '';
            if (promo.DiscountPercent) {
                discountText = `Giảm ${promo.DiscountPercent}%`;
            } else if (promo.DiscountAmount) {
                discountText = `Tiết kiệm ${formatCurrency(promo.DiscountAmount)}`;
            }
            
            return `
                <div class="promo-card">
                    <div class="promo-card-image">
                        <i class="fas fa-gift"></i>
                    </div>
                    <div class="promo-card-content">
                        <h3 class="promo-card-title">${promo.Title}</h3>
                        <p class="promo-card-desc">${promo.Description || ''}</p>
                        <div class="promo-card-validity">
                            <i class="fas fa-calendar-alt"></i>
                            <span>Đến ${formatShortDate(promo.EndDate)}</span>
                        </div>
                        ${discountText ? `<span class="promo-discount">${discountText}</span>` : ''}
                    </div>
                </div>
            `;
        }).join('');
    } else {
        grid.innerHTML = '<p class="text-center text-muted">Hiện tại không có khuyến mãi nào</p>';
    }
}

async function loadEvents() {
    const grid = document.getElementById('events-grid');
    
    try {
        const response = await apiCall('/restaurant/events');
        
        if (response.success && response.data.length > 0) {
            displayEvents(response.data);
        } else {
            // Fallback to static data
            displayEvents(STATIC_DATA.events);
        }
    } catch (error) {
        console.error('Error loading events:', error);
        // Fallback to static data
        displayEvents(STATIC_DATA.events);
    }
}

function displayEvents(events) {
    const grid = document.getElementById('events-grid');
    
    if (events && events.length > 0) {
        grid.innerHTML = events.map(event => `
            <div class="event-card">
                <div class="event-card-image">
                    <i class="fas fa-calendar-star"></i>
                </div>
                <div class="event-card-content">
                    ${event.EventDate ? `
                        <span class="event-card-date">
                            <i class="fas fa-calendar"></i>
                            ${formatShortDate(event.EventDate)}
                        </span>
                    ` : ''}
                    <h3 class="event-card-title">${event.Title}</h3>
                    <p class="event-card-desc">${event.Description || ''}</p>
                </div>
            </div>
        `).join('');
    } else {
        grid.innerHTML = '<p class="text-center" style="color: rgba(255,255,255,0.7)">Hiện tại không có sự kiện nào</p>';
    }
}

// ==========================================
// Modals
// ==========================================
function setupModals() {
    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                closeModal(modal.id);
            });
        }
    });
}

function openModal(modalId) {
    // Check if user needs to be logged in
    const protectedModals = ['profileModal', 'changePasswordModal', 'reservationModal', 'myReservationsModal'];
    
    if (protectedModals.includes(modalId) && !isLoggedIn()) {
        showToast('Vui lòng đăng nhập để tiếp tục', 'warning');
        openModal('loginModal');
        return;
    }
    
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Load data for specific modals
        if (modalId === 'profileModal') {
            loadProfile();
        } else if (modalId === 'myReservationsModal') {
            loadMyReservations();
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function switchModal(fromModalId, toModalId) {
    closeModal(fromModalId);
    setTimeout(() => openModal(toModalId), 300);
}

// ==========================================
// Reservation Functions
// ==========================================
function setupReservationForm() {
    const dateInput = document.getElementById('reservationDate');
    const timeInput = document.getElementById('reservationTime');
    const guestsInput = document.getElementById('reservationGuests');
    
    // Load available tables when date/time/guests change
    [dateInput, timeInput, guestsInput].forEach(input => {
        input.addEventListener('change', loadAvailableTables);
    });
}

function setMinReservationDate() {
    const dateInput = document.getElementById('reservationDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
}

async function loadAvailableTables() {
    const date = document.getElementById('reservationDate').value;
    const time = document.getElementById('reservationTime').value;
    const guests = document.getElementById('reservationGuests').value;
    const grid = document.getElementById('tables-grid');
    
    // Clear selection
    document.getElementById('selectedTable').value = '';
    
    if (!date || !time || !guests) {
        grid.innerHTML = '<p class="text-muted">Vui lòng chọn ngày, giờ và số khách để xem bàn trống</p>';
        return;
    }
    
    try {
        const response = await apiCall(`/reservations/available-tables?date=${date}&time=${time}&guests=${guests}`);
        
        if (response.success && response.data.length > 0) {
            grid.innerHTML = response.data.map(table => `
                <div class="table-option" data-id="${table.TableID}" onclick="selectTable(${table.TableID}, this)">
                    <div class="table-number">Bàn ${table.TableNumber}</div>
                    <div class="table-info">${table.Capacity} chỗ</div>
                    <div class="table-info">${table.Location}</div>
                </div>
            `).join('');
        } else {
            grid.innerHTML = '<p class="text-muted">Không có bàn trống phù hợp. Vui lòng chọn thời gian khác.</p>';
        }
    } catch (error) {
        console.error('Error loading tables:', error);
        grid.innerHTML = '<p class="text-muted">Không thể tải danh sách bàn</p>';
    }
}

function selectTable(tableId, element) {
    // Remove selected from all
    document.querySelectorAll('.table-option').forEach(el => {
        el.classList.remove('selected');
    });
    
    // Add selected to clicked
    element.classList.add('selected');
    document.getElementById('selectedTable').value = tableId;
}

async function handleReservation(event) {
    event.preventDefault();
    
    const tableId = document.getElementById('selectedTable').value;
    const date = document.getElementById('reservationDate').value;
    const time = document.getElementById('reservationTime').value;
    const guests = document.getElementById('reservationGuests').value;
    const specialRequest = document.getElementById('specialRequest').value;
    
    if (!tableId) {
        showToast('Vui lòng chọn bàn', 'warning');
        return;
    }
    
    showLoading();
    
    try {
        const response = await apiCall('/reservations', {
            method: 'POST',
            body: JSON.stringify({ tableId, date, time, guests, specialRequest })
        });
        
        if (response.success) {
            showToast(response.message, 'success');
            closeModal('reservationModal');
            
            // Reset form
            document.getElementById('reservationForm').reset();
            setMinReservationDate();
            document.getElementById('tables-grid').innerHTML = '<p class="text-muted">Vui lòng chọn ngày, giờ và số khách để xem bàn trống</p>';
        }
    } catch (error) {
        showToast(error.message || 'Đặt bàn thất bại', 'error');
    } finally {
        hideLoading();
    }
}

async function loadMyReservations() {
    const list = document.getElementById('reservations-list');
    list.innerHTML = '<p class="text-center"><i class="fas fa-spinner fa-spin"></i> Đang tải...</p>';
    
    try {
        const response = await apiCall('/reservations/my-reservations');
        
        if (response.success && response.data.length > 0) {
            list.innerHTML = response.data.map(res => {
                const statusClass = res.Status.toLowerCase();
                const statusText = {
                    'Pending': 'Chờ xác nhận',
                    'Confirmed': 'Đã xác nhận',
                    'Cancelled': 'Đã hủy',
                    'Completed': 'Hoàn thành'
                };
                
                const canCancel = res.Status === 'Pending' || res.Status === 'Confirmed';
                
                return `
                    <div class="reservation-item">
                        <div class="reservation-header">
                            <span class="reservation-id">Mã đặt bàn: #${res.ReservationID}</span>
                            <span class="reservation-status ${statusClass}">${statusText[res.Status] || res.Status}</span>
                        </div>
                        <div class="reservation-details">
                            <div class="reservation-detail">
                                <i class="fas fa-calendar"></i>
                                <span>${formatShortDate(res.ReservationDate)}</span>
                            </div>
                            <div class="reservation-detail">
                                <i class="fas fa-clock"></i>
                                <span>${formatTime(res.ReservationTime)}</span>
                            </div>
                            <div class="reservation-detail">
                                <i class="fas fa-users"></i>
                                <span>${res.NumberOfGuests} khách</span>
                            </div>
                            <div class="reservation-detail">
                                <i class="fas fa-chair"></i>
                                <span>Bàn ${res.TableNumber} - ${res.Location}</span>
                            </div>
                        </div>
                        ${res.SpecialRequest ? `
                            <div class="reservation-detail">
                                <i class="fas fa-comment"></i>
                                <span>${res.SpecialRequest}</span>
                            </div>
                        ` : ''}
                        ${canCancel ? `
                            <div class="reservation-actions">
                                <button class="btn btn-danger" onclick="cancelReservation(${res.ReservationID})">
                                    <i class="fas fa-times"></i> Hủy đặt bàn
                                </button>
                            </div>
                        ` : ''}
                    </div>
                `;
            }).join('');
        } else {
            list.innerHTML = '<p class="text-center text-muted">Bạn chưa có đặt bàn nào</p>';
        }
    } catch (error) {
        console.error('Error loading reservations:', error);
        list.innerHTML = '<p class="text-center text-muted">Không thể tải lịch sử đặt bàn</p>';
    }
}

async function cancelReservation(reservationId) {
    if (!confirm('Bạn có chắc muốn hủy đặt bàn này?')) {
        return;
    }
    
    showLoading();
    
    try {
        const response = await apiCall(`/reservations/cancel/${reservationId}`, {
            method: 'PUT'
        });
        
        if (response.success) {
            showToast('Hủy đặt bàn thành công', 'success');
            loadMyReservations();
        }
    } catch (error) {
        showToast(error.message || 'Hủy đặt bàn thất bại', 'error');
    } finally {
        hideLoading();
    }
}
