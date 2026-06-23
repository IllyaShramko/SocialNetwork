import type { Message as ChatMessage } from "@modules/chat/api";

export type MessageSection = {
    title: string;
    key: string;
    data: ChatMessage[];
};

export const dateFormatter = new Intl.DateTimeFormat("uk-UA", {
    day: "numeric",
    month: "long",
    year: "numeric",
});

export const timeFormatter = new Intl.DateTimeFormat("uk-UA", {
    hour: "2-digit",
    minute: "2-digit",
});