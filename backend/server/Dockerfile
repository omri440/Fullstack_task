# Use official Node.js image
FROM node:18

# Set work directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy backend code
COPY . .

# Expose backend port
EXPOSE 8080

# Start the server
CMD ["node", "index.js"]
