import { useMemo, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { getAvatarUrl } from "@shared/constants";
import { COLORS } from "@shared/constants/colors";
import { Icons } from "@shared/ui/icons";
import { HeaderProps } from "./header.types";
import { styles } from "./header.styles";
import { EditModal } from "./editModal";

function getAvatarUri(avatar?: string | null) {
	if (!avatar || avatar === "default-avatar.jpg") {
		return getAvatarUrl();
	}

	return getAvatarUrl(avatar);
}

function getInitials(name?: string | null) {
	if (!name) return "CH";

	return name
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((part) => part[0])
		.join("")
		.toUpperCase();
}

export function Header(props: HeaderProps) {
	const { chat, currentUserId, onlineUserIds, onBack, onRefetchChat } = props;
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isEditOpen, setIsEditOpen] = useState(false);
	const isGroup = chat.isGroup;
	const isAdmin = isGroup && chat.adminId === currentUserId;
	const otherUser = useMemo(
		() =>
			chat.users.find((chatUser) => chatUser.userId !== currentUserId)
				?.user,
		[chat.users, currentUserId],
	);
	const chatName = isGroup
		? chat.name
		: otherUser?.profile.pseudonym || otherUser?.email;
	const onlineCount = chat.users.length;

	function handlePlaceholderAction() {
		setIsMenuOpen(false);
	}

	function handleEditPress() {
		setIsMenuOpen(false);
		setIsEditOpen(true);
	}

	return (
		<View style={styles.header}>
			<TouchableOpacity
				style={styles.headerIconButton}
				onPress={onBack}
				activeOpacity={0.75}
			>
				<Icons.ArrowIcon />
			</TouchableOpacity>

			<View style={styles.headerAvatarContainer}>
				{isGroup ? (
					chat.avatar && chat.avatar !== "default-avatar.jpg" ? (
						<View style={styles.avatarContainer}>
							<Image
								style={styles.headerAvatar}
								source={getAvatarUri(chat.avatar)}
							/>
						</View>
					) : (
						<Text style={styles.headerAvatarText}>
							{getInitials(chatName)}
						</Text>
					)
				) : (
					<View style={styles.avatarContainer}>
						<Image
							style={styles.headerAvatar}
							source={getAvatarUri(otherUser?.profile.avatar)}
						/>
					</View>
				)}
				{!isGroup && (
					<View
						style={[
							styles.onlineIndicator,
							onlineUserIds.has(otherUser?.id ?? -1)
								? styles.online
								: styles.offline,
						]}
					/>
				)}
			</View>

			<View style={styles.headerInfo}>
				<Text style={styles.headerTitle} numberOfLines={1}>
					{chatName || "Chat"}
				</Text>
				{isGroup && (
					<Text style={styles.headerSubtitle} numberOfLines={1}>
						{onlineCount} учасники
						{onlineCount > 0
							? `, ${onlineUserIds.size} онлайн`
							: ""}
					</Text>
				)}
			</View>

			<TouchableOpacity
				style={styles.headerIconButton}
				onPress={() => setIsMenuOpen((value) => !value)}
				activeOpacity={0.75}
			>
				<Icons.threePointsIcon />
			</TouchableOpacity>

			{isMenuOpen && (
				<View style={styles.menu}>
					<TouchableOpacity
						style={styles.menuItem}
						onPress={handlePlaceholderAction}
						activeOpacity={0.75}
					>
						<Icons.GalaryIcon
							width={16}
							height={16}
							color={COLORS.blue}
						/>
						<Text style={styles.menuItemText}>Медіа</Text>
					</TouchableOpacity>

					{isAdmin && (
						<TouchableOpacity
							style={[styles.menuItem]}
							onPress={handleEditPress}
							activeOpacity={0.75}
						>
							<Icons.EditIcon
								width={16}
								height={16}
								color={COLORS.blue}
							/>
							<Text style={styles.menuItemText}>
								Редагувати групу
							</Text>
						</TouchableOpacity>
					)}

					{isGroup && (
						<TouchableOpacity
							style={[styles.menuItem, styles.menuItemLast]}
							onPress={handlePlaceholderAction}
							activeOpacity={0.75}
						>
							<Icons.DeleteIcon
								width={16}
								height={16}
								color={COLORS.blue}
							/>
							<Text
								style={[styles.menuItemText, styles.dangerText]}
							>
								{isAdmin ? "Видалити чат" : "Покинути групу"}
							</Text>
						</TouchableOpacity>
					)}
				</View>
			)}

			{isGroup && (
				<EditModal
					visible={isEditOpen}
					chat={chat}
					onClose={() => setIsEditOpen(false)}
					onSaved={onRefetchChat}
				/>
			)}
		</View>
	);
}
