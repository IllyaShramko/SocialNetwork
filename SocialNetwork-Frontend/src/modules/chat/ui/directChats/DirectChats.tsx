import { DirectPreviewChat } from "@modules/chat/api/api.types";
import { useGetDirectsQuery } from "../../api";
import { MainContainer } from "../mainContainer";
import { Icons } from "@shared/ui/icons";
import { GroupItem } from "../groupItem";
import { COLORS } from "@shared/constants/colors";
import { useEffect, useState } from "react";
import { ClientSocket, UserStatus } from "@shared/api";
import { View } from "react-native";
import { UnreadBadge } from "@shared/ui/unreadBadge";

export function DirectChats() {
	const { data, isLoading, refetch } = useGetDirectsQuery(
		undefined,
		{
			pollingInterval: 5000,
		},
	);
	const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
	const [onlineUserIds, setOnlineUserIds] = useState<Set<number>>(
		new Set<number>(),
	);
	const [directUnreadCount, setDirectUnreadCount] = useState(0);

	useEffect(() => {
		function requestUnreadCounts() {
			ClientSocket.emit("getCountUnreadMessagesForDirects");
		}

		function handleDirectUnreadCount(data: { unreadCount: number }) {
			setDirectUnreadCount(data.unreadCount);
		}

		requestUnreadCounts();
		ClientSocket.on("connect", requestUnreadCounts);
		ClientSocket.on(
			"updateCountUnreadMessagesForDirects",
			handleDirectUnreadCount,
		);

		return () => {
			ClientSocket.off("connect", requestUnreadCounts);
			ClientSocket.off(
				"updateCountUnreadMessagesForDirects",
				handleDirectUnreadCount,
			);
		};
	}, []);

	function isUserOnline(userId: number) {
		return onlineUserIds.has(userId);
	}

	useEffect(() => {
		if (!data) return;
		const userIds = data.map((user) => user.participant.id);

		ClientSocket.emit(
			"subscribeAndGetInitialStatuses",
			userIds,
			(response) => {
				setOnlineUserIds((prev) => {
					const newState = new Set(prev);
					for (const status of response.statuses) {
						if (status.status === "online")
							newState.add(status.userId);
					}
					return newState;
				});
			},
		);
	}, [data]);

	useEffect(() => {
		function handleUserStatusUpdated(status: UserStatus) {
			setOnlineUserIds((prev) => {
				const newState = new Set(prev);
				if (status.status === "online") {
					newState.add(status.userId);
				} else {
					newState.delete(status.userId);
				}
				return newState;
			});
		}
		ClientSocket.on("userStatusUpdated", handleUserStatusUpdated);
		return () => {
			ClientSocket.off("userStatusUpdated", handleUserStatusUpdated);
		};
	}, []);

	return (
		<MainContainer<DirectPreviewChat>
			icon={
				<View>
					<Icons.ChatsIcon color={COLORS.blue50} />
					<UnreadBadge count={directUnreadCount} />
				</View>
			}
			name="Повідомлення"
			data={data}
			isLoading={isLoading}
			isRefreshing={isRefreshing}
			onRefresh={async () => {
				setIsRefreshing(true);
				await refetch();
				setIsRefreshing(false);
			}}
			onSearch={(value) => {}}
			renderItem={({ item }) => (
				<GroupItem chat={item} isActive={isUserOnline} />
			)}
		/>
	);
}
