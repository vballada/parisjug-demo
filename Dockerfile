# One image = Spring Boot API + Angular front. Built by the CI, deployed on Render.

FROM node:22-alpine AS front
WORKDIR /front
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npx ng build

FROM eclipse-temurin:25-jdk AS back
WORKDIR /back
COPY backend/.mvn .mvn
COPY backend/mvnw backend/pom.xml ./
RUN ./mvnw -q -B dependency:go-offline
COPY backend/src src
COPY --from=front /front/dist/frontend/browser/ src/main/resources/static/
# Files produced by the pipeline for the demo (receipt.json, selfie.jpg). The folder may be empty.
COPY run/ src/main/resources/static/run/
RUN ./mvnw -q -B package -DskipTests

FROM eclipse-temurin:25-jre
ARG GIT_COMMIT=unknown
ENV GIT_COMMIT=${GIT_COMMIT}
WORKDIR /app
COPY --from=back /back/target/backend-*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
