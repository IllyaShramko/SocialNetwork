import { Text, TouchableOpacity, View } from "react-native";
import { GroupItemProps } from "./group-item.types";
import { Icons } from "@shared/ui/icons";
import { Image } from "expo-image";
import { styles } from "./group-item.styles";
import { useRouter } from "expo-router";
import { defaultAvatarUrl, getAvatarUrl, getMediaUrl } from "@shared/constants";
import { useUserContext } from "@modules/auth/context/user.context";

const timeFormatter = new Intl.DateTimeFormat("uk-UA", {
	hour: "2-digit",
	minute: "2-digit",
});

const dateFormatter = new Intl.DateTimeFormat("uk-UA", {
	day: "2-digit",
	month: "2-digit",
	year: "numeric",
});

function formatMessageTime(createdAt: string) {
	const messageDate = new Date(createdAt);

	if (Number.isNaN(messageDate.getTime())) {
		return "";
	}

	const today = new Date();
	const todayStart = new Date(
		today.getFullYear(),
		today.getMonth(),
		today.getDate(),
	);
	const messageDayStart = new Date(
		messageDate.getFullYear(),
		messageDate.getMonth(),
		messageDate.getDate(),
	);
	const daysDiff = Math.floor(
		(todayStart.getTime() - messageDayStart.getTime()) /
			(1000 * 60 * 60 * 24),
	);
	const time = timeFormatter.format(messageDate);

	if (daysDiff === 0) {
		return time;
	}

	if (daysDiff === 1) {
		return `Вчера ${time}`;
	}

	return dateFormatter.format(messageDate);
}

function getInitialsFromText(value: string) {
	const parts = value.trim().split(/\s+/).filter(Boolean);

	if (parts.length >= 2) {
		return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
	}

	return (value.trim()[0] || "?").toUpperCase();
}

export function GroupItem(props: GroupItemProps) {
	const { chat, isActive: isUserOnline } = props;
	const { user } = useUserContext();
	const router = useRouter();
	const lastMessage = chat.messages[0];
	const isOnline = isUserOnline
		? isUserOnline(chat.isGroup ? -chat.id : chat.participant.userId)
		: false;
	return (
		<TouchableOpacity
			style={[
				styles.container,
				chat.unreadCount > 0 && styles.unreadedContainer,
			]}
			onPress={() => {
				router.push({
					pathname: "/(main)/chats/chat/[chatId]",
					params: { chatId: chat.id },
				});
			}}
		>
			<View style={styles.avatarContainer}>
				{!chat.isGroup && "participant" in chat ? (
					<View style={styles.avatarWrapper}>
						<Image
							style={styles.avatar}
							source={getAvatarUrl(
								chat.participant.user.profile.avatar,
							)}
							placeholder={defaultAvatarUrl}
						/>
					</View>
				) : chat.avatar === "default-avatar.jpg" ? (
					<Icons.DefaultGroupIcon />
				) : (
					<View style={styles.avatarWrapper}>
						<Image
							style={styles.avatar}
							source={getMediaUrl(chat.avatar)}
						/>
					</View>
				)}
				{!chat.isGroup && (
					<View
						style={[
							styles.onlineIndicator,
							isOnline ? styles.online : styles.offline,
							chat.unreadCount > 0 &&
								styles.unreadedOnlineIndicator,
						]}
					/>
				)}
			</View>
			<View style={styles.info}>
				<View style={styles.head}>
					<Text style={styles.nameChat}>
						{chat.isGroup
							? chat.name
							: "participant" in chat
								? chat.participant.user.profile.pseudonym
								: null}
					</Text>
					<View style={styles.timeAndUnreadedCount}>
						{lastMessage?.createdAt && (
							<Text style={styles.lastMessageTime}>
								{formatMessageTime(lastMessage.createdAt)}
							</Text>
						)}
						{chat.unreadCount > 0 && (
							<View style={styles.unreadedCountContainer}>
								<Text style={styles.unreadedCount}>
									{chat.unreadCount < 100
										? chat.unreadCount
										: "99+"}
								</Text>
							</View>
						)}
					</View>
				</View>

				{chat.messages.length !== 0 ? (
					chat.messages[0].text ? (
						<Text style={styles.lastMessageText}>
							{chat.messages[0].senderId !== user?.id
								? `${chat.messages[0].sender.profile.pseudonym?.slice(0, 20)}: ${chat.messages[0].text.slice(0, 20)}`
								: "Ви: " + chat.messages[0].text.slice(0, 30)}
						</Text>
					) : (
						<View
							style={{
								alignItems: "center",
								flexDirection: "row",
								gap: 4,
							}}
						>
							<Text style={styles.lastMessageText}>
								{chat.messages[0].senderId !== user?.id
									? `${chat.messages[0].sender.profile.pseudonym?.slice(0, 20)}:`
									: "Ви:"}
							</Text>
							<Icons.GalaryIcon />
							<Text style={styles.lastMessageText}>
								{chat.messages[0].messageImages.length} Фото
							</Text>
						</View>
					)
				) : null}
			</View>
		</TouchableOpacity>
	);
}
