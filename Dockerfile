# Use Node.js LTS
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json first for caching
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the files including public folder
COPY . .

# Expose port
EXPOSE 3000

# Run the backend
CMD ["node", "index.js"]