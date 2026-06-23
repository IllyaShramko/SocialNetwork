import { io, Socket } from "socket.io-client";
import { ClientEvents, ServerEvents } from "./contract";
import { wsUrl } from "../../constants";

export const ClientSocket: Socket<ServerEvents, ClientEvents> = io(wsUrl, {
	autoConnect: false,
});
