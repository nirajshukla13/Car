# RideBazaar India - Car & Bike E-Commerce Platform

A full-stack vehicle marketplace platform for buying and selling new & used cars and bikes across India.

## 🚀 Features

### Core Features (MVP)
- **Home Page**: Hero search, featured deals, quick category navigation
- **Advanced Search & Filters**: Filter by make, model, price (INR), fuel type, transmission, location, year, and more
- **Vehicle Detail Pages**: 
  - Complete specifications and vehicle history
  - Image gallery
  - Interactive EMI calculator
  - Test drive booking
  - Reserve with deposit (Razorpay mock)
- **User Authentication**: JWT-based login/register with buyer, seller, and dealer roles
- **User Account**: 
  - Wishlist management
  - Compare vehicles (up to 4)
  - Booking history
  - Transaction history
- **Seller Dashboard**: 
  - Add/manage listings
  - View stats (listings, views, bookings)
  - Inventory management
- **Payment Integration**: Mock Razorpay payment flow (deposit/reservation)

## 🛠 Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor (async driver)
- **Authentication**: JWT with bcrypt password hashing
- **API**: RESTful API with automatic OpenAPI documentation

### Frontend
- **Framework**: React (JSX only, no TypeScript)
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/UI
- **State Management**: React Context API
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Toast Notifications**: Sonner

## 💰 Currency Format

All prices are displayed in Indian Rupees (INR) using the format: ₹6,50,000

## 📊 Sample Data

10 vehicles included (6 cars + 4 bikes) across major Indian cities with realistic INR pricing.

## 🔒 Security

- Bcrypt password hashing
- JWT authentication
- Environment variable protection
- Input validation

This quickstart has a full stack application running, complete with front-end, back-end, and database.
