# ---- Stage 1: build the app (uses the big SDK image) ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy only the project file first so Docker can cache the restore step
COPY QuickBite.Api.csproj ./
RUN dotnet restore

# Now copy the rest of the code and build a release version
COPY . ./
RUN dotnet publish -c Release -o /app/publish --no-restore

# ---- Stage 2: run the app (uses the small runtime image) ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish ./

# Safety net: never start in Development on the server
ENV ASPNETCORE_ENVIRONMENT=Production

# Render tells the app which port to use through the PORT variable
CMD ["sh", "-c", "ASPNETCORE_URLS=http://+:${PORT:-10000} dotnet QuickBite.Api.dll"]