import { useChatContext } from "@modules/chat";
import { ClientSocket } from "@shared/api";
import { COLORS } from "@shared/constants/colors";
import { Icons } from "@shared/ui/icons";
import { Link } from "@shared/ui/link";
import { Stack, usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

export default function ChatLayout() {
	const pathname = usePathname();
	const router = useRouter();
	const [directUnreadCount, setDirectUnreadCount] = useState(0);
	const [groupUnreadCount, setGroupUnreadCount] = useState(0);
	const { type } = useChatContext();

	useEffect(() => {
		function requestUnreadCounts() {
			ClientSocket.emit("getCountUnreadMessagesForDirects");
			ClientSocket.emit("getCountUnreadMessagesForGroups");
		}

		function handleDirectUnreadCount(data: { unreadCount: number }) {
			setDirectUnreadCount(data.unreadCount);
		}

		function handleGroupUnreadCount(data: { unreadCount: number }) {
			setGroupUnreadCount(data.unreadCount);
		}

		requestUnreadCounts();
		ClientSocket.on("connect", requestUnreadCounts);
		ClientSocket.on(
			"updateCountUnreadMessagesForDirects",
			handleDirectUnreadCount,
		);
		ClientSocket.on(
			"updateCountUnreadMessagesForGroups",
			handleGroupUnreadCount,
		);

		return () => {
			ClientSocket.off("connect", requestUnreadCounts);
			ClientSocket.off(
				"updateCountUnreadMessagesForDirects",
				handleDirectUnreadCount,
			);
			ClientSocket.off(
				"updateCountUnreadMessagesForGroups",
				handleGroupUnreadCount,
			);
		};
	}, []);

	return (
		<View style={{ flex: 1, backgroundColor: COLORS.plum50 }}>
			<View style={styles.header}>
				<Link
					text="Контакти"
					selected={pathname === "/chats"}
					icon={<Icons.FriendsIcon />}
					onPress={() => {
						pathname !== "/chats" && router.push("/chats");
					}}
				/>
				<Link
					text="Повідомлення"
					selected={
						pathname.includes("/messages") || type === "direct"
					}
					icon={<Icons.ChatsIcon />}
					badgeCount={directUnreadCount}
					onPress={() => {
						!pathname.includes("/messages") &&
							router.push("/chats/messages");
					}}
				/>
				<Link
					text="Групові чати"
					selected={pathname.includes("/groups") || type === "group"}
					icon={<Icons.ChatsIcon />}
					badgeCount={groupUnreadCount}
					onPress={() => {
						!pathname.includes("/groups") &&
							router.push("/chats/groups");
					}}
				/>
			</View>
			<Stack
				screenOptions={{
					headerShown: false,
					contentStyle: { backgroundColor: COLORS.fog },
				}}
			>
				<Stack.Screen name="index" />
				<Stack.Screen name="messages" />
				<Stack.Screen name="groups" />
			</Stack>
		</View>
	);
}
export const styles = StyleSheet.create({
	header: {
		flexDirection: "row",
		backgroundColor: COLORS.white,
		paddingHorizontal: 16,
		paddingVertical: 8,
		justifyContent: "space-between",
		alignItems: "center",
	},
});
