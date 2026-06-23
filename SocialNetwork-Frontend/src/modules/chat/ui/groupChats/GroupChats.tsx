import { GroupPreviewChat } from "@modules/chat/api/api.types";
import { useGetGroupsQuery } from "../../api";
import { MainContainer } from "../mainContainer";
import { Icons } from "@shared/ui/icons";
import { GroupItem } from "../groupItem";
import { COLORS } from "@shared/constants/colors";
import { ClientSocket } from "@shared/api";
import { useState, useEffect } from "react";
import { UnreadBadge } from "@shared/ui/unreadBadge";
import { View } from "react-native";

export function GroupChats() {
	const { data, isLoading, isFetching, refetch } = useGetGroupsQuery(
		undefined,
		{
			pollingInterval: 5000,
		},
	);
	const [groupsUnreadCount, setGroupsUnreadCount] = useState(0);
	const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

	useEffect(() => {
		function requestUnreadCounts() {
			ClientSocket.emit("getCountUnreadMessagesForGroups");
		}

		function handleDirectUnreadCount(data: { unreadCount: number }) {
			setGroupsUnreadCount(data.unreadCount);
		}

		requestUnreadCounts();
		ClientSocket.on("connect", requestUnreadCounts);
		ClientSocket.on(
			"updateCountUnreadMessagesForGroups",
			handleDirectUnreadCount,
		);

		return () => {
			ClientSocket.off("connect", requestUnreadCounts);
			ClientSocket.off(
				"updateCountUnreadMessagesForGroups",
				handleDirectUnreadCount,
			);
		};
	}, []);

	return (
		<MainContainer<GroupPreviewChat>
			icon={
				<View>
					<Icons.ChatsIcon color={COLORS.blue50} />
					<UnreadBadge count={groupsUnreadCount} />
				</View>
			}
			name="Групові чати"
			data={data}
			isLoading={isLoading}
			isRefreshing={isRefreshing}
			onRefresh={async () => {
				setIsRefreshing(true);
				await refetch();
				setIsRefreshing(false);
			}}
			onSearch={(value) => {
			}}
			renderItem={({ item }) => <GroupItem chat={item} />}
		/>
	);
}
