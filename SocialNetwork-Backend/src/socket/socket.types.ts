import { ChatClientEventsContract } from "../modules/chats/types/chat.contracts";
import { MessageClientEvents } from "../modules/message/types/message.contracts";
import type { Socket, Server as SocketIOServer } from "socket.io";
import {
	UserClientEvents,
	UserServerEvents,
} from "../modules/user/types/user.contracts";

export interface AppServerEvents extends UserServerEvents {}
export interface AppClientEvents
	extends MessageClientEvents, UserClientEvents, ChatClientEventsContract {}

export interface SocketData {
	userId: number;
}

export type AuthenticatedSocket = Socket<
	AppClientEvents,
	AppServerEvents,
	object,
	SocketData
>;

export type ServerSocket = SocketIOServer<
	AppClientEvents,
	AppServerEvents,
	object,
	SocketData
>;

export interface SocketController {
	registerHandlers: (
		socket: AuthenticatedSocket,
		ioServer: ServerSocket,
	) => void;
}
