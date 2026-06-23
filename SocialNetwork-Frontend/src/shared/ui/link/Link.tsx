import { Text, TouchableOpacity, View } from "react-native";
import { LinkProps } from "./link.types";
import { styles } from "./link.styles";
import { UnreadBadge } from "../unreadBadge";

export function Link(props: LinkProps) {
	const { text, selected, style, icon, badgeCount = 0, ...restProps } = props;

	return (
		<TouchableOpacity
			style={[styles.link, style, !selected && styles.disabled]}
			{...restProps}
		>
			<View style={styles.iconContainer}>
				{icon}
				<UnreadBadge count={badgeCount} />
			</View>
			<Text style={styles.text}>{text}</Text>
		</TouchableOpacity>
	);
}
