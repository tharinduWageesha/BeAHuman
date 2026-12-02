# Stage 1: Build JAR using Maven
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Minimal Production JRE 21 Image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Install fontconfig and dejavu fonts for PDF Unicode rendering
RUN apk add --no-cache fontconfig ttf-dejavu

# Create non-root user for security
RUN addgroup -S beahuman && adduser -S beahuman -G beahuman
USER beahuman

COPY --from=build /app/target/beahuman-backend-1.0.0-boot.jar app.jar

ENV SERVER_PORT=8080
EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseG1GC", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
