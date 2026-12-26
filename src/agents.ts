// What llms.txt tells AI agents first. This is build-time data.

// The one-line installs come from src/install.ts, the same list the home page uses.

export interface AgentTool {
	id: string;
	/** The name as llms.txt will show it */
	name: string;
	/** One sentence on what it does, for llms.txt */
	summary: string;
	/** The docs page that documents the tool, without .md */
	docs: string;
}

/** The agent tools that the "For AI agents" section of llms.txt lists */
export const AGENT_TOOLS: AgentTool[] = [
	{
		id: 'scoped-token',
		name: 'Scoped API token for agents',
		summary:
			'An admin makes it in the console under the account menu, API tokens: read only or read and write, with only the permissions picked for it and never more than its account, for at most a year, and optionally only from some addresses.',
		docs: '/docs/command-line/api-tokens'
	},
	{
		id: 'describe-json',
		name: '`neodesk describe --json`',
		summary:
			'Prints every command of the neodesk command line as JSON: its arguments and flags, the permission it needs, whether it only reads, deletes something, runs something or answers with secrets, and the console route it calls.',
		docs: '/docs/command-line/neodesk'
	},
	{
		id: 'mcp',
		name: '`neodesk mcp`',
		summary:
			'Serves the commands of the neodesk command line as MCP tools over standard input and output, with an API token: by default only the commands that read and answer without secrets; `--allow-writes`, `--allow-exec` and `--allow-secrets` add more.',
		docs: '/docs/command-line/mcp'
	}
];
