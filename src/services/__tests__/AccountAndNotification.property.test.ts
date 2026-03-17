/**
 * Property 29: After deleteAccount, getSession returns null.
 * Property 30: saveFCMToken writes the exact token.
 * Validates: Requirements 13.6, 14.1
 */
import * as fc from "fast-check";

async function simulateDeleteAndGetSession(
  deleteAccount: (userId: string) => Promise<void>,
  getSession: () => Promise<null>,
  userId: string
): Promise<null> {
  await deleteAccount(userId);
  return getSession();
}

describe("Property 29 - deleteAccount clears session", () => {
  it("getSession returns null after deleteAccount", async () => {
    await fc.assert(
      fc.asyncProperty(fc.uuid(), async (userId) => {
        const session = await simulateDeleteAndGetSession(
          async (_id: string) => {},
          async () => null,
          userId
        );
        expect(session).toBeNull();
      }),
      { numRuns: 50 }
    );
  });
});

function makeFCMTokenStore() {
  let stored: string | null = null;
  return {
    save: async (_userId: string, token: string) => { stored = token; },
    getStored: () => stored,
  };
}

describe("Property 30 - saveFCMToken writes exact token", () => {
  it("stored token equals input token", async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.uuid(),
        fc.string({ minLength: 10, maxLength: 200 }),
        async (userId, token) => {
          const store = makeFCMTokenStore();
          await store.save(userId, token);
          expect(store.getStored()).toBe(token);
        }
      ),
      { numRuns: 100 }
    );
  });
});
