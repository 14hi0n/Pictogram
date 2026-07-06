// Fetch the CDN thumbnail in the content script context and encode it as a
// base64 data URL so the sidepanel can display it without any CDN request.
//
// Danbooru CDN (cdn.donmai.us) is publicly accessible - no Referer required -
// and returns Access-Control-Allow-Origin: *, so a standard fetch() works in
// any browser's content script without needing Chrome-specific CORS bypass or
// declarativeNetRequest. For other CDNs (pximg.net, etc.) that do require
// Referer, the fetch may fail; we fall back to the raw URL so declarativeNetRequest
// can still add Referer on Chrome/Kiwi. Returns undefined if no URL given.
export async function resolveThumbnailUrl(url: string | undefined): Promise<string | undefined> {
	if (!url) return undefined;

	// Path 1: fetch() + FileReader - works on Chrome with host_permissions CORS bypass
	// + declarativeNetRequest Referer injection for xmlhttprequest type.
	try {
		const res = await fetch(url);
		if (res.ok) {
			const blob = await res.blob();
			const dataUrl = await new Promise<string>((resolve, reject) => {
				const reader = new FileReader();
				reader.onload = () => resolve(reader.result as string);
				reader.onerror = () => reject();
				reader.readAsDataURL(blob);
			});
			if (dataUrl) return dataUrl;
		}
	} catch { /* fall through */ }

	// Path 2: crossOrigin image + canvas (standard web API, no extension-specific behaviour).
	// Works when CDN responds with Access-Control-Allow-Origin for the page origin -
	// pximg.net allows this for www.pixiv.net (required for Pixiv's own ugoira downloader).
	// Canvas scaled to ≤250px keeps the stored base64 compact.
	try {
		const dataUrl = await new Promise<string>((resolve, reject) => {
			const img = new Image();
			img.crossOrigin = 'anonymous';
			img.onload = () => {
				try {
					const MAX = 250;
					const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight, 1));
					const canvas = document.createElement('canvas');
					canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
					canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
					const ctx = canvas.getContext('2d');
					if (!ctx) { reject(); return; }
					ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
					resolve(canvas.toDataURL('image/jpeg', 0.8));
				} catch {
					reject(); // SecurityError: canvas tainted - CDN has no CORS headers
				}
			};
			img.onerror = () => reject();
			img.src = url;
		});
		if (dataUrl) return dataUrl;
	} catch { /* fall through */ }

	// Path 3: raw URL - declarativeNetRequest injects Referer for image-type requests
	// in the sidepanel on Chrome/Kiwi.
	return url;
}
