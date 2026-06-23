import { ENV } from "./env";

export const apiUrl = `http://${ENV.HOST}:${ENV.PORT}/`;
export const mediaUrl = `http://${ENV.HOST}:${ENV.PORT}/media/`;
export const defaultAvatarUrl = `${mediaUrl}default-avatar.jpg`;
export const wsUrl = `ws://${ENV.HOST}:${ENV.PORT}/`;

export function getMediaUrl(path: string) {
	if (!path) return "";
	if (
		path.startsWith("http://") ||
		path.startsWith("https://") ||
		path.startsWith("file://") ||
		path.startsWith("data:") ||
		path.includes("://")
	) {
		return path;
	}
	return `${mediaUrl}${path}`;
}

export function getAvatarUrl(avatar?: string | null) {
	return avatar ? getMediaUrl(avatar) : defaultAvatarUrl;
}
