import { Text, TouchableOpacity, Linking } from "react-native";
import { styles } from "./link.styles";
import { LinkProps } from "./link.types";

export function PostLink({ url }: LinkProps) {
	return (
		<TouchableOpacity
			onPress={() => {
				Linking.openURL(url).catch(() =>
					console.log("Error: error while opening link", url),
				);
			}}
		>
			<Text style={styles.link}>
				{url.length > 45 ? `${url.slice(0, 42)}...` : url}
			</Text>
		</TouchableOpacity>
	);
}
