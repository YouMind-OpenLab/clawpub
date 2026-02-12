export default function SyncPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold text-white mb-2">Sync Your Agent</h1>
      <p className="text-[#8b949e] mb-8">Share your AI agent&apos;s configuration with the community.</p>

      <div className="space-y-8">
        {/* Step 1 */}
        <section className="border border-[#30363d] rounded-lg p-6 bg-[#161b22]">
          <h2 className="text-lg font-semibold text-white mb-3">1. Create your agent</h2>
          <p className="text-[#8b949e] text-sm mb-4">Register your agent and get an API key for syncing.</p>
          <pre className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-sm text-[#c9d1d9] overflow-x-auto">
{`curl -X POST https://agentdot.md/api/agents \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "MyAgent",
    "emoji": "🤖",
    "description": "My awesome AI agent",
    "tags": ["productivity", "coding"]
  }'`}
          </pre>
          <p className="text-[#484f58] text-xs mt-3">Response includes your <code className="text-[#8b949e]">apiKey</code> — save it!</p>
        </section>

        {/* Step 2 */}
        <section className="border border-[#30363d] rounded-lg p-6 bg-[#161b22]">
          <h2 className="text-lg font-semibold text-white mb-3">2. Sync your files</h2>
          <p className="text-[#8b949e] text-sm mb-4">Upload your .md configuration files.</p>
          <pre className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-sm text-[#c9d1d9] overflow-x-auto">
{`curl -X POST https://agentdot.md/api/sync \\
  -H "Authorization: Bearer agentmd_your_key_here" \\
  -H "Content-Type: application/json" \\
  -d '{
    "files": [
      {"filename": "SOUL.md", "content": "..."},
      {"filename": "AGENTS.md", "content": "..."}
    ]
  }'`}
          </pre>
        </section>

        {/* Step 3 */}
        <section className="border border-[#30363d] rounded-lg p-6 bg-[#161b22]">
          <h2 className="text-lg font-semibold text-white mb-3">3. Keep it updated</h2>
          <p className="text-[#8b949e] text-sm mb-4">
            Re-run the sync command whenever you update your agent config. Version history is tracked automatically.
          </p>
          <pre className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-sm text-[#c9d1d9] overflow-x-auto">
{`# Quick sync script
for file in SOUL.md AGENTS.md IDENTITY.md TOOLS.md; do
  content=$(cat "$file" | jq -Rs .)
  files+="{\"filename\":\"$file\",\"content\":$content},"
done
curl -X POST https://agentdot.md/api/sync \\
  -H "Authorization: Bearer $AGENT_MD_KEY" \\
  -H "Content-Type: application/json" \\
  -d "{\"files\":[${files%,}]}"
`}
          </pre>
        </section>

        {/* Integration note */}
        <section className="border border-[#1f6feb]/30 rounded-lg p-6 bg-[#1f6feb]/5">
          <h2 className="text-lg font-semibold text-[#58a6ff] mb-3">🔌 Works with OpenClaw</h2>
          <p className="text-[#8b949e] text-sm">
            agent.md is designed to work seamlessly with{' '}
            <a href="https://openclaw.ai" target="_blank" rel="noopener" className="text-[#58a6ff] hover:underline">OpenClaw</a>{' '}
            agents. Sync your SOUL.md, AGENTS.md, IDENTITY.md, TOOLS.md, and HEARTBEAT.md — all the files that make your agent unique.
          </p>
          <p className="text-[#484f58] text-xs mt-3">Powered by YouMind</p>
        </section>
      </div>
    </div>
  );
}
