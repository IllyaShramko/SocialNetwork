import { useUserContext } from "@modules/auth/context/user.context";
import type { Message as ChatMessage } from "@modules/chat/api";
import {
	useGetChatByIdQuery,
	useGetMessagesByChatIdQuery,
	usePostMessageImagesMutation,
	usePostReadChatMessagesMutation,
} from "@modules/chat/api";
import { useChatContext } from "@modules/chat/context/chat.context";
import { ClientSocket, UserStatus } from "@shared/api";
import { pickImage } from "@shared/tools/pick-image";
import { Icons } from "@shared/ui/icons";
import { useIsFocused, useLocalSearchParams, useRouter } from "expo-router";
import type { ImagePickerAsset } from "expo-image-picker";
import { useEffect, useMemo, useRef, useState } from "react";
import {
	ActivityIndicator,
	Image,
	Platform,
	ScrollView,
	SectionList,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
	dateFormatter,
	MessageSection,
	timeFormatter,
} from "./chat-container.types";
import { styles } from "./chat-container.styles";
import { Header } from "./header";
import { Message as MessageItem } from "./message";

function formatMessageDate(createdAt: string) {
	return dateFormatter.format(new Date(createdAt));
}

function formatMessageTime(createdAt: string) {
	return timeFormatter.format(new Date(createdAt));
}

function groupMessagesByDate(messages: ChatMessage[] = []): MessageSection[] {
	if (!Array.isArray(messages)) return [];

	const sortedMessages = [...messages].sort(
		(first, second) =>
			new Date(first.createdAt).getTime() -
			new Date(second.createdAt).getTime(),
	);

	return sortedMessages.reduce<MessageSection[]>((sections, message) => {
		if (!message?.createdAt) return sections;

		const key = new Date(message.createdAt).toDateString();
		const lastSection = sections[sections.length - 1];

		if (lastSection?.key === key) {
			lastSection.data.push(message);
			return sections;
		}

		sections.push({
			key,
			title: formatMessageDate(message.createdAt),
			data: [message],
		});

		return sections;
	}, []);
}

export function ChatContainer() {
	const { chatId } = useLocalSearchParams<{ chatId: string }>();
	const router = useRouter();
	const { user } = useUserContext();
	const insets = useSafeAreaInsets();
	const [messageText, setMessageText] = useState("");
	const [pendingImages, setPendingImages] = useState<ImagePickerAsset[]>([]);
	const {
		data: chat,
		isLoading: isLoadingChat,
		refetch: refetchChat,
	} = useGetChatByIdQuery(
		{
			id: +chatId,
		},
		{
			// pollingInterval: 8000,
		},
	);
	const [allMessages, setAllMessages] = useState<ChatMessage[]>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [sendMessageImages, { isLoading: isSendingImages }] =
		usePostMessageImagesMutation();
	const [readChatMessages] = usePostReadChatMessagesMutation();
	const { setType } = useChatContext();
	const isLoadingMore = useRef(false);

	const {
		data: messagesData,
		isLoading: isLoadingMessages,
		isFetching: isFetchingMessages,
	} = useGetMessagesByChatIdQuery({
		id: +chatId,
		page,
		limit: 20,
	});

	useEffect(() => {
		if (!messagesData?.data) return;

		setAllMessages((prev) => {
			const existingIds = new Set(prev.map((m) => m.id));
			const newMessages = messagesData.data.filter(
				(m) => !existingIds.has(m.id),
			);
			return [...prev, ...newMessages];
		});

		if (messagesData.data.length < 20) {
			setHasMore(false);
		}

		isLoadingMore.current = false;
	}, [messagesData]);

	const sections = useMemo(
		() => groupMessagesByDate(allMessages),
		[allMessages],
	);
	const invertedSections = useMemo(
		() =>
			[...sections].reverse().map((section) => ({
				...section,
				data: [...section.data].reverse(),
			})),
		[sections],
	);

	function handleLoadMore() {
		if (!hasMore || isFetchingMessages || isLoadingMore.current) return;
		isLoadingMore.current = true;
		setPage((prev) => prev + 1);
	}

	async function handleSendMessage() {
		const hasText = messageText.trim().length > 0;
		const hasImages = pendingImages.length > 0;

		if ((!hasText && !hasImages) || Number.isNaN(+chatId)) return;

		if (hasImages) {
			try {
				const newMessage = await sendMessageImages({
					chatId: +chatId,
					images: pendingImages.slice(0, 7),
					text: hasText ? messageText.trim() : undefined,
				}).unwrap();
				setAllMessages((prev) => {
					if (prev.some((message) => message.id === newMessage.id)) {
						return prev;
					}
					return [...prev, newMessage];
				});
			} catch (error) {
				console.log("send message images error:", error);
			}
			setPendingImages([]);
			setMessageText("");
		} else {
			ClientSocket.emit("sendMessage", {
				text: messageText,
				chatId: +chatId,
				commit: true,
			});
			setMessageText("");
		}
	}

	async function handlePickImages() {
		if (isSendingImages || Number.isNaN(+chatId)) return;

		const maxToAdd = 7 - pendingImages.length;
		if (maxToAdd <= 0) return;

		const result = await pickImage(false, {
			selectionLimit: maxToAdd,
			allowsMultipleSelection: true,
			mediaTypes: ["images"],
		});

		if (result.status !== "ok" || result.assets.length === 0) return;

		setPendingImages((prev) => [...prev, ...result.assets].slice(0, 7));
	}

	function handleRemovePendingImage(index: number) {
		setPendingImages((prev) => prev.filter((_, i) => i !== index));
	}

	const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(
		new Set<number>(),
	);

	const isFocused = useIsFocused();

	useEffect(() => {
		const parsedChatId = +chatId;

		if (!isFocused || Number.isNaN(parsedChatId)) return;

		readChatMessages({ id: parsedChatId })
			.unwrap()
			.catch((error) => {
				console.log("read chat messages error:", error);
			});
	}, [chatId, isFocused, readChatMessages]);

	useEffect(() => {
		if (!chat) return;
		const userIds = chat.users.map((user) => user.userId);

		ClientSocket.emit(
			"subscribeAndGetInitialStatuses",
			userIds,
			(response) => {
				setOnlineUserIds((prev) => {
					const newState = new Set(prev);
					for (const status of response.statuses) {
						if (status.status === "online") {
							newState.add(status.userId);
						}
					}
					return newState;
				});
			},
		);
	}, [chat]);

	useEffect(() => {
		function handleUserStatusUpdated(status: UserStatus) {
			setOnlineUserIds((prev) => {
				const newState = new Set(prev);
				if (status.status === "online") {
					newState.add(status.userId);
				} else {
					newState.delete(status.userId);
				}
				return newState;
			});
		}
		ClientSocket.on("userStatusUpdated", handleUserStatusUpdated);
		return () => {
			ClientSocket.off("userStatusUpdated", handleUserStatusUpdated);
		};
	}, []);

	useEffect(() => {
		setAllMessages([]);
		setPage(1);
		setHasMore(true);
		setType(chat?.isGroup ? "group" : "direct");
	}, [chatId, chat?.isGroup, setType]);

	useEffect(() => {
		const parsedChatId = +chatId;

		if (!isFocused || Number.isNaN(parsedChatId)) return;

		function handleNewChatMessage(newMessage: ChatMessage) {
			console.log("NEW MESSAGE: ", newMessage.id);
			setAllMessages((prev) => {
				if (prev.some((m) => m.id === newMessage.id)) return prev;
				return [...prev, newMessage];
			});

			if (isFocused && newMessage.senderId !== user?.id) {
				readChatMessages({ id: parsedChatId })
					.unwrap()
					.catch((error) => {
						console.log("read new chat message error:", error);
					});
			}
		}

		ClientSocket.on("newChatMessage", handleNewChatMessage);
		ClientSocket.emit("joinChat", { chatId: parsedChatId });

		return () => {
			ClientSocket.off("newChatMessage", handleNewChatMessage);
			ClientSocket.emit("leaveChat", { chatId: parsedChatId });
			setType(null);
		};
	}, [chatId, isFocused, readChatMessages, setType, user?.id]);

	if (isLoadingChat || !chat) {
		return (
			<View style={styles.container}>
				<ActivityIndicator />
			</View>
		);
	}

	const hasPendingImages = pendingImages.length > 0;

	return (
		<View style={styles.container}>
			<Header
				chat={chat}
				currentUserId={user?.id}
				onlineUserIds={onlineUserIds}
				onBack={() => {
					if (router.canGoBack()) router.back();
				}}
				onRefetchChat={refetchChat}
			/>

			<KeyboardAvoidingView
				behavior="padding"
				keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 165}
				style={styles.body}
			>
				{isLoadingMessages ? (
					<View style={styles.loadingContainer}>
						<ActivityIndicator />
					</View>
				) : (
					<SectionList
						inverted
						style={styles.messagesList}
						contentContainerStyle={styles.messagesContent}
						sections={invertedSections}
						maxToRenderPerBatch={10}
						maintainVisibleContentPosition={{
							minIndexForVisible: 0,
							autoscrollToTopThreshold: 10,
						}}
						keyExtractor={(item) => `${item.id}`}
						onEndReached={handleLoadMore}
						onEndReachedThreshold={0.3}
						ListFooterComponent={
							isFetchingMessages && page > 1 ? (
								<ActivityIndicator style={{ padding: 12 }} />
							) : null
						}
						renderSectionFooter={({ section }) => (
							<View style={styles.datePillContainer}>
								<Text style={styles.datePillText}>
									{section.title}
								</Text>
							</View>
						)}
						renderSectionHeader={() => null}
						renderItem={({ item }) => {
							const isMine = item.senderId === user?.id;

							return (
								<MessageItem
									message={item}
									isMine={isMine}
									time={formatMessageTime(item.createdAt)}
								/>
							);
						}}
						ListEmptyComponent={
							isLoadingMessages ? null : (
								<Text style={styles.emptyText}>
									Повідомлень ще немає
								</Text>
							)
						}
					/>
				)}

				{hasPendingImages && (
					<View style={styles.previewContainer}>
						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							contentContainerStyle={styles.previewScroll}
						>
							{pendingImages.map((image, index) => (
								<View
									key={`${image.uri}-${index}`}
									style={styles.previewItem}
								>
									<Image
										source={{ uri: image.uri }}
										style={styles.previewImage}
									/>
									<TouchableOpacity
										style={styles.previewRemoveButton}
										onPress={() =>
											handleRemovePendingImage(index)
										}
										hitSlop={{
											top: 6,
											bottom: 6,
											left: 6,
											right: 6,
										}}
									>
										<Text style={styles.previewRemoveText}>
											✕
										</Text>
									</TouchableOpacity>
								</View>
							))}
						</ScrollView>
					</View>
				)}

				<View
					style={[
						styles.composer,
						{ paddingBottom: Math.max(insets.bottom, 12) },
					]}
				>
					<TextInput
						style={styles.input}
						value={messageText}
						onChangeText={setMessageText}
						placeholder="Повідомлення"
						placeholderTextColor="#81818D"
						multiline
					/>
					<TouchableOpacity
						style={[
							styles.outlineButton,
							pendingImages.length >= 7 &&
								styles.outlineButtonDisabled,
						]}
						onPress={handlePickImages}
						disabled={isSendingImages || pendingImages.length >= 7}
					>
						{isSendingImages ? (
							<ActivityIndicator size="small" />
						) : (
							<Icons.GalaryIcon />
						)}
					</TouchableOpacity>
					<TouchableOpacity
						style={styles.sendButton}
						onPress={handleSendMessage}
						disabled={isSendingImages}
					>
						{isSendingImages ? (
							<ActivityIndicator size="small" color="#FFFFFF" />
						) : (
							<Icons.SendIcon />
						)}
					</TouchableOpacity>
				</View>
			</KeyboardAvoidingView>
		</View>
	);
}
