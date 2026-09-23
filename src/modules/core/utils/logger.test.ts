import { describe, expect, it, vi } from "vitest";
import { logger, setLogLevel, setLogSink } from "@/modules/core/utils/logger";

describe("logger", () => {
  it("respects min level", () => {
    const sink = {
      debug: vi.fn(),
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };
    setLogSink(sink);
    setLogLevel("warn");
    logger.debug("d");
    logger.info("i");
    logger.warn("w");
    logger.error("e");
    expect(sink.debug).not.toHaveBeenCalled();
    expect(sink.info).not.toHaveBeenCalled();
    expect(sink.warn).toHaveBeenCalled();
    expect(sink.error).toHaveBeenCalled();
    setLogLevel("warn");
    setLogSink(console);
  });

  it("reportError never throws", () => {
    setLogSink({
      debug: () => {},
      info: () => {},
      warn: () => {},
      error: () => {
        throw new Error("sink down");
      },
    });
    expect(() => logger.reportError(new Error("x"), { a: 1 })).not.toThrow();
    setLogSink(console);
  });
});
