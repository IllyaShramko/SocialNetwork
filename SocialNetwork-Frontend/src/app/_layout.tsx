import { useLazyMeQuery, useMeQuery } from "@modules/auth/api";
import {
	UserContextProvider,
	useUserContext,
} from "@modules/auth/context/user.context";
import { ChatContextProvider } from "@modules/chat/context/chat.context";
import { SelectedProfileContextProvider } from "@modules/friends";
import { NewPasswordContextProvider } from "@modules/settings";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ApiProvider } from "@reduxjs/toolkit/query/react";
import { ClientSocket } from "@shared/api";
import { baseApi } from "@shared/api/base-api";
import { useFonts } from "expo-font";
import { Slot, SplashScreen, Stack } from "expo-router";
import { useEffect } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync(); // Set loading screen while loading fonts

export default function RootLayout() {
	return (
		<SafeAreaProvider>
			<ApiProvider api={baseApi}>
				<UserContextProvider>
					<NewPasswordContextProvider>
						<SelectedProfileContextProvider>
							<ChatContextProvider>
								<KeyboardProvider>
									<AppStack />
								</KeyboardProvider>
							</ChatContextProvider>
						</SelectedProfileContextProvider>
					</NewPasswordContextProvider>
				</UserContextProvider>
			</ApiProvider>
		</SafeAreaProvider>
	);
}

function AppStack() {
	const [loaded, error] = useFonts({
		"GTWalsheim-Black": require("../assets/fonts/GTWalsheimPro-Black.ttf"),
		"GTWalsheim-Bold": require("../assets/fonts/GTWalsheimPro-Bold.ttf"),
		"GTWalsheim-Medium": require("../assets/fonts/GTWalsheimPro-Medium.ttf"),
		"GTWalsheim-Regular": require("../assets/fonts/GTWalsheimPro-Regular.ttf"),
	});

	const { token, setUser, setToken } = useUserContext();
	const [meQuery, { data }] = useLazyMeQuery();

	useEffect(() => {
		if (token) {
			AsyncStorage.setItem("token", token).then(() => {
				meQuery()
					.unwrap()
					.then((data) => {
						setUser(data);
					});
			});
		}
	}, [token]);

	useEffect(() => {
		if (!token) return;
		AsyncStorage.setItem("token", token).then(() => {
			meQuery().unwrap();
		});
		if (ClientSocket.connected) return;
		ClientSocket.auth = { token: `Bearer ${token}` };
		ClientSocket.connect();

		function onConnection() {
			console.log(`Client connected with id ${ClientSocket.id}`);
		}
		function onDisconnect() {
			console.log("Client disconnected");
		}
		function onConnectError(err: Error) {
			console.log("Connection error", err);
		}

		ClientSocket.on("connect", onConnection);
		ClientSocket.on("disconnect", onDisconnect);
		ClientSocket.on("connect_error", onConnectError);
		return () => {
			ClientSocket.off("connect", onConnection);
			ClientSocket.off("disconnect", onDisconnect);
			ClientSocket.off("connect_error", onConnectError);
			ClientSocket.disconnect();
		};
	}, [token]);

	useEffect(() => {
		async function loadToken() {
			const localToken = await AsyncStorage.getItem("token");
			if (localToken) {
				setToken(localToken);
			}
		}
		loadToken();
	}, []);

	useEffect(() => {
		if (error) throw error;
	}, [error]);

	useEffect(() => {
		if (loaded) {
			SplashScreen.hideAsync();
		}
	}, [loaded]);

	if (!loaded && !error) {
		return null;
	}
	return (
		<Stack
			screenOptions={{
				headerShown: false,
			}}
		>
			<Stack.Screen name="(auth)" />
			<Stack.Screen name="(main)" />
			<Stack.Screen
				name="(modals)"
				options={{
					presentation: "modal",
				}}
			/>
		</Stack>
	);
}
