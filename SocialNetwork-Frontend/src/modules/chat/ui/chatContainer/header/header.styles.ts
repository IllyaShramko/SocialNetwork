import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	header: {
		backgroundColor: COLORS.white,
		borderBottomColor: COLORS.blue10,
		borderBottomWidth: 1,
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		paddingHorizontal: 12,
		paddingTop: 12,
		paddingBottom: 10,
		zIndex: 20,
	},
	headerIconButton: {
		width: 32,
		height: 32,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 2,
	},
	headerAvatarContainer: {
		width: 44,
		height: 44,
		borderRadius: 22,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: COLORS.plum,
	},
	avatarContainer: {
		width: 44,
		height: 44,
		borderRadius: 22,
		overflow: "hidden",
		alignItems: "center",
		justifyContent: "center",
	},
	onlineIndicator: {
		position: "absolute",
		bottom: 0,
		right: 0,
		width: 12,
		height: 12,
		borderRadius: 6,
		borderWidth: 2.25,
		borderColor: COLORS.white,
	},
	online: {
		backgroundColor: COLORS.green,
	},
	offline: {
		backgroundColor: COLORS.blue20,
	},
	headerAvatar: {
		width: 44,
		height: 44,
		borderRadius: 22,
	},
	headerAvatarText: {
		color: COLORS.white,
		fontFamily: typography.medium.fontFamily,
		fontSize: 16,
	},
	headerInfo: {
		flex: 1,
		gap: 2,
	},
	headerTitle: {
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 20,
	},
	headerSubtitle: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 13,
	},
	menu: {
		position: "absolute",
		top: 15,
		right: 12,
		width: 168,
		backgroundColor: "#F1EEF8",
		borderRadius: 8,
		overflow: "hidden",
		zIndex: 1,
		gap: 8,
		padding: 10,
	},
	menuItem: {
		minHeight: 24,
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	menuItemLast: {
		paddingTop: 8,
		borderTopWidth: 1,
		borderTopColor: COLORS.blue10,
	},
	menuItemText: {
		flex: 1,
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 12,
	},
	dangerText: {
		color: COLORS.blue,
	},
});
