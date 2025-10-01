const App = {
    // Main app state
    state: {
        cart: [],
        user: null,
    },
    // Cached DOM elements
    nodes: {},

    // Initialize the page
    async init() {
        document.addEventListener('DOMContentLoaded', async () => {
            this.loadStateFromLocalStorage();
            this.cacheDOMElements();
            this.initStripe();
            this.initPayPal(); // Initialize PayPal buttons
            this.bindEvents();
            await this.populateCountries();
            this.render();
            this.prefillUserInfo();
        });
    },

    // Pull cart and user from localStorage
    loadStateFromLocalStorage() {
        this.state.cart = JSON.parse(localStorage.getItem('glasscloud-cart')) || [];
        this.state.user = JSON.parse(localStorage.getItem('glasscloud-user')) || null;
    },
    
    // Cache DOM nodes for this page
    cacheDOMElements() {
        this.nodes = {
            checkoutItems: document.getElementById('checkout-items'),
            orderTotal: document.getElementById('order-total'),
            placeOrderBtn: document.getElementById('place-order-btn'),
            checkoutForm: document.getElementById('checkout-form'),
            cardElementContainer: document.getElementById('card-element'),
            cardErrors: document.getElementById('card-errors'),
            countrySelect: document.getElementById('country'),
        };
    },

    // Set up Stripe Elements
    initStripe() {
        if (!this.nodes.cardElementContainer) return;

        this.stripe = Stripe('pk_test_51SAo4x3AbetwvGQDllE1obzadMH8VsMpErpEj9HimU42wuZ1KiUeEFpjqyf8WFbQHcIWejNNuoxRNUqDVK2qx0yc00WEE7cVED');
        const elements = this.stripe.elements();
        this.cardElement = elements.create('card', {
            style: { base: { fontSize: '16px', color: '#32325d' } },
            hidePostalCode: true // We collect the postal code in our own form field
        });
        this.cardElement.mount(this.nodes.cardElementContainer);
        this.cardElement.on('change', (e) => {
            this.nodes.cardErrors.textContent = e.error ? e.error.message : '';
        });
    },

    // Set up PayPal buttons
    initPayPal() {
        if (!document.getElementById('paypal-button-container')) return;

        paypal.Buttons({
            // Set up the transaction details when the button is clicked
            createOrder: (data, actions) => {
                const totalAmount = this.calculateTotal().toFixed(2);
                return actions.order.create({
                    purchase_units: [{
                        amount: {
                            value: totalAmount
                        }
                    }]
                });
            },

            // Fires after the user approves the transaction in the PayPal popup
            onApprove: async (data, actions) => {
                console.log('PayPal orderID received:', data.orderID);
                
                this.setOrderButtonState(true, 'Processing PayPal...');
                
                try {
                    const cartItems = this.state.cart;

                    // Call our secure backend function with the real orderID
                    const { data: result, error } = await supabaseClient.functions.invoke('capture-paypal-order', {
                        body: { 
                            orderID: data.orderID,
                            items: cartItems
                        }
                    });

                    if (error || result.error) {
                        throw new Error(error?.message || result?.error);
                    }

                    // On success, clear the cart and redirect
                    this.clearCart();
                    showNotification('PayPal payment successful! Redirecting...');
                    setTimeout(() => window.location.href = `order-success.html?order=${result.orderId}`, 2000);

                } catch (err) {
                    console.error('PayPal onApprove error:', err);
                    showNotification(`Payment failed: ${err.message}`);
                    this.setOrderButtonState(false, 'Place Order');
                }
            },
            
            // Handles errors that occur with the PayPal button itself
            onError: (err) => {
                console.error('PayPal button error:', err);
                showNotification('PayPal encountered an error. Please try again.');
                this.setOrderButtonState(false, 'Place Order');
            },
            
            // Handles when the user closes the PayPal popup without paying
            onCancel: (data) => {
                console.log('PayPal payment cancelled by user');
                showNotification('Payment cancelled.');
                this.setOrderButtonState(false, 'Place Order');
            }
            
        }).render('#paypal-button-container');
    },

    // Set up page-specific event listeners
    bindEvents() {
        this.nodes.placeOrderBtn?.addEventListener('click', this.handlePlaceOrder.bind(this));
    },
    
    // Main render function to update UI
    render() {
        updateCartBadge(); 
        this.renderCheckoutItems();
    },

    // Fetch country list and populate the select dropdown
    async populateCountries() {
        try {
            const { data: countries, error } = await supabaseClient
                .from('countries')
                .select('code, name')
                .order('name', { ascending: true });

            if (error) throw error;
            if (!this.nodes.countrySelect) return;
            
            const defaultOption = document.createElement('option');
            defaultOption.value = "";
            defaultOption.textContent = "Select Country";
            defaultOption.disabled = true;
            defaultOption.selected = true;
            this.nodes.countrySelect.appendChild(defaultOption);

            countries.forEach(country => {
                const option = document.createElement('option');
                option.value = country.code;
                option.textContent = country.name;
                this.nodes.countrySelect.appendChild(option);
            });

        } catch (error) {
            console.error('Error fetching countries:', error.message);
        }
    },
    
    // Fires when the main 'Place Order' (Stripe) button is clicked
    async handlePlaceOrder(e) {
        e.preventDefault();

        if (!this.nodes.checkoutForm.checkValidity()) {
            this.nodes.checkoutForm.reportValidity();
            return;
        }
        if (this.state.cart.length === 0) {
            showNotification('Your cart is empty');
            return;
        }

        this.setOrderButtonState(true, 'Processing...');

        try {
            // Send the entire cart to the backend function for secure price verification
            const { data: paymentIntent, error: functionError } = await supabaseClient.functions.invoke('create-payment-intent', {
                body: { items: this.state.cart } 
            });

            if (functionError) throw functionError;
            if (paymentIntent.error) throw new Error(paymentIntent.error);

            const billingDetails = this.getBillingDetails();
            const { error: stripeError } = await this.stripe.confirmCardPayment(paymentIntent.client_secret, {
                payment_method: { card: this.cardElement, billing_details: billingDetails }
            });
            if (stripeError) throw stripeError;

            const orderData = this.createOrderDataObject(paymentIntent.id, billingDetails);
            const { data: newOrder, error } = await supabaseClient.from('orders').insert(orderData).select().single();
            if (error) throw error;
            
            this.clearCart();
            showNotification('Order placed successfully! Redirecting...');
            setTimeout(() => window.location.href = `order-success.html?order=${newOrder.id}`, 2000);

        } catch (error) {
            showNotification(error.message || 'Payment failed. Please try again.');
        } finally {
            this.setOrderButtonState(false, 'Place Order');
        }
    },

    // Renders the items in the order summary sidebar
    renderCheckoutItems() {
        if (!this.nodes.checkoutItems) return;
        const total = this.calculateTotal();
        if (this.state.cart.length === 0) {
            this.nodes.checkoutItems.innerHTML = '<p style="text-align: center; color: #888; padding: 20px 0;">No items to check out</p>';
            this.nodes.orderTotal.textContent = '0.00';
            this.setOrderButtonState(true);
        } else {
            this.nodes.checkoutItems.innerHTML = this.state.cart.map(item => `
                <div class="order-item">
                    <img src="${item.image}" alt="${item.name}">
                    <div class="order-item-details">
                        <h4>${item.name}</h4>
                        <p>Qty: ${item.quantity}</p>
                    </div>
                    <span style="margin-left: auto; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</span>
                </div>
            `).join('');
            this.nodes.orderTotal.textContent = total.toFixed(2);
            this.setOrderButtonState(false);
        }
    },
    
    // Page-specific helper functions
    calculateTotal() {
        return this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    prefillUserInfo() {
        if (this.state.user?.email && document.getElementById('email')) {
            document.getElementById('email').value = this.state.user.email;
        }
    },
    setOrderButtonState(disabled, text = 'Place Order') {
        if (!this.nodes.placeOrderBtn) return;
        this.nodes.placeOrderBtn.disabled = disabled;
        this.nodes.placeOrderBtn.textContent = text;
    },
    getBillingDetails() {
        return {
            name: document.getElementById('full-name').value,
            email: document.getElementById('email').value,
            address: {
                line1: document.getElementById('address').value,
                city: document.getElementById('city').value,
                postal_code: document.getElementById('postal-code').value,
                state: document.getElementById('state').value,
                country: this.nodes.countrySelect.value
            }
        };
    },
    createOrderDataObject(paymentIntentId, shippingDetails) {
        return {
            user_id: this.state.user?.id || null,
            items: this.state.cart,
            total: this.calculateTotal(),
            shipping: shippingDetails,
            payment_info: { payment_intent_id: paymentIntentId },
            status: 'paid'
        };
    },
    clearCart() {
        localStorage.removeItem('glasscloud-cart');
        this.state.cart = [];
        this.render();
    }
};

// Start the app
App.init();