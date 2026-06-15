# Stage 1: Build the React application
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm ci --registry=https://registry.npmjs.org/

# Copy the rest of the application files and build
COPY . .
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:alpine

# Copy built files from Stage 1 to Nginx's public folder
COPY --from=build /app/dist /usr/share/nginx/html

# Copy the dynamic Nginx server template
COPY nginx.conf.template /etc/nginx/templates/default.conf.template

# Default port that Cloud Run/Docker will use if not specified
ENV PORT=8080

# Expose the default port
EXPOSE 8080

# Nginx official image automatically processes templates and starts Nginx
CMD ["nginx", "-g", "daemon off;"]
