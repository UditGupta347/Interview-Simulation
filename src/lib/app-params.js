const isNode = typeof window === 'undefined';

const getAppParamValue = (paramName, { defaultValue = undefined } = {}) => {
	if (isNode) {
		return defaultValue;
	}
	const urlParams = new URLSearchParams(window.location.search);
	const searchParam = urlParams.get(paramName);
	if (searchParam) {
		return searchParam;
	}
	return defaultValue || null;
}

export const appParams = {
	appId: getAppParamValue("app_id", { defaultValue: import.meta.env.VITE_APP_ID }),
	fromUrl: getAppParamValue("from_url", { defaultValue: typeof window !== 'undefined' ? window.location.href : '' }),
}
