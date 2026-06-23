import * as yup from "yup";

export const mainCardValidator = yup.object({
	firstName: yup.string().nullable().optional(),
	lastName: yup.string().nullable().optional(),
	email: yup.string().email().required(),
	birthDate: yup.date().nullable().optional(),
});
