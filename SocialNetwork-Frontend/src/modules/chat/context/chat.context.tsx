import { createContext, PropsWithChildren, useContext, useState } from "react";

interface ChatContextContract {
	type: "direct" | "group" | null;
	setType: (type: "direct" | "group" | null) => void;
}

export const ChatContext = createContext<null | ChatContextContract>(null);

export function useChatContext() {
	const ctx = useContext(ChatContext);
	if (!ctx) throw new Error("ChatContext is not inside provider");
	return ctx;
}

export function ChatContextProvider(props: PropsWithChildren) {
	const [type, setType] = useState<"direct" | "group" | null>(null);
	return <ChatContext value={{ type, setType }} {...props}></ChatContext>;
}
