# ---- Stage 1: Build ----
FROM maven:3.9-eclipse-temurin-21 AS build

WORKDIR /app

# Cache dependencies first
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source and build
COPY src ./src
RUN mvn clean package -DskipTests -B

# ---- Stage 2: Run ----
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Create non-root user
RUN addgroup -S ecopulse && adduser -S ecopulse -G ecopulse

COPY --from=build /app/target/*.jar app.jar

RUN chown ecopulse:ecopulse app.jar
USER ecopulse

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
