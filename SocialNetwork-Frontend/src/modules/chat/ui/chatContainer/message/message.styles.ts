import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	messageRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 8,
		marginBottom: 10,
	},
	myMessageRow: {
		justifyContent: "flex-end",
	},
	messageAvatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		backgroundColor: COLORS.plum50,
	},
	messageBubble: {
		maxWidth: "76%",
		borderRadius: 8,
		paddingHorizontal: 10,
		paddingVertical: 8,
		gap: 4,
	},
	myMessageBubble: {
		backgroundColor: COLORS.blue10,
	},
	theirMessageBubble: {
		backgroundColor: COLORS.white,
		borderColor: COLORS.plum50,
		borderWidth: 1,
	},
	senderName: {
		color: COLORS.plum,
		fontFamily: typography.medium.fontFamily,
		fontSize: 11,
	},
	messageText: {
		color: COLORS.blue,
		fontFamily: typography.regular.fontFamily,
		fontSize: 14,
		lineHeight: 18,
	},
	imagesContainer: {
		width: 240,
		maxWidth: "100%",
		gap: 6,
		marginTop: 2,
	},
	lineOfImages: {
		height: 96,
		flexDirection: "row",
		gap: 6,
	},
	imageCell: {
		flex: 1,
		overflow: "hidden",
		borderRadius: 6,
		backgroundColor: COLORS.plum50,
	},
	messageImage: {
		width: "100%",
		height: "100%",
	},
	messageMeta: {
		alignSelf: "flex-end",
		flexDirection: "row",
		alignItems: "center",
		gap: 3,
	},
	messageTime: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 11,
	},
	readMark: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 11,
		lineHeight: 12,
	},
	statusIcon: {
		flexDirection: "row",
	},
});
