import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: COLORS.white,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: COLORS.blue20,
		overflow: "hidden",
	},
	body: {
		flex: 1,
		backgroundColor: COLORS.white,
	},
	messagesList: {
		flexGrow: 1,
	},
	messagesContent: {
		flexGrow: 1,
		paddingHorizontal: 18,
		paddingTop: 16,
		paddingBottom: 12,
	},
	emptyMessagesContent: {
		justifyContent: "center",
	},
	datePillContainer: {
		alignItems: "center",
		marginVertical: 10,
	},
	datePillText: {
		overflow: "hidden",
		borderRadius: 4,
		backgroundColor: COLORS.plum50,
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 13,
		paddingHorizontal: 8,
		paddingVertical: 4,
	},
	emptyText: {
		textAlign: "center",
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 14,
	},
	composer: {
		backgroundColor: COLORS.white,
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 10,
		paddingHorizontal: 18,
		paddingTop: 10,
		borderTopColor: COLORS.blue10,
		borderTopWidth: 1,
	},
	input: {
		flex: 1,
		maxHeight: 110,
		minHeight: 40,
		borderColor: COLORS.blue20,
		borderRadius: 8,
		borderWidth: 1,
		color: COLORS.blue,
		fontFamily: typography.regular.fontFamily,
		fontSize: 14,
		paddingHorizontal: 12,
		paddingVertical: 9,
	},
	outlineButton: {
		width: 40,
		height: 40,
		borderColor: COLORS.plum,
		borderRadius: 20,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	outlineButtonDisabled: {
		opacity: 0.4,
	},
	sendButton: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: COLORS.plum,
		alignItems: "center",
		justifyContent: "center",
	},
	loadingContainer: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	previewContainer: {
		borderTopColor: COLORS.blue10,
		borderTopWidth: 1,
		paddingVertical: 8,
		paddingHorizontal: 12,
		backgroundColor: COLORS.fog,
	},
	previewScroll: {
		gap: 8,
		alignItems: "center",
	},
	previewItem: {
		width: 60,
		height: 60,
		position: "relative",
	},
	previewImage: {
		width: 60,
		height: 60,
		borderRadius: 8,
		backgroundColor: COLORS.blue10,
	},
	previewRemoveButton: {
		position: "absolute",
		top: -6,
		right: -6,
		width: 20,
		height: 20,
		borderRadius: 10,
		backgroundColor: COLORS.red,
		alignItems: "center",
		justifyContent: "center",
	},
	previewRemoveText: {
		color: COLORS.white,
		fontSize: 11,
		fontWeight: "700",
		lineHeight: 13,
	},
});

