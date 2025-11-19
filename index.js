import express, { response } from "express";
import { estudiantes, servidorIniciado } from "./funciones.js";
import http from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const servidor = express();
const port = 3000;

///middlewares
servidor.use(express.static("public"));

servidor.use(express.json());

servidor.use((peticion, respuesta, siguiente) => {
  console.log(
    `[${new Date().toISOString()}] ${peticion.method} ${peticion.url}`
  );
  siguiente();
});

servidor.use((peticion, respuesta, siguiente) => {
  const inicio = Date.now();

  respuesta.on("finish", () => {
    const duracion = Date.now() - inicio;
    console.log(`⏱️  Tiempo de respuesta: ${duracion}ms`);
  });

  siguiente();
});

// servidor.use((peticion, respuesta, siguiente) => {
//   const autorizacion = peticion.get("authorization");
//   const contraseña = 1234;

//   if (autorizacion == contraseña) siguiente();
//   else respuesta.status(401).send();
// });

// servidor.use((peticion, respuesta, siguiente) => {
//   const content_type = peticion.get("content-type");

//   if (content_type == "application/json") siguiente();
//   else if (content_type == "text/plain") siguiente();
//   else response.status(415).send("content-type no soportado!");
// });

////rutas

// Servir el archivo HTML del cliente
servidor.get("/", (req, res) => {
  res.sendFile(__dirname + "/cliente.html");
});

let directorio = {
  "arroz-chino": "3126851068",
  tienda: "312244343",
  "comida-rapida": "312312312",
};

const docentes = ["juan", "camilo", "paula"];

servidor.get("/estudiantes", estudiantes);

servidor.get("/docentes", (peticion, respuesta) => {
  respuesta.send(docentes);
});

servidor.post("/docentes", (peticion, respuesta) => {
  const profesor = peticion.body;
  docentes.push(profesor.nombre);
  respuesta.send("se ha añadido un profesor!");
});

servidor.post("/crear-contacto", (peticion, respuesta) => {
  const body = peticion.body;
  directorio = { ...directorio, ...body };
  respuesta.send("contacto creado");
});

servidor.get("/contactos", (peticion, respuesta) => {
  respuesta.send(directorio);
});

servidor.delete("/eliminar-contacto", (peticion, respuesta) => {
  const { clave } = peticion.body;
  delete directorio[clave];
  respuesta.send("contacto eliminado!!");
});

////// webSocket

const servidor2 = http.createServer(servidor);
const sesion = new Server(servidor2);

sesion.on("connection", (socket) => {
  console.log("alguien se ha conectado!");
  console.log(socket)

  socket.on("mensajes", (mensaje) => {
    console.log("unu suario quiere enviar el mensaje: ", mensaje)

    sesion.emit("respuesta", "mensaje: " + mensaje)
  })

  socket.on("disconnect", () => {
    console.log("alguien se ha desconectado!");
  });
});

///listen

servidor2.listen(port, servidorIniciado);