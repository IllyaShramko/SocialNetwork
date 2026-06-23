import { useUserContext } from "@modules/auth/context/user.context";
import { Redirect } from "expo-router";

export default function Page() {
	const { isAuth } = useUserContext();
	if (isAuth) {
		return <Redirect href={{ pathname: "/(main)" }} />;
	}
	return <Redirect href={"/login"} />;
}
