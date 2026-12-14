import { parsePullRequest } from "./pullRequest";

test("parses github.com and enterprise PR URLs", () => {
  expect(
    parsePullRequest("https://github.daumkakao.com/OAAS/gaas-plugins/pull/7/files")
  ).toEqual({ host: "github.daumkakao.com", owner: "OAAS", repo: "gaas-plugins", pr: 7 });
  expect(parsePullRequest("https://github.com/a/b/pull/12")?.pr).toBe(12);
});

test("rejects non-PR URLs", () => {
  expect(parsePullRequest("https://github.com/a/b/issues/1")).toBeNull();
  expect(parsePullRequest("https://github.com/a/b")).toBeNull();
  expect(parsePullRequest(undefined)).toBeNull();
});
