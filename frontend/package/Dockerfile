  # Use the official Node.js image as a base image
  FROM node:21
 
  # Create and change to the app directory
  WORKDIR /usr/src/app
   
  # Copy package.json and package-lock.json (or yarn.lock)
  COPY package*.json ./
   
  # Install dependencies
  RUN npm install
   
  # Copy the rest of the application code
  COPY . .
   
  # Build the application for production
  RUN npm run build
   
  # Expose the port the app runs on
  EXPOSE 3000
   
  # Define environment variable (optional)
  ENV NUXT_HOST=0.0.0.0
  ENV NUXT_PORT=3000
  ENV NODE_ENV="production"
   
  # Start the application
  CMD ["npm", "start"]