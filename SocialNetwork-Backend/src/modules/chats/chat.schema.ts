import * as yup from "yup";

export const chatCreateSchema = yup.object({
	name: yup.string().trim().optional(),
	userIds: yup
		.array()
		.of(yup.number().integer().positive().required())
		.min(1)
		.required(),
});

export const getChatByUserIdsSchema = yup.object({
	targetUserId: yup.number().required("targetUserId is required."),
});

export const chatUpdateSchema = yup.object({
	name: yup.string().trim().optional(),
	avatar: yup.string().trim().optional(),
	userIds: yup
		.array()
		.of(yup.number().integer().positive().required())
		.min(1)
		.optional(),
});
