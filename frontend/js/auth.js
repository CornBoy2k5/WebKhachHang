// ==========================================
// Authentication Module
// ==========================================

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem(CONFIG.TOKEN_KEY) !== null;
}

// Get current user info
function getCurrentUser() {
    const userJson = localStorage.getItem(CONFIG.USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
}

// Save user session
function saveSession(token, user) {
    localStorage.setItem(CONFIG.TOKEN_KEY, token);
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
}

// Clear session
function clearSession() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
}

// Update UI based on auth state
function updateAuthUI() {
    const authButtons = document.getElementById('auth-buttons');
    const userMenu = document.getElementById('user-menu');
    const userName = document.getElementById('user-name');
    
    if (isLoggedIn()) {
        const user = getCurrentUser();
        authButtons.style.display = 'none';
        userMenu.style.display = 'flex';
        userName.textContent = user?.fullName || 'Tài khoản';
    } else {
        authButtons.style.display = 'flex';
        userMenu.style.display = 'none';
    }
}

// Handle Login
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    showLoading();
    
    try {
        const response = await apiCall('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password, rememberMe })
        });
        
        if (response.success) {
            saveSession(response.token, response.user);
            closeModal('loginModal');
            updateAuthUI();
            showToast('Đăng nhập thành công! Chào mừng bạn đến với nhà hàng.', 'success');
            
            // Reset form
            document.getElementById('loginForm').reset();
        }
    } catch (error) {
        showToast(error.message || 'Đăng nhập thất bại', 'error');
    } finally {
        hideLoading();
    }
}

// Handle Register
async function handleRegister(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    // Validate passwords match
    if (password !== confirmPassword) {
        showToast('Mật khẩu xác nhận không khớp', 'error');
        return;
    }
    
    showLoading();
    
    try {
        const response = await apiCall('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ fullName, email, phone, password })
        });
        
        if (response.success) {
            closeModal('registerModal');
            showToast('Đăng ký thành công! Vui lòng đăng nhập.', 'success');
            
            // Reset form and open login modal
            document.getElementById('registerForm').reset();
            setTimeout(() => openModal('loginModal'), 500);
        }
    } catch (error) {
        showToast(error.message || 'Đăng ký thất bại', 'error');
    } finally {
        hideLoading();
    }
}

// Handle Logout
async function logout() {
    showLoading();
    
    try {
        await apiCall('/auth/logout', { method: 'POST' });
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    clearSession();
    updateAuthUI();
    hideLoading();
    showToast('Đăng xuất thành công', 'success');
}

// Load user profile
async function loadProfile() {
    if (!isLoggedIn()) return;
    
    try {
        const response = await apiCall('/auth/profile');
        
        if (response.success) {
            document.getElementById('profileEmail').value = response.user.Email;
            document.getElementById('profileName').value = response.user.FullName;
            document.getElementById('profilePhone').value = response.user.Phone || '';
        }
    } catch (error) {
        showToast('Không thể tải thông tin tài khoản', 'error');
    }
}

// Handle Update Profile
async function handleUpdateProfile(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('profileName').value;
    const phone = document.getElementById('profilePhone').value;
    
    showLoading();
    
    try {
        const response = await apiCall('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify({ fullName, phone })
        });
        
        if (response.success) {
            // Update local storage
            const user = getCurrentUser();
            user.fullName = fullName;
            user.phone = phone;
            localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
            
            // Update UI
            document.getElementById('user-name').textContent = fullName;
            
            showToast('Cập nhật thông tin thành công', 'success');
            closeModal('profileModal');
        }
    } catch (error) {
        showToast(error.message || 'Cập nhật thất bại', 'error');
    } finally {
        hideLoading();
    }
}

// Send OTP for password change
async function sendOTP() {
    showLoading();
    
    try {
        const response = await apiCall('/auth/send-otp', {
            method: 'POST'
        });
        
        if (response.success) {
            document.getElementById('changePasswordStep1').style.display = 'none';
            document.getElementById('changePasswordStep2').style.display = 'block';
            showToast('Mã OTP đã được gửi đến email của bạn', 'success');
        }
    } catch (error) {
        showToast(error.message || 'Không thể gửi OTP', 'error');
    } finally {
        hideLoading();
    }
}

// Handle Change Password
async function handleChangePassword(event) {
    event.preventDefault();
    
    const otp = document.getElementById('otpCode').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;
    
    // Validate passwords match
    if (newPassword !== confirmPassword) {
        showToast('Mật khẩu xác nhận không khớp', 'error');
        return;
    }
    
    showLoading();
    
    try {
        const response = await apiCall('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({ otp, newPassword })
        });
        
        if (response.success) {
            showToast('Đổi mật khẩu thành công', 'success');
            closeModal('changePasswordModal');
            
            // Reset form
            document.getElementById('changePasswordForm').reset();
            document.getElementById('changePasswordStep1').style.display = 'block';
            document.getElementById('changePasswordStep2').style.display = 'none';
        }
    } catch (error) {
        showToast(error.message || 'Đổi mật khẩu thất bại', 'error');
    } finally {
        hideLoading();
    }
}

// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling?.querySelector('i') || 
                 input.parentElement.querySelector('.toggle-password i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// Check auth on page load
async function checkAuth() {
    if (!isLoggedIn()) {
        updateAuthUI();
        return;
    }
    
    try {
        const response = await apiCall('/auth/check-auth');
        if (response.success) {
            updateAuthUI();
        } else {
            clearSession();
            updateAuthUI();
        }
    } catch (error) {
        // Token might be expired
        clearSession();
        updateAuthUI();
    }
}
