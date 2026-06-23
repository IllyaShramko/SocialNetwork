import express from "express";
import { router } from "./routes";
import { env } from "../config/env";
import { errorMiddleware } from "@middlewares/error.middleware";
import { logMiddleware } from "@middlewares/log.middleware";
import cors from "cors";
import { originalDir, uploadDir } from "@config/path";
import { createServer } from "http";
import { SocketManagerIO } from "../socket";
import { authSocketMiddleware } from "@middlewares/auth.middleware";
import { MessageSocketController } from "../modules/message/message.socket.controller";
import { UserSocketController } from "../modules/user/user.socket.controller";
import { ChatSocketController } from "../modules/chats/chat.socket.controller";
import { cloudinaryMediaMiddleware } from "@middlewares/cloudinary-media.middleware";

const app = express();

const httpServer = createServer(app);

const socketManager = new SocketManagerIO(httpServer);

socketManager.useMiddleware(authSocketMiddleware);
app.set("ioServer", socketManager.getServer());

socketManager.initConnection((socket, ioServer) => {
	MessageSocketController.registerHandlers(socket, ioServer);
	UserSocketController.registerHandlers(socket, ioServer);
	ChatSocketController.registerHandlers(socket, ioServer);
});
app.use(express.json());
app.use(cors({ origin: "*" }));

app.use(
	"/media",
	cloudinaryMediaMiddleware([uploadDir, originalDir]),
	express.static(uploadDir),
	express.static(originalDir),
);

app.use(logMiddleware);
app.use("/", router);
app.use(errorMiddleware);

httpServer.listen(env.PORT, env.HOST, () => {
	console.log(`Server started on http://${env.HOST}:${env.PORT}`);
	console.log(`Socket server started on ws://${env.HOST}:${env.PORT}`);
});
