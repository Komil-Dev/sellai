export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

export function workspaceId(): string {
  return process.env.DEFAULT_WORKSPACE_ID ?? "00000000-0000-4000-8000-000000000001";
}
