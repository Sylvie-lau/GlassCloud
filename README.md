# GlassCloud

A comprehensive full-stack e-commerce project demonstrating end-to-end development of a fictional artisanal glass store, "GlassCloud". All visual assets for the products were generated via AI.

---

## Frontend Features

### UI & Animation
* A responsive and highly interactive UI built with modern **Vanilla JS** and **CSS3**.
* A dynamic bestsellers carousel component built with **React**.
* Rich, engaging user experience crafted with advanced animation libraries including:
    * **GSAP** & **ScrollTrigger** for complex scroll-based animations.
    * **AOS** for module entrance effects.
    * **Splitting.js** for character-level text animations.

---

## Backend & Integrations

### Core Backend (Supabase)
* **Authentication:** Full user management system supporting traditional email/password sign-up and social login with **Google OAuth**.
* **Database:** **PostgreSQL** database via Supabase to manage all products, user data, and order history.
* **Serverless Functions:** Secure, server-side logic handled by **Supabase Edge Functions** for critical operations like creating payment intents and capturing orders, ensuring sensitive processes are not exposed on the client-side.

### Third-Party Integrations
* **Payment Gateways:** Dual payment gateway implementation, offering users the choice between secure credit card payments with **Stripe** and an alternative with **PayPal**.
* **Analytics:** Integrated **Google Analytics** for tracking user behavior and site traffic to provide business insights.
