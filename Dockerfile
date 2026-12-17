# 1) Build do front (Angular) → dist/agenda-web/browser
FROM node:22-alpine AS web
WORKDIR /web
COPY web/package*.json ./
RUN npm ci
COPY web/ .
RUN npm run build

# 2) Build/publish da API (.NET)
# Versões fixadas (não usar tag móvel 10.0): um patch novo do runtime pode mudar
# comportamento — ex.: validação de record — e quebrar o build/boot sem aviso.
FROM mcr.microsoft.com/dotnet/sdk:10.0.300 AS api
WORKDIR /src
COPY api/*.csproj ./
RUN dotnet restore
COPY api/ .
RUN dotnet publish -c Release -o /app/publish

# 3) Runtime: a API serve o Angular a partir de wwwroot
# aspnet 10.0.8 é o runtime que acompanha o SDK 10.0.300 (versões validadas).
FROM mcr.microsoft.com/dotnet/aspnet:10.0.8 AS final
WORKDIR /app
COPY --from=api /app/publish ./
COPY --from=web /web/dist/agenda-web/browser ./wwwroot
ENTRYPOINT ["dotnet", "Agenda.Api.dll"]
