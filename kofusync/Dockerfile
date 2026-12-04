# Compila el servidor a un ejecutable nativo y lo copia a una imagen mínima.
FROM dart:stable AS build
WORKDIR /app
COPY pubspec.yaml ./
RUN dart pub get
COPY bin ./bin
RUN dart compile exe bin/server.dart -o /app/kofusync

FROM scratch
COPY --from=build /runtime/ /
COPY --from=build /app/kofusync /app/kofusync
# Versión web de KofuReader (la compila el workflow; en local la carpeta solo tiene .gitkeep).
COPY web /web
ENV KOFUSYNC_DATA=/data KOFUSYNC_PORT=8080 KOFUSYNC_WEB=/web
EXPOSE 8080
CMD ["/app/kofusync"]
