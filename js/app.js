// Initializes the Supabase client with URL and key
const supabaseUrl = 'https://gvaowqeyqmjtbfhrthsa.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2YW93cWV5cW1qdGJmaHJ0aHNhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgyNDg4ODEsImV4cCI6MjA3MzgyNDg4MX0.gSfgEtm0qXQjvDJDq0DpLDlplpD4ASyEx8wXYTf0LNU';
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

// Initializes the cart from localStorage or sets an empty array if none exists
let cart = JSON.parse(localStorage.getItem('glasscloud-cart')) || [];

// Displays a notification message for 3 seconds
function showNotification(message) {
    const notification = document.getElementById('notification');
    if (!notification) return;
    notification.textContent = message;
    notification.classList.add('show');
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Updates the cart badge with the total number of items in the cart
function updateCartBadge() {
    const cartBadge = document.getElementById('cart-badge');
    if (!cartBadge) return;
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;
    cartBadge.classList.toggle('visible', totalItems > 0);
}

// Saves the cart to localStorage and updates the cart badge and sidebar
function saveCart() {
    localStorage.setItem('glasscloud-cart', JSON.stringify(cart));
    updateCartBadge();
    
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar && cartSidebar.classList.contains('show')) {
        renderCart();
    }
}

// Adds a product to the cart by ID or increments quantity if already present
window.addToCartById = (product) => {
    if (!product || !product.id) return;
    const existingItem = cart.find(item => item.id == product.id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    showNotification(`${product.name} has been added to your cart.`);
};

// Renders the cart items in the sidebar with total price and visibility handling
function renderCart() {
    const cartContainer = document.getElementById('cart-items-container');
    const cartFooter = document.getElementById('cart-footer');
    const totalPriceEl = document.getElementById('cart-total-price');
    if (!cartContainer || !cartFooter || !totalPriceEl) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p class="empty-cart-message">Your cart is empty</p>';
        cartFooter.style.display = 'none';
    } else {
        cartContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p>$${parseFloat(item.price || 0).toFixed(2)}</p>
                </div>
                <div class="cart-item-actions">
                    <button class="quantity-change" data-id="${item.id}" data-change="-1">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-change" data-id="${item.id}" data-change="1">+</button>
                </div>
            </div>
        `).join('');
        
        const total = cart.reduce((sum, item) => sum + (parseFloat(item.price || 0) * item.quantity), 0);
        totalPriceEl.textContent = total.toFixed(2);
        cartFooter.style.display = 'block';
    }
}

// Redirects to the products page with an encoded search query
function performSearchRedirect(query) {
    if (!query || query.length < 1) {
        return;
    }
    const encodedQuery = encodeURIComponent(query);
    window.location.href = `products.html?search=${encodedQuery}`;
}

// The main intro animation for all pages
function initPageAnimations(options = {}) {
    // Grab elements for animation
    const body = document.body;
    const preloader = document.getElementById('preloader');
    const mainContent = document.getElementById('main-content');
    const nav = document.querySelector('.nav');

    // Bail if elements don't exist
    if (!preloader || !mainContent || !nav) return;

    // Lock scroll during the intro
    body.style.overflow = 'hidden';

    // Set up the GSAP timeline
    const tl = gsap.timeline({
        onComplete: () => {
            body.style.overflow = ''; // Unlock scroll when done
            // Fire page-specific animations if a callback is provided
            if (typeof options.onComplete === 'function') {
                options.onComplete();
            }
        }
    });

    // Define the animation steps
    tl.to(preloader, {
        duration: options.duration || 1.2,
        opacity: 0,
        ease: "power2.inOut",
        delay: options.delay || 1,
        onComplete: () => preloader.style.display = 'none' // Hide it for good
    })
    .to(nav, { duration: 1, opacity: 1, ease: "power2.out" }, "-=0.5")
    .to(mainContent, { duration: 1, opacity: 1, ease: "power2.out" }, "<");
}

// Initializes event listeners and functionality for the application
function initializeApp() {
    // Selects DOM elements for navigation, modals, and buttons
    const nav = document.querySelector('.nav');
    const navToggle = document.querySelector('.nav__toggle');
    const navMobile = document.querySelector('.nav__mobile');
    const lightEffect = document.getElementById('light-effect-wrapper');
    const searchBtn = document.getElementById('search-btn');
    const searchOverlay = document.querySelector('.search-overlay');
    const searchInput = document.querySelector('.search-overlay__input');
    const accountBtn = document.getElementById('account-btn');
    const cartBtn = document.getElementById('cart-btn');
    const authModal = document.getElementById('auth-modal');
    const cartSidebar = document.getElementById('cart-sidebar');
    const showSignupBtn = document.getElementById('show-signup');
    const showLoginBtn = document.getElementById('show-login');
    const loginView = document.getElementById('login-view');
    const signupView = document.getElementById('signup-view');
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptCookiesBtn = document.getElementById('cookie-accept-btn');
    const checkoutBtn = document.getElementById('checkout-btn');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const logoutModal = document.getElementById('logout-modal');
    const logoutEmailDisplay = document.getElementById('logout-email-display');
    const logoutSwitchBtn = document.getElementById('logout-switch-btn');
    const logoutConfirmBtn = document.getElementById('logout-confirm-btn');

    // Updates light effect position based on mouse movement
    if (lightEffect) {
        document.addEventListener('mousemove', (e) => {
            lightEffect.style.setProperty('--mouse-x', `${e.clientX}px`);
            lightEffect.style.setProperty('--mouse-y', `${e.clientY}px`);
        });
    }

    // Toggles sticky navigation class based on scroll position
    if (nav) {
        window.addEventListener('scroll', () => {
            nav.classList.toggle('sticky', window.scrollY > 50);
        });
    }

    // Handles cart quantity changes when clicking increase or decrease buttons
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('quantity-change')) {
            const id = e.target.dataset.id;
            const change = parseInt(e.target.dataset.change, 10);
            const itemIndex = cart.findIndex(item => item.id == id);
            if (itemIndex > -1) {
                cart[itemIndex].quantity += change;
                if (cart[itemIndex].quantity <= 0) {
                    cart.splice(itemIndex, 1);
                }
                saveCart();
            }
        }
    });

    // Triggers search redirect when pressing Enter in the search input
    searchInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const query = searchInput.value.trim();
            performSearchRedirect(query);
        }
    });

    // Handles signup form submission with Supabase authentication
    signupForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const { data, error } = await supabaseClient.auth.signUp({ email, password });
        if (error) {
            showNotification('Error: ' + error.message);
        } else {
            showNotification('Registration successful! Please check your email to continue.');
            authModal?.classList.remove('show');
        }
    });

    // Handles login form submission with Supabase authentication
    loginForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
            showNotification('Error: ' + error.message);
        } else {
            showNotification('Login successful!');
            authModal?.classList.remove('show');
        }
    });

    // Toggles between auth modal and logout modal based on session status
    accountBtn?.addEventListener('click', async () => {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (session) {
            if (logoutEmailDisplay) {
                logoutEmailDisplay.textContent = `Logged in as ${session.user.email}`;
            }
            logoutModal?.classList.add('show');
        } else {
            authModal?.classList.add('show');
        }
    });

    // Handles Google OAuth login with Supabase
    const googleLoginBtn = document.getElementById('google-login-btn');
    googleLoginBtn?.addEventListener('click', async () => {
        try {
            const { error } = await supabaseClient.auth.signInWithOAuth({
                provider: 'google',
            });
            if (error) {
                showNotification(`Error: ${error.message}`);
            }
        } catch (error) {
            showNotification('An unexpected error occurred.');
        }
    });

    // Logs out the current user and shows the auth modal
    logoutSwitchBtn?.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        logoutModal?.classList.remove('show');
        authModal?.classList.add('show');
        showNotification('Previous user logged out.');
    });

    // Logs out the current user and closes the logout modal
    logoutConfirmBtn?.addEventListener('click', async () => {
        await supabaseClient.auth.signOut();
        logoutModal?.classList.remove('show');
        showNotification('You have been logged out.');
    });

    // Opens the search overlay when clicking the search button
    searchBtn?.addEventListener('click', () => searchOverlay?.classList.add('show'));

    // Opens the cart sidebar and renders cart items
    cartBtn?.addEventListener('click', () => {
        renderCart();
        cartSidebar?.classList.add('show');
    });

    // Redirects to the checkout page when clicking the checkout button
    checkoutBtn?.addEventListener('click', () => {
        window.location.href = 'checkout.html';
    });

    // Closes overlays and modals when clicking their close buttons
    document.querySelectorAll('.search-overlay__close, .cart-close, .modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            searchOverlay?.classList.remove('show');
            cartSidebar?.classList.remove('show');
            authModal?.classList.remove('show');
            logoutModal?.classList.remove('show');
        });
    });
    
    // Closes modals and overlays when clicking outside their content
    document.addEventListener('click', (e) => {
        if (e.target === authModal) authModal.classList.remove('show');
        if (e.target === logoutModal) logoutModal.classList.remove('show');
        if (e.target === searchOverlay) searchOverlay.classList.remove('show');
    });

    // Switches to the signup view in the auth modal
    showSignupBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        if(loginView && signupView) {
            loginView.style.display = 'none';
            signupView.style.display = 'block';
        }
    });

    // Switches to the login view in the auth modal
    showLoginBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        if(loginView && signupView) {
            signupView.style.display = 'none';
            loginView.style.display = 'block';
        }
    });

    // Toggles the mobile navigation menu
    navToggle?.addEventListener('click', () => {
        nav?.classList.toggle('open');
        navMobile?.classList.toggle('open');
    });

    // Shows the cookie banner after a 2-second delay if cookies are not accepted
    if (!localStorage.getItem('cookiesAccepted')) {
        setTimeout(() => cookieBanner?.classList.add('show'), 2000);
    }

    // Hides the cookie banner and saves acceptance to localStorage
    acceptCookiesBtn?.addEventListener('click', () => {
        cookieBanner?.classList.remove('show');
        localStorage.setItem('cookiesAccepted', 'true');
    });

    // Updates the cart badge on page load
    updateCartBadge();
}

// Runs the initialization function when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializeApp);