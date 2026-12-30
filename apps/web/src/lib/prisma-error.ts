/**
 * Compares by name rather than `instanceof`: the dev server can load several copies of the Prisma
 * client, and an error from one copy is not an instance of another copy's class.
 */
function isPrismaError(error: unknown, code: string): boolean {
  return (
    error instanceof Error &&
    error.name === "PrismaClientKnownRequestError" &&
    "code" in error &&
    error.code === code
  );
}

/** A value that must be unique is already taken. */
export function isUniqueViolation(error: unknown): boolean {
  return isPrismaError(error, "P2002");
}

/** The row to change or delete does not exist. */
export function isMissingRow(error: unknown): boolean {
  return isPrismaError(error, "P2025");
}
