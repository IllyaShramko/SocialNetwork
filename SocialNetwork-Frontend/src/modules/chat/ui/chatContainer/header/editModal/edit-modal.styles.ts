import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	overlay: {
		flex: 1,
		backgroundColor: "rgba(0, 0, 0, 0.5)",
		justifyContent: "center",
		alignItems: "center",
		paddingHorizontal: 12,
	},
	modal: {
		width: "100%",
		maxWidth: 360,
		maxHeight: "92%",
		backgroundColor: COLORS.white,
		borderRadius: 18,
		paddingHorizontal: 28,
		paddingTop: 18,
		paddingBottom: 24,
		gap: 16,
	},
	closeButton: {
		alignSelf: "flex-end",
		width: 28,
		height: 28,
		alignItems: "center",
		justifyContent: "center",
	},
	title: {
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 24,
		textAlign: "center",
	},
	body: {
		gap: 12,
	},
	field: {
		gap: 6,
	},
	labelRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: 12,
	},
	label: {
		color: COLORS.blue,
		fontFamily: typography.regular.fontFamily,
		fontSize: 13,
	},
	nameInput: {
		height: 40,
		borderWidth: 1,
		borderColor: COLORS.blue20,
		borderRadius: 8,
		paddingHorizontal: 12,
		color: COLORS.blue,
		fontFamily: typography.regular.fontFamily,
		fontSize: 14,
	},
	avatarArea: {
		alignItems: "center",
		gap: 12,
		paddingVertical: 4,
	},
	groupAvatar: {
		width: 44,
		height: 44,
		borderRadius: 22,
		overflow: "hidden",
		backgroundColor: COLORS.plum,
		alignItems: "center",
		justifyContent: "center",
	},
	groupAvatarImage: {
		width: 44,
		height: 44,
	},
	groupAvatarText: {
		color: COLORS.white,
		fontFamily: typography.medium.fontFamily,
		fontSize: 14,
		textTransform: "uppercase",
	},
	photoActions: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 20,
	},
	photoAction: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		minHeight: 28,
	},
	photoActionText: {
		color: COLORS.plum,
		fontFamily: typography.medium.fontFamily,
		fontSize: 13,
	},
	participants: {
		gap: 8,
	},
	participantsList: {
		maxHeight: 150,
		borderWidth: 1,
		borderColor: COLORS.blue10,
		borderRadius: 8,
		paddingHorizontal: 8,
	},
	participantRow: {
		minHeight: 40,
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
	},
	participantAvatar: {
		width: 34,
		height: 34,
		borderRadius: 17,
		overflow: "hidden",
		backgroundColor: COLORS.plum,
		alignItems: "center",
		justifyContent: "center",
	},
	participantAvatarImage: {
		width: 34,
		height: 34,
	},
	participantInitials: {
		color: COLORS.white,
		fontFamily: typography.medium.fontFamily,
		fontSize: 12,
		textTransform: "uppercase",
	},
	participantName: {
		flex: 1,
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 14,
	},
	deleteButton: {
		width: 32,
		height: 32,
		alignItems: "center",
		justifyContent: "center",
	},
	addButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		minHeight: 28,
	},
	addButtonText: {
		color: COLORS.plum,
		fontFamily: typography.medium.fontFamily,
		fontSize: 13,
	},
	searchInput: {
		height: 38,
	},
	selectedCount: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 12,
	},
	selectList: {
		height: 280,
	},
	emptyText: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 13,
		textAlign: "center",
		paddingVertical: 12,
	},
	footer: {
		flexDirection: "row",
		justifyContent: "flex-end",
		alignItems: "center",
		gap: 10,
		paddingTop: 2,
	},
});
