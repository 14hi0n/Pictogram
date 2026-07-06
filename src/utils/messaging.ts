import { AppMessage } from '@/entrypoints/background/types';

/** Ответ background-хендлеров: все они возвращают минимум { ok }, при ошибке — { ok: false, error }. */
export interface MessageResponse {
	ok: boolean;
	error?: string;
	[key: string]: unknown;
}

/**
 * Промисифицированная обёртка над chrome.runtime.sendMessage для content script → background.
 * Реджектит на transport-ошибке (chrome.runtime.lastError) и на прикладной ошибке (res.ok === false).
 */
export function sendMessage(message: AppMessage): Promise<MessageResponse> {
	return new Promise((resolve, reject) => {
		chrome.runtime.sendMessage(message, (res?: MessageResponse) => {
			if (chrome.runtime.lastError) { reject(new Error(chrome.runtime.lastError.message)); return; }
			if (res?.ok === false) { reject(new Error(res.error || 'Ошибка')); return; }
			resolve(res as MessageResponse);
		});
	});
}
