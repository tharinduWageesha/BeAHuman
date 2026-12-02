# Stage 1: Build Angular Frontend
FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
RUN npm run build -- --configuration production

# Stage 2: Build Spring Boot Backend with embedded static frontend
FROM maven:3.9.9-eclipse-temurin-21-alpine AS backend-build
WORKDIR /backend
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B
COPY backend/src ./src

# Copy built Angular files directly into Spring Boot static resources
COPY --from=frontend-build /frontend/dist/frontend/browser ./src/main/resources/static/

RUN mvn clean package -DskipTests

# Stage 3: Minimal Production JRE 21 Container
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Install fontconfig and fonts for PDF Unicode rendering (Sinhala & Tamil)
RUN apk add --no-cache fontconfig ttf-dejavu

RUN addgroup -S beahuman && adduser -S beahuman -G beahuman
USER beahuman

COPY --from=backend-build /backend/target/beahuman-backend-1.0.0-boot.jar app.jar

ENV SERVER_PORT=8080
EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseG1GC", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
