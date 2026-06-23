import { COLORS } from "@shared/constants";
import { typography } from "@shared/theme";
import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
	link: {
		fontSize: 14,
		fontFamily: typography.regular.fontFamily,
		color: COLORS.plum,
	},
});
