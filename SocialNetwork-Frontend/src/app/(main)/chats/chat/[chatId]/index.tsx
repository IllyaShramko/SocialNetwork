import { ChatContainer } from "@modules/chat/ui/chatContainer";
import { View } from "react-native";

export default function Page() {
	return (
		<View style={{ flex: 1, paddingTop: 6, paddingBottom: 13 }}>
			<ChatContainer />
		</View>
	);
}
