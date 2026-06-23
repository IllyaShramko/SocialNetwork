import { AuthenticatedUser } from "@app-types/token";
import type { PaginationLocals } from "@middlewares/pagination.middleware";
import type { NextFunction, Request, Response } from "express";
import type {
	ChatCreateData,
	ChatCreated,
	ChatCreateDto,
	ChatMedia,
	ChatUserSearchResult,
	ChatWithPreview,
	ChatWithUsers,
	ChatGroupWithPreview,
	LeaveChatPayload,
	JoinChatPayload,
	ChatDirectPreviewDTO,
	Chat,
	ChatUpdateData,
	ChatUpdateDto,
} from "./chat.types";
import {
	SocketController,
	AuthenticatedSocket,
} from "../../../socket/socket.types";
import { InferType } from "yup";
import { chatUpdateSchema, getChatByUserIdsSchema } from "../chat.schema";

export type ChatRepositoryContract = {
	createChat: (data: ChatCreateData) => Promise<ChatCreated>;
	findPersonalChat: (
		currentUserId: number,
		targetUserId: number,
	) => Promise<ChatCreated | null>;
	getUsersByIds: (userIds: number[]) => Promise<ChatUserSearchResult[]>;
	getUserGroupChats: (
		userId: number,
		pagination: { skip: number; take: number },
	) => Promise<ChatGroupWithPreview[]>;
	searchGroups: (
		query: string,
		userId: number,
	) => Promise<ChatGroupWithPreview[]>;
	getUserDirectChats: (
		userId: number,
		pagination: { skip: number; take: number },
	) => Promise<ChatWithPreview[]>;
	getChatById: (chatId: number, userId: number) => Promise<ChatWithUsers>;
	getChatMedia: (chatId: number, userId: number) => Promise<ChatMedia[]>;
	deleteChat: (id: number) => Promise<ChatCreated>;
	updateChat: (
		chatId: number,
		data: ChatUpdateData,
		userId: number,
	) => Promise<ChatWithUsers>;
	getChatByUserIds: (userId: number, targetUserId: number) => Promise<Chat>;
};

export type ChatServiceContract = {
	createChat: (data: ChatCreateDto, userId: number) => Promise<ChatCreated>;
	getUserGroupChats: (
		userId: number,
		pagination: { skip: number; take: number },
	) => Promise<ChatGroupWithPreview[]>;
	searchGroups: (
		query: string,
		userId: number,
	) => Promise<ChatGroupWithPreview[]>;
	getUserDirectChats: (
		userId: number,
		pagination: { skip: number; take: number },
	) => Promise<ChatDirectPreviewDTO[]>;
	getChatById: (chatId: number, userId: number) => Promise<ChatWithUsers>;
	getChatMedia: (chatId: number, userId: number) => Promise<ChatMedia[]>;
	isChatParticipant: (chatId: number, userId: number) => Promise<boolean>;
	getChatByUserIds: (userId: number, targetUserId: number) => Promise<Chat>;
	updateChat: (
		chatId: number,
		data: ChatUpdateDto,
		userId: number,
	) => Promise<ChatWithUsers>;
};

export type ChatControllerContract = {
	createChat: (
		req: Request<
			object,
			ChatCreated,
			ChatCreateDto,
			object,
			AuthenticatedUser
		>,
		res: Response<ChatCreated, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	getUserGroupChats: (
		req: Request<
			object,
			ChatGroupWithPreview[],
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<
			ChatGroupWithPreview[],
			AuthenticatedUser & PaginationLocals
		>,
		next: NextFunction,
	) => Promise<void>;
	getUserDirectChats: (
		req: Request<
			object,
			ChatDirectPreviewDTO[],
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<
			ChatDirectPreviewDTO[],
			AuthenticatedUser & PaginationLocals
		>,
		next: NextFunction,
	) => Promise<void>;
	getChatById: (
		req: Request<
			{ chatId: string },
			ChatWithUsers,
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<ChatWithUsers, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	getChatMedia: (
		req: Request<
			{ chatId: string },
			ChatMedia[],
			object,
			object,
			AuthenticatedUser
		>,
		res: Response<ChatMedia[], AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	searchGroups: (
		req: Request<
			object,
			ChatGroupWithPreview[],
			object,
			{ query?: string },
			AuthenticatedUser
		>,
		res: Response<
			ChatGroupWithPreview[],
			AuthenticatedUser & PaginationLocals
		>,
		next: NextFunction,
	) => Promise<void>;
	getChatByUserIds: (
		req: Request<
			object,
			Chat,
			InferType<typeof getChatByUserIdsSchema>,
			object,
			AuthenticatedUser
		>,
		res: Response<Chat, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
	updateChat: (
		req: Request<
			{ chatId: string },
			ChatWithUsers,
			InferType<typeof chatUpdateSchema>,
			object,
			AuthenticatedUser
		>,
		res: Response<ChatWithUsers, AuthenticatedUser>,
		next: NextFunction,
	) => Promise<void>;
};

export type JoinChatCallback = (
	response: { status: "ok" } | { status: "error"; message?: string },
) => void;
//
export interface ChatClientEventsContract {
	joinChat: (data: JoinChatPayload, ack?: JoinChatCallback) => void;
	leaveChat: (data: LeaveChatPayload) => void;
}

export interface ChatServerEventsContract {}
export interface ChatSocketControllerContract extends SocketController {
	joinChat: (
		socket: AuthenticatedSocket,
		data: JoinChatPayload,
		ack?: JoinChatCallback,
	) => void;
	leaveChat: (socket: AuthenticatedSocket, data: LeaveChatPayload) => void;
}
