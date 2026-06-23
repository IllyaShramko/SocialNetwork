import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	list: {
		maxHeight: 280,
	},
	listContent: {
		paddingBottom: 8,
	},
	sectionHeader: {
		paddingTop: 10,
		paddingBottom: 6,
		backgroundColor: COLORS.white,
	},
	sectionTitle: {
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 12,
	},
	row: {
		minHeight: 52,
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		borderBottomWidth: 1,
		borderBottomColor: COLORS.blue10,
	},
	avatarWrap: {
		width: 40,
		height: 40,
		borderRadius: 20,
		overflow: "hidden",
		backgroundColor: COLORS.plum,
		alignItems: "center",
		justifyContent: "center",
	},
	avatar: {
		width: 40,
		height: 40,
	},
	initials: {
		color: COLORS.white,
		fontFamily: typography.medium.fontFamily,
		fontSize: 14,
		textTransform: "uppercase",
	},
	name: {
		flex: 1,
		color: COLORS.blue,
		fontFamily: typography.medium.fontFamily,
		fontSize: 14,
	},
	checkbox: {
		width: 20,
		height: 20,
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxEmpty: {
		width: 14,
		height: 14,
		borderWidth: 1.5,
		borderColor: COLORS.plum,
		borderRadius: 2,
	},
	empty: {
		paddingVertical: 24,
		alignItems: "center",
	},
	emptyText: {
		color: COLORS.blue50,
		fontFamily: typography.regular.fontFamily,
		fontSize: 14,
	},
});
