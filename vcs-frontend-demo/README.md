# VCS Frontend Demo

A comprehensive frontend application demonstrating the VCS (Virtual Container System) APIs built with React, Vite, and TypeScript.

## Features

### 🔐 Authentication
- User login with JWT token management
- Password update functionality
- Token refresh capability
- Secure session management

### 📦 Container Management
- Create new containers with custom images
- Start, stop, and restart containers
- Delete containers with confirmation
- Real-time container status display
- Import/Export containers via Excel files
- Container filtering and sorting

### 👥 User Management
- Create and manage users
- Scope-based permission system
- Create and assign scopes to users
- User deletion with confirmation

### 📊 Reports
- Generate container uptime/downtime reports
- Email report delivery
- Date range selection
- Excel format reports

### 👤 Profile Management
- Update user password
- Refresh authentication tokens
- Security tips and guidelines

## Tech Stack

- **Frontend**: React 18, Vite 4, TypeScript
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Hooks
- **Form Handling**: React Hook Form
- **Notifications**: React Hot Toast
- **Build Tool**: Vite

## API Integration

The frontend integrates with four microservices:

1. **Authentication Service** (Port 8082)
   - Login: `POST /auth/login`
   - Refresh Token: `POST /auth/refresh`
   - Update Password: `PUT /auth/update/password`

2. **Container Management Service** (Port 8081)
   - Create: `POST /containers/create`
   - List: `GET /containers/view`
   - Delete: `DELETE /containers/delete/{id}`
   - Start/Stop/Restart: `POST /containers/{action}/{id}`
   - Import/Export: `POST /containers/import`, `GET /containers/export`

3. **User Management Service** (Port 8085)
   - Users: `GET/POST/DELETE /users/*`
   - Scopes: `GET/POST/DELETE /scopes/*`

4. **Report Service** (Port 8084)
   - Email Reports: `GET /report/mail`

## Getting Started

### Development

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Docker Deployment

The frontend is automatically built and deployed when you run:

```bash
docker compose up -d
```

Access the application at: `http://vcs.localhost`

## Environment Variables

For Vite, environment variables must be prefixed with ``:

- `AUTH_API_URL`: Authentication service URL (default: http://auth.localhost)
- `CONTAINER_API_URL`: Container service URL (default: http://container.localhost)
- `USER_API_URL`: User service URL (default: http://user.localhost)
- `REPORT_API_URL`: Report service URL (default: http://report.localhost)

## Usage

### Login
1. Use your VCS credentials to log in
2. The application will store your JWT token securely
3. Navigate through different sections using the top navigation

### Container Management
- **Create**: Click "Create Container" and provide name and image
- **Control**: Use play/stop/restart buttons for each container
- **Import**: Upload Excel files with container definitions
- **Export**: Download current containers as Excel file

### User Management
- Switch between "Users" and "Scopes" tabs
- Create users and assign scopes for access control
- Manage permissions through the scope system

### Reports
- Enter recipient email and date range
- Generate and email container status reports
- Reports include uptime/downtime statistics

### Profile
- Update your password securely
- Refresh authentication tokens
- View security recommendations

## Security Features

- JWT token-based authentication
- Automatic token refresh
- Secure password updates
- Session management
- Input validation
- Error handling

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Project Structure
```
src/
├── components/          # React components
├── lib/                # API utilities and helpers
├── App.tsx             # Main application component
├── main.tsx            # Application entry point
├── index.css           # Global styles
└── vite-env.d.ts       # Vite environment types
```

### Building for Production

```bash
npm run build
```

This creates a `dist` folder with optimized production files.

### Preview Production Build

```bash
npm run preview
```

## Contributing

1. Follow the existing code structure
2. Use TypeScript for type safety
3. Follow the component-based architecture
4. Test all API integrations
5. Ensure responsive design

## Troubleshooting

### Common Issues

**Connection Errors**: Ensure all backend services are running and accessible
**Authentication Issues**: Check JWT token validity and refresh if needed
**CORS Errors**: Verify API endpoints and network configuration
**Build Errors**: Run `npm install` to ensure all dependencies are installed
**Environment Variables**: Ensure all environment variables are prefixed with ``

### Network Configuration

Add to `/etc/hosts` for local development:
```
127.0.0.1 vcs.localhost auth.localhost container.localhost user.localhost report.localhost
```

### Development vs Production

- **Development**: Uses Vite dev server with hot reload
- **Production**: Builds static files served by Vite preview server
- **Docker**: Uses production build with optimized assets
