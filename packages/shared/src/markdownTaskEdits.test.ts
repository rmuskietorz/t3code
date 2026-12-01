import { describe, expect, it } from "vite-plus/test";

import { onlyTaskMarkersChanged, setMarkdownTaskChecked } from "./markdownTaskEdits.ts";

describe("onlyTaskMarkersChanged", () => {
  const current = "# Todo\n- [ ] one\n- [x] two\n";

  it("accepts checking and unchecking tasks", () => {
    const next = setMarkdownTaskChecked(
      setMarkdownTaskChecked(current, current.indexOf("[ ]"), true),
      current.indexOf("[x]"),
      false,
    );
    expect(next).toBe("# Todo\n- [x] one\n- [ ] two\n");
    expect(onlyTaskMarkersChanged(current, next)).toBe(true);
    expect(onlyTaskMarkersChanged(current, current)).toBe(true);
  });

  it("rejects any other edit", () => {
    expect(onlyTaskMarkersChanged(current, current.replace("one", "uno"))).toBe(false);
    expect(onlyTaskMarkersChanged(current, `${current}x`)).toBe(false);
    expect(onlyTaskMarkersChanged("[a]", "[x]")).toBe(false);
    expect(onlyTaskMarkersChanged("[ ]", "[y]")).toBe(false);
  });
});
