import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { styles as stylesAlbum } from "../albumItem/album-item.styles";
import { useState } from "react";
import { ModalCreateAlbum } from "../modalCreate/ModalCreateAlbum";
import { Button } from "@shared/ui/button";
import { Icons } from "@shared/ui/icons";
import { AlbumItem } from "../albumItem/AlbumItem";
import { useAlbumsQuery } from "@modules/settings/api/settings-api";
export function MainCard() {
	const { data, isLoading, isFetching, refetch } = useAlbumsQuery();
	const [isVisibleModal, setIsVisibleModal] = useState<boolean>(false);

	if (isLoading) {
		return <ActivityIndicator />;
	}

	const albums = data || [];

	const [avatars, ...otherAlbums] = albums;

	return (
		<View style={{ flexGrow: 1, gap: 8 }}>
			{avatars && <AlbumItem key={avatars.id} album={avatars} />}

			{otherAlbums.length !== 0 ? (
				<>
					<View style={stylesAlbum.container}>
						<View style={stylesAlbum.header}>
							<Text style={stylesAlbum.textHeader}>
								Додати ще альбом
							</Text>
							<Button
								variant="outline"
								iconLeft={<Icons.PlusIcon />}
								onPress={() => setIsVisibleModal(true)}
							/>
						</View>
					</View>
					<FlatList
						data={otherAlbums}
						keyExtractor={(item) => item.id.toString()}
						renderItem={({ item }) => <AlbumItem album={item} />}
					/>
				</>
			) : (
				<View style={stylesAlbum.container}>
					<View style={stylesAlbum.header}>
						<Text style={stylesAlbum.textHeader}>
							Немає ще жодного альбому
						</Text>
						<Button
							variant="outline"
							iconLeft={<Icons.PlusIcon />}
							onPress={() => setIsVisibleModal(true)}
						/>
					</View>
				</View>
			)}
			<ModalCreateAlbum
				visible={isVisibleModal}
				onClose={() => setIsVisibleModal(false)}
			/>
		</View>
	);
}
