# Use the official Node.js image as a base image
FROM node:20
 
# Create and change to the app directory
WORKDIR /usr/src/app
 
# Copy package.json and package-lock.json
COPY package*.json ./
 
# Install dependencies
RUN npm install
 
# Copy the rest of the application code
COPY . .
 
# Expose the port the app runs on
EXPOSE 3002
 
# Define environment variable (optional)
# ENV NODE_ENV=production
 
# Start the application
CMD ["node", "server.js"]