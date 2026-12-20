import { describe, expect, it } from "vitest";
import {
  checkRateLimit,
  escapeRegex,
  isSafeHttpUrl,
  sanitizeMongoInput,
  slugify,
} from "@/lib/utils/security";
import { NextRequest } from "next/server";
import { GET as adminOverviewGet } from "@/app/api/admin/overview/route";
import { GET as usersMeGet } from "@/app/api/users/me/route";
import { POST as endorsePost } from "@/app/api/candidates/[id]/endorse/route";

describe("Security & Authorization Safeguards", () => {
  it("strips MongoDB query operators and dotted keys recursively", () => {
    const malicious = {
      name: "Voter",
      $ne: "",
      nested: {
        $gt: 0,
        "role.admin": true,
        safeField: "ok",
      },
    };
    const sanitized = sanitizeMongoInput(malicious);
    expect(sanitized).toEqual({
      name: "Voter",
      nested: {
        safeField: "ok",
      },
    });
  });

  it("escapes regex metacharacters and blocks dangerous URL schemes", () => {
    expect(escapeRegex("a+b*(c)?")).toBe("a\\+b\\*\\(c\\)\\?");
    expect(isSafeHttpUrl("https://campaignner.com/p/1")).toBe(true);
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("vbscript:msgbox")).toBe(false);
    expect(slugify("Dr. Amina Bello (2027)")).toBe("dr-amina-bello-2027");
  });

  it("enforces sliding rate limit buckets per key", () => {
    const key = `test-bucket-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });

  it("rejects unauthenticated requests to protected API routes", async () => {
    const adminRes = await adminOverviewGet();
    expect(adminRes.status).toBe(401);

    const meRes = await usersMeGet();
    expect(meRes.status).toBe(401);

    const req = new NextRequest("http://localhost:3000/api/candidates/123/endorse", {
      method: "POST",
    });
    const endorseRes = await endorsePost(req, {
      params: Promise.resolve({ id: "65f1a2b3c4d5e6f7a8b9c0d1" }),
    });
    expect(endorseRes.status).toBe(401);
  });
});
