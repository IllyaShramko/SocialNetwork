import type {
	AuthenticatedSocket,
	ServerSocket,
	SocketController,
} from "../../../socket/socket.types";
import type { PaginatedResponse } from "@app-types/pagination";
import type { PaginationLocals } from "@middlewares/pagination.middleware";
import type {
	CountUnreadMessagesPayload,
	Message,
	MessageCreateData,
	ReadMessagesResult,
	SendMessageDto,
	SendMessagePayload,
	UpdateCountUnreadMessagesDTO,
} from "./message.types";
import { NextFunction, Request, Response } from "express";
import { AuthenticatedUser } from "@app-types/token";

export interface MessageControllerContract {
	getAllByChatId(
		req: Request<
			{ chatId: string },
			PaginatedResponse<Message>,
			object,
			{ pageNumber?: string; limit?: string },
			AuthenticatedUser & PaginationLocals
		>,
		res: Response<
			PaginatedResponse<Message>,
			AuthenticatedUser & PaginationLocals
		>,
		next: NextFunction,
	): Promise<void>;
	sendImages(
		req: Request<
			{ chatId: string },
			Message,
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<Message, AuthenticatedUser>,
		next: NextFunction,
	): Promise<void>;
	readChatMessages(
		req: Request<
			{ chatId: string },
			ReadMessagesResult,
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<ReadMessagesResult, AuthenticatedUser>,
		next: NextFunction,
	): Promise<void>;
}

export interface MessageClientEvents {
	sendMessage: (data: SendMessagePayload) => void;
	getCountUnreadMessages: () => void;
	getCountUnreadMessagesForDirects: () => void;
	getCountUnreadMessagesForGroups: () => void;
}

export interface MessageServerEvents {
	newChatMessage: (data: Message) => void;
	notifyNewMessage: (data: Message) => void;
	updateCountUnreadMessages: (data: CountUnreadMessagesPayload) => void;
	updateCountUnreadMessagesForDirects: (
		data: CountUnreadMessagesPayload,
	) => void;
	updateCountUnreadMessagesForGroups: (
		data: CountUnreadMessagesPayload,
	) => void;
}

export interface MessageSocketControllerContract extends SocketController {
	sendMessage: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data: SendMessagePayload,
	) => void;
	newChatMessage: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data: Message,
	) => void;
	notifyNewMessage: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data: Message,
	) => void;
	updateCountUnreadMessages: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data?: UpdateCountUnreadMessagesDTO,
	) => void;
	updateCountUnreadMessagesForDirects: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data?: UpdateCountUnreadMessagesDTO,
	) => void;
	updateCountUnreadMessagesForGroups: (
		ioServer: ServerSocket,
		socket: AuthenticatedSocket,
		data?: UpdateCountUnreadMessagesDTO,
	) => void;
	emitUnreadCountersForUser: (
		ioServer: ServerSocket,
		userId: number,
	) => Promise<void>;
	notifyUnreadCounters: (
		ioServer: ServerSocket,
		chatId: number,
		excludeUserId: number,
	) => Promise<void>;
}

//

export interface MessageServiceContract {
	getAllByChatId: (
		chatId: number,
		userId: number,
		pagination: PaginationLocals,
	) => Promise<PaginatedResponse<Message>>;
	sendMessage: (dto: SendMessageDto) => Promise<Message>;
	readChatMessages: (
		chatId: number,
		userId: number,
	) => Promise<ReadMessagesResult>;
	getParticipantsIdsByChatId: (chatId: number) => Promise<number[]>;
	getCountUnreadMessages: (
		userId: number,
	) => Promise<CountUnreadMessagesPayload>;
	getCountUnreadMessagesDirects: (
		userId: number,
	) => Promise<CountUnreadMessagesPayload>;
	getCountUnreadMessagesGroups: (
		userId: number,
	) => Promise<CountUnreadMessagesPayload>;
}

export interface MessageRepositoryContract {
	create: (data: MessageCreateData) => Promise<Message>;
	getAllByChatId: (
		chatId: number,
		userId: number,
		pagination: PaginationLocals,
	) => Promise<PaginatedResponse<Message>>;
	markIncomingAsRead: (
		chatId: number,
		userId: number,
	) => Promise<ReadMessagesResult>;
	getCountUnreadMessages: (data: {
		userId: number;
		isGroup: boolean;
	}) => Promise<number>;
	getParticipantsIdsByChatId: (chatId: number) => Promise<number[]>;
}
