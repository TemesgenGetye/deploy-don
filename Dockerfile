FROM node:20-alpine

WORKDIR /app

# Copy microservices source
COPY microservices ./microservices
COPY start-all-services.sh ./start-all-services.sh

RUN chmod +x start-all-services.sh

# Install dependencies and build each existing service
WORKDIR /app/microservices/messaging-service
RUN npm install && npm run build

WORKDIR /app/microservices/request-service
RUN npm install && npm run build

WORKDIR /app

# Expose service ports
EXPOSE 3003 3004

# Start all services in a single container
CMD ["./start-all-services.sh"]

