import Payload from "./interface/Payload";

export const sendMessage = (
  payload: Payload,
  callback?: (response: any) => void
) => {
  // chrome.* is missing outside the extension (dev server, tests).
  if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;
  if (callback) chrome.runtime.sendMessage(payload, callback);
  else chrome.runtime.sendMessage(payload);
};
