# 📚 BookNext – Digital Library Management System

BookNext is a full-stack Digital Library Management System designed to simplify library operations and provide users with an easy way to explore, borrow, and manage books.

The application provides separate access for administrators and users, with secure authentication, book management, book issuing, and return tracking.

## 🚀 Features

### 👤 User Features
- User registration and login.
- Secure JWT-based authentication.
- Explore available books.
- Search and browse books.
- View book details and availability.
- Issue available books.
- Track currently borrowed books.
- View returned books.
- Personal profile and account information.

### 🛠️ Admin Features
- Secure admin authentication.
- Admin dashboard.
- Add, update, and delete books.
- Manage library books and categories.
- View issued books.
- Track active and returned issues.
- Manage book return operations.
- View library statistics and analytics.

## 💻 Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Backend development |
| Spring Boot | REST API development |
| Spring Security | Application security |
| JWT | Authentication and authorization |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
| MySQL | Database |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Font Awesome | Icons |
| Git & GitHub | Version control |

## 🏗️ Project Architecture

BookNext follows a client-server architecture.

```text
             USER / ADMIN
                  |
                  v
        HTML, CSS, JavaScript
                  |
                  v
              REST APIs
                  |
                  v
         Spring Boot Backend
                  |
                  v
          Spring Security
                  |
                  v
        JWT Authentication
                  |
                  v
          Spring Data JPA
                  |
                  v
                MySQL
```

## 📂 Project Modules

### Backend
- Controller Layer
- Service Layer
- Repository Layer
- Entity Layer
- DTO Layer
- Security and JWT Configuration
- Exception Handling

### Frontend
- Landing Page
- Login and Registration
- User Dashboard
- Explore Books
- My Issues
- User Profile
- Admin Dashboard
- Manage Books
- Manage Users
- Manage Issues
- Manage Categories

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Omkarsarvankar18/BookNext-Digital-Library-Management-System.git
```

### 2. Backend Setup

1. Open the backend project in Eclipse or your preferred Java IDE.
2. Configure your MySQL database.
3. Set the required database environment variables:
   - `DB_USERNAME`
   - `DB_PASSWORD`
4. Configure the `JWT_SECRET` environment variable.
5. Run the Spring Boot application.

**Backend URL:**

```text
http://localhost:8080
```

### 3. Frontend Setup

1. Open the frontend folder in Visual Studio Code.
2. Check the API base URL in `js/config/api.js`.
3. Make sure the backend is running.
4. Open the project using VS Code Live Server.

**Frontend URL:**

```text
http://127.0.0.1:5500
```

## 🔐 Security

- JWT-based authentication.
- Role-based access control.
- Separate ADMIN and USER permissions.
- Protected REST API endpoints.
- Authenticated requests using Bearer tokens.

## 📸 Application Screenshots

### Homepage

![BookNext Homepage](./screenshots/homepage.png)

### User Dashboard

![BookNext User Dashboard](./screenshots/user-dashboard.png)

### Explore Books

![BookNext Explore Books](./screenshots/explore-books.png)

### Admin Dashboard

![BookNext Admin Dashboard](./screenshots/admin-dashboard.png)

## 🎯 Project Objective

The main objective of BookNext is to digitize traditional library operations by providing an organized, secure, and user-friendly platform for managing books and tracking borrowing activities.

## 👨‍💻 Developer

**Omkar Sarvankar**

- GitHub: [Omkarsarvankar18](https://github.com/Omkarsarvankar18)
- LinkedIn: [LinkedIn Profile](https://www.linkedin.com/in/omkar-sarvankar-24b151323/)

---

⭐ If you find this project interesting, feel free to explore the repository.
