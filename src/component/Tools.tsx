import React, { useEffect, useRef, useState } from "react";
import { InputGroup, ListGroup } from "react-bootstrap";
import Form from "react-bootstrap/Form";
import ACTION_TYPE from "../enum/ActionType";
import { sendMessage } from "../message";
import { parsePullRequest } from "../tool/pullRequest";

interface Tool {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const TOOLS: Tool[] = [
  {
    id: "cross-review",
    title: "CROSS Review",
    description: "Open this PR in Orca and run /cross-review",
    icon: "bi-shield-check",
  },
];

type Status = { kind: "running" | "ok" | "error"; text: string } | null;

function Tools({ active }: { active: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [keyword, setKeyword] = useState<string>("");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [tabUrl, setTabUrl] = useState<string>("");
  const [status, setStatus] = useState<Status>(null);

  const pullRequest = parsePullRequest(tabUrl);
  const tools = TOOLS.filter((t) =>
    t.title.toLowerCase().includes(keyword.trim().toLowerCase())
  );

  // Focus the search box when the track slides this panel in.
  useEffect(() => {
    if (active) inputRef.current?.focus();
  }, [active]);

  useEffect(() => {
    // activeTab exposes the current tab's URL while the popup is open.
    if (typeof chrome === "undefined" || !chrome.tabs?.query) return;
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) =>
      setTabUrl(tab?.url ?? "")
    );
  }, []);

  const run = (tool?: Tool) => {
    if (tool?.id !== "cross-review" || !pullRequest) return;
    if (status?.kind === "running") return;
    setStatus({ kind: "running", text: `Opening PR #${pullRequest.pr} in Orca` });
    sendMessage(
      { action: ACTION_TYPE.RUN_CROSS_REVIEW, data: tabUrl },
      (response) => {
        // Orca now has focus; close so the popup isn't still open back in the browser.
        if (response?.ok) return window.close();
        setStatus({ kind: "error", text: response?.message ?? "No response" });
      }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.code === "ArrowDown")
      setActiveIndex((prev) => Math.min(prev + 1, tools.length - 1));
    if (e.code === "ArrowUp") setActiveIndex((prev) => Math.max(prev - 1, 0));
    if (e.code === "Enter") run(tools[activeIndex]);
  };

  return (
    <div className="p-3 tools-mode">
      <InputGroup className="mb-3">
        <InputGroup.Text>
          <i className="bi bi-tools" />
        </InputGroup.Text>
        <Form.Control
          ref={inputRef}
          placeholder="Tool Search"
          aria-label="Tool Search"
          value={keyword}
          onChange={(e) => {
            setKeyword(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
        />
      </InputGroup>
      <ListGroup className="tool-list">
        {tools.length === 0 && (
          <ListGroup.Item className="text-center">
            <i className="bi bi-x-lg me-2" />
            <span>No tools found</span>
          </ListGroup.Item>
        )}
        {tools.map((tool, index) => (
          <ListGroup.Item
            key={tool.id}
            active={index === activeIndex}
            className={[
              "d-flex align-items-center",
              pullRequest ? "" : "unavailable",
            ].join(" ")}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => run(tool)}
          >
            <span className="me-2 flex-shrink-0 lead-icon">
              <i className={`bi ${tool.icon} text-tool`} />
            </span>
            <div className="flex-grow-1 overflow-hidden">
              <div className="text-truncate">{tool.title}</div>
              <div className="text-truncate text-muted fs-7">
                {pullRequest
                  ? `${pullRequest.owner}/${pullRequest.repo} #${pullRequest.pr}: ${tool.description}`
                  : "Open a GitHub pull request page to use this"}
              </div>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
      {status && (
        <div className={`tool-status ${status.kind} fs-7 mt-2`} role="status">
          {status.kind === "running" && (
            <span className="spinner-border spinner-border-sm me-2" />
          )}
          {status.text}
        </div>
      )}
    </div>
  );
}

export default Tools;
