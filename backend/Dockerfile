FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /app
COPY . .
RUN chmod +x gradlew && ./gradlew --no-daemon clean build
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
RUN groupadd -r edumanage && useradd -r -g edumanage edumanage
COPY --from=build /app/build/libs/edumanage-1.0.0.jar app.jar
USER edumanage
EXPOSE 8080
ENTRYPOINT ["java","-XX:MaxRAMPercentage=75.0","-jar","app.jar"]
