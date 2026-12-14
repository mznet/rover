import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

import App from "../App";
import ACTION_TYPE from "../enum/ActionType";

const PR_URL = "https://github.daumkakao.com/OAAS/gaas-plugins/pull/7";

const mockChrome = (tabUrl: string) => {
  const sendMessage = jest.fn((payload, callback) => {
    if (payload.action === ACTION_TYPE.GET_BOOKMARKS) callback?.({ bookmarks: [] });
    if (payload.action === ACTION_TYPE.RUN_CROSS_REVIEW)
      callback?.({ ok: true, message: "PR #7 opened" });
  });
  (global as any).chrome = {
    runtime: { sendMessage },
    tabs: { query: jest.fn((_q, cb) => cb([{ url: tabUrl }])) },
  };
  return sendMessage;
};

afterEach(() => {
  delete (global as any).chrome;
});

const pressCommand = (code: string) =>
  fireEvent.keyDown(document.activeElement ?? document.body, { code, metaKey: true });

const panelOf = (placeholder: string) =>
  screen.getByPlaceholderText(placeholder).closest(".mode-panel");

test("Command+Right slides to tools and Command+Left back to bookmarks", () => {
  mockChrome(PR_URL);
  render(<App />);
  expect(panelOf("Tool Search")).toHaveAttribute("aria-hidden", "true");

  pressCommand("ArrowRight");
  expect(panelOf("Tool Search")).not.toHaveAttribute("aria-hidden");
  expect(panelOf("Bookmark Search")).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByPlaceholderText("Tool Search")).toHaveFocus();
  expect(screen.getByText("CROSS Review")).toBeInTheDocument();

  pressCommand("ArrowLeft");
  expect(panelOf("Bookmark Search")).not.toHaveAttribute("aria-hidden");
  expect(screen.getByPlaceholderText("Bookmark Search")).toHaveFocus();
});

test("Command+I no longer switches modes", () => {
  mockChrome(PR_URL);
  render(<App />);
  pressCommand("KeyI");
  expect(panelOf("Tool Search")).toHaveAttribute("aria-hidden", "true");
});

test("Enter on CROSS Review runs it for the current PR and closes the popup", () => {
  const sendMessage = mockChrome(PR_URL);
  const close = jest.spyOn(window, "close").mockImplementation(() => {});
  render(<App />);
  pressCommand("ArrowRight");
  fireEvent.keyDown(screen.getByPlaceholderText("Tool Search"), { code: "Enter" });
  expect(sendMessage).toHaveBeenCalledWith(
    { action: ACTION_TYPE.RUN_CROSS_REVIEW, data: PR_URL },
    expect.any(Function)
  );
  expect(close).toHaveBeenCalled();
  close.mockRestore();
});

test("CROSS Review does nothing off a PR page", () => {
  const sendMessage = mockChrome("https://github.com/a/b");
  render(<App />);
  pressCommand("ArrowRight");
  expect(screen.getByText("Open a GitHub pull request page to use this")).toBeInTheDocument();
  fireEvent.keyDown(screen.getByPlaceholderText("Tool Search"), { code: "Enter" });
  expect(sendMessage).not.toHaveBeenCalledWith(
    expect.objectContaining({ action: ACTION_TYPE.RUN_CROSS_REVIEW }),
    expect.anything()
  );
});
