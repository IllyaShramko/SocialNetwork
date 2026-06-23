import { COLORS } from "@shared/constants/colors";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	container: {
		position: "absolute",
		top: -6,
		right: -8,
		minWidth: 18,
		height: 18,
		paddingHorizontal: 5,
		borderRadius: 9,
		backgroundColor: COLORS.red,
		alignItems: "center",
		justifyContent: "center",
		zIndex: 1,
		borderWidth: 2,
		borderColor: COLORS.white,
	},
	text: {
		color: COLORS.white,
		fontFamily: typography.medium.fontFamily,
		width: "100%",
		fontSize: 10,
		textAlign: "center",
	},
});
