# 🛒 ShopZone — Premium E-Commerce Store

A complete, full-stack E-Commerce application built with a modern tech stack.

## ✨ Features
- **Modern UI**: A responsive, premium dark theme built with raw CSS and HTML.
- **Product Catalog**: Browse products by category, search by name/description.
- **Product Details**: View product images, specs, stock availability, and add to cart with quantity.
- **Shopping Cart**: Real-time cart management with quantity updates, subtotal, and tax calculations.
- **Checkout**: Place orders with shipping information.
- **User Authentication**: Secure JWT-based login and registration system.
- **Order History**: Track your past orders, view status, and see detailed items per order.
- **Auto-Database Setup**: The server automatically creates the database, tables, and seeds sample products on first run.

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3 (Custom Variables, Flexbox/Grid), Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MySQL (using `mysql2` package)
- **Authentication**: JWT (JSON Web Tokens) & bcryptjs

---

## 🚀 Getting Started

### Prerequisites
Make sure you have installed:
1. [Node.js](https://nodejs.org/) (v14 or higher)
2. [MySQL](https://dev.mysql.com/downloads/installer/) Server running.

### 1. Database Configuration
By default, the server connects to MySQL using the `root` user with an empty password. 
If your MySQL setup uses a different username or password, update the `.env` file located in the `server/` directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ecommerce_db
PORT=4000
JWT_SECRET=shopzone_jwt_secret_2024
```

### 2. Install Dependencies
Open your terminal and navigate to the `server` folder, then run:
```bash
cd server
npm install
```

### 3. Start the Server
Run the server using the start script:
```bash
cd server
npm start
```
*Note: The server will automatically create the `ecommerce_db` database, necessary tables (users, products, orders, order_items), and seed 12 sample products if they don't exist.*

### 4. Open the App
The frontend is served directly by the backend from the `public` folder.
Simply open your web browser and go to:
```
http://localhost:4000
```

---

## 📂 Project Structure

```
ecommerce/
├── public/                  # Frontend files (Served by Express)
│   ├── css/
│   │   └── style.css        # Main stylesheet (Dark theme, responsive)
│   ├── js/
│   │   ├── auth.js          # Login & Register logic
│   │   ├── cart.js          # Cart management
│   │   ├── checkout.js      # Order placement
│   │   ├── main.js          # Shared utilities, navbar rendering
│   │   ├── orders.js        # User order history
│   │   ├── product-detail.js# Single product view
│   │   └── products.js      # Product listing & search
│   ├── cart.html            # Cart page
│   ├── checkout.html        # Checkout page
│   ├── index.html           # Homepage & Products page
│   ├── login.html           # Login page
│   ├── orders.html          # Order history page
│   ├── product.html         # Product detail page
│   └── register.html        # Registration page
│
├── server/                  # Backend Node.js/Express App
│   ├── config/
│   │   └── db.js            # MySQL connection pool
│   ├── controllers/
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── routes/
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   ├── .env                 # Environment variables
│   ├── package.json         # Node dependencies
│   └── server.js            # Main Express server entry point (Auto DB Init)
│
└── README.md                # Project documentation
```

Enjoy shopping! 🛍️
