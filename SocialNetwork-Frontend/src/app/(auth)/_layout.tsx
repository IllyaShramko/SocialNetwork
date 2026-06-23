import { AuthHeader } from "@modules/auth";
import { COLORS } from "@shared/constants/colors";
import { Redirect, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { View } from "react-native";
import { useUserContext } from "@modules/auth/context/user.context";

export default function AuthLayout() {
	const { isAuth } = useUserContext();
	if (isAuth) {
		return <Redirect href={{ pathname: "/(main)" }} />;
	}
	return (
		<SafeAreaView
			edges={["bottom"]}
			style={{ flex: 1, backgroundColor: COLORS.plum50 }}
		>
			<View style={{ flex: 1, backgroundColor: COLORS.plum50 }}>
				<AuthHeader />
				<Stack screenOptions={{ headerShown: false }}>
					<Stack.Screen name="register/step-one" />
					<Stack.Screen name="register/step-two" />
					<Stack.Screen name="login" />
				</Stack>
			</View>
		</SafeAreaView>
	);
}
