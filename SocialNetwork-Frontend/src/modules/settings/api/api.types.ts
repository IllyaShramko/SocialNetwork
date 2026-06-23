export interface UpdateAvatarCredentials {
	avatar: string;
}
export interface UpdateSignatureCredentials {
	signature: string;
}
export interface UpdateUserProfileCredentials {
	firstName?: string;
	lastName?: string;
	email?: string;
	username?: string;
	pseudonym?: string;
	birthDate?: Date;
}
export interface UpdatePasswordCredentials {
	newPassword: string;
}

export interface CodeValidateCredentials {
	email: string;
	code: string;
}
export interface CodeValidateResponse {
	message: string;
}

export interface CodeGenerateCredentials {
	email: string;
}
export interface CodeGenerateResponse {
	message: string;
}
export interface AlbumCredentials {
	name: string;
	theme: string;
	year: number;
}
export interface AlbumUpdateCredentials {
	id: number;
	name: string;
	theme: string;
	year: number;
}

export interface DeleteArgs {
	id: number;
}

export interface UploadImagesArgs {
	albumId: number;
	images: string[];
}

export interface MutationImageArgs {
	albumId: number;
	imageId: number;
}

export interface DeleteAlbumArgs {
	albumId: number;
}
