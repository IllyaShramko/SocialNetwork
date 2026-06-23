import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	container: {
		paddingHorizontal: 16,
		paddingVertical: 8,
		backgroundColor: COLORS.white,
		flexDirection: "row",
		gap: 12,
	},
	unreadedContainer: {
		backgroundColor: COLORS.plum50,
	},
	avatarContainer: {
		width: 46,
		height: 46,
	},
	avatarWrapper: {
		width: 46,
		height: 46,
		borderRadius: "50%",
		overflow: "hidden",
		backgroundColor: COLORS.plum
	},
	onlineIndicator: {
		position: "absolute",
		bottom: 0,
		right: 0,
		width: 12,
		height: 12,
		borderRadius: "50%",
		borderWidth: 2.25,
		borderColor: COLORS.white,
	},
	online: {
		backgroundColor: COLORS.green,
	},
	offline: {
		backgroundColor: COLORS.blue50,
	},
	unreadedOnlineIndicator: {
		borderColor: COLORS.plum50,
	},
	avatar: {
		width: 46,
		height: 46,
	},
	info: {
		gap: 4,
		flex: 1,
	},
	head: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	nameChat: {
		fontFamily: typography.medium.fontFamily,
		color: COLORS.blue,
		fontSize: 16,
	},
	lastMessageTime: {
		fontFamily: typography.medium.fontFamily,
		color: COLORS.blue50,
		fontSize: 14,
	},
	lastMessageText: {
		fontFamily: typography.regular.fontFamily,
		color: COLORS.blue,
		fontSize: 14,
	},
	timeAndUnreadedCount: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	unreadedCountContainer: {
		backgroundColor: COLORS.plum,
		borderRadius: 45,
		minWidth: 20,
		paddingHorizontal: 6,
		height: 18,
		justifyContent: "center",
		alignItems: "center",
	},
	unreadedCount: {
		fontFamily: typography.medium.fontFamily,
		color: COLORS.white,
		fontSize: 12,
		lineHeight: 14,
		textAlign: "center",
	},
});
