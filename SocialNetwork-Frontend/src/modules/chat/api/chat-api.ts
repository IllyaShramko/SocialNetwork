import { baseApi } from "@shared/api/base-api";
import {
	ChatWithUsers,
	CreateGroupPayload,
	DirectPreviewChat,
	GroupPreviewChat,
	Message,
	ReadMessagesResult,
	SendMessageImagesPayload,
	UpdateGroupPayload,
} from "./api.types";
import {
	Friend,
	PaginatedResponse,
	PaginationWithIdParams,
	SmthWithIdInPath,
} from "@shared/api/types";
import { ClientSocket } from "@shared/api";

const chatApi = baseApi.injectEndpoints({
	endpoints(builder) {
		return {
			getGroups: builder.query<GroupPreviewChat[], void>({
				query() {
					return {
						url: "/chats/groups",
					};
				},
			}),
			getDirects: builder.query<DirectPreviewChat[], void>({
				query() {
					return {
						url: "/chats/direct",
					};
				},
			}),
			getContacts: builder.query<Friend[], void>({
				query() {
					return {
						url: "/friends/my",
					};
				},
			}),
			getChatById: builder.query<ChatWithUsers, SmthWithIdInPath>({
				query({ id }) {
					return {
						url: `/chats/${id}`,
					};
				},
			}),
			getMessagesByChatId: builder.query<
				PaginatedResponse<Message[]>,
				PaginationWithIdParams
			>({
				query({ id, page, limit }) {
					return {
						url: `/messages/${id}?pageNumber=${page}&take=${limit}`,
					};
				},
				serializeQueryArgs: ({ queryArgs }) => queryArgs.id,
				merge(currentCache, responseData, { arg }) {
					if (!arg.page || arg.page === 1) {
						currentCache.data = responseData.data;
						return;
					}
					const existingIds = new Set(
						currentCache.data.map((m) => m.id),
					);
					responseData.data.forEach((message) => {
						if (!existingIds.has(message.id)) {
							currentCache.data.push(message);
						}
					});
				},
				forceRefetch({ currentArg, previousArg }) {
					return (
						currentArg?.page !== previousArg?.page ||
						currentArg?.id !== previousArg?.id
					);
				},
				async onCacheEntryAdded(arg, api) {
					await api.cacheDataLoaded;

					function onNewMessage(newMessage: Message) {
						if (arg.id === newMessage.chatId) {
							api.updateCachedData((draft) => {
								const exists = draft.data.some(
									(m) => m.id === newMessage.id,
								);
								if (!exists) {
									draft.data.push(newMessage);
								}
							});
						}
					}

					ClientSocket.on("newChatMessage", onNewMessage);
					await api.cacheEntryRemoved;
					ClientSocket.off("newChatMessage", onNewMessage);
				},
				keepUnusedDataFor: 0,
			}),
			postCreateChat: builder.mutation<ChatWithUsers, CreateGroupPayload>(
				{
					query(body) {
						const form = new FormData();

						form.append("name", body.name);
						body.userIds.forEach((id) => {
							form.append("userIds", `${id}`);
						});
						if (body.avatar) {
							form.append("avatar", {
								uri: body.avatar,
								name: `${Date.now()}.jpeg`,
								type: "image/jpeg",
							} as any);
						}
						return {
							url: "/chats",
							body: form,
							method: "POST",
						};
					},
				},
			),
			postMessageImages: builder.mutation<
				Message,
				SendMessageImagesPayload
			>({
				query({ chatId, images, text }) {
					const form = new FormData();

					images.slice(0, 7).forEach((image, index) => {
						form.append("images", {
							uri: image.uri,
							name:
								image.fileName || `${Date.now()}-${index}.jpeg`,
							type: image.mimeType || "image/jpeg",
						} as any);
					});

					if (text && text.trim().length > 0) {
						form.append("text", text.trim());
					}

					return {
						url: `/messages/${chatId}/images`,
						body: form,
						method: "POST",
					};
				},
			}),
			postReadChatMessages: builder.mutation<
				ReadMessagesResult,
				SmthWithIdInPath
			>({
				query({ id }) {
					return {
						url: `/messages/${id}/read`,
						method: "POST",
					};
				},
			}),
			editGroup: builder.mutation<GroupPreviewChat, UpdateGroupPayload>({
				query({ id, ...body }) {
					const form = new FormData();

					if (body.name) form.append("name", body.name);

					if (body.avatar) {
						form.append("avatar", {
							uri: body.avatar,
							name: `${Date.now()}.jpeg`,
							type: "image/jpeg",
						} as any);
					}

					body.userIds.forEach((id) => {
						form.append("userIds", `${id}`);
					});

					return {
						url: `/chats/${id}`,
						body: form,
						method: "PATCH",
					};
				},
			}),
		};
	},
});

export const {
	useGetDirectsQuery,
	useGetContactsQuery,
	useGetGroupsQuery,
	usePostCreateChatMutation,
	usePostMessageImagesMutation,
	usePostReadChatMessagesMutation,
	useGetChatByIdQuery,
	useGetMessagesByChatIdQuery,
	useEditGroupMutation,
} = chatApi;
