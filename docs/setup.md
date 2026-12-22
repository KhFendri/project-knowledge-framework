# Project Knowledge Framework · 0.2.0

PKF is a local Codex plugin for keeping project knowledge in an Obsidian-compatible Markdown vault. It works without Obsidian. The launch version uses project instructions for automatic context discovery and four skills for initialization, retrieval, capture and maintenance.

## Install once

Use a recent Codex CLI with the plugin command and Node.js 18 or newer. Clone or extract the entire repository to a stable location, including the hidden .agents directory. Open a terminal at the repository root and run

```sh
codex plugin marketplace add .
codex plugin add pkf@pkf-local
codex plugin list --marketplace pkf-local
```

Keep this directory available for future reinstalls. Start a fresh Codex session in your project. Restart the desktop app if needed. The plugin does not sign you into any service.

## Update a local installation

Update the source checkout registered with the marketplace. Then run `codex plugin add pkf@pkf-local` again. Confirm the installed version with `codex plugin list --marketplace pkf-local`. Start a fresh session to load the new skills. Restart the desktop app if the old icon remains visible.

## First project

Select the Project Knowledge Framework plugin in a new local project chat and ask “Initialize PKF in this project.” This is a natural-language request. This release does not register a custom slash command. The first-run skill checks for visible Obsidian Markdown skills and recommends the optional Obsidian plugin if unavailable. It never installs it.

Initialization creates a Knowledge folder and appends a bounded PKF section to AGENTS.md (or an active root AGENTS.override.md). It does not replace existing instructions. A pre-existing unmanaged Knowledge path stops setup. Inspect any conflict before merging manually. Never remove evidence to force a retry. Open Knowledge as a folder vault in Obsidian if desired.

For deterministic setup without the assistant, run from this package directory with a real project path

```sh
node plugins/pkf/scripts/pkf.mjs init "/path/to/project"
node plugins/pkf/scripts/pkf.mjs check "/path/to/project"
```

The direct script only seeds and checks files. Optional plugin discovery and contextual briefing require the skill.

## Daily use

- Resume a project by asking which decision is current, what supports it and what remains uncertain.
- Capture a decision by naming the approved change and why. Ask PKF to flag affected requirements, designs and estimates.
- Request a vault audit to check broken links, conflicting statuses and stale summaries.
- Request a handoff before switching machines. Include hidden files, especially Knowledge/.pkf.json, and copy any assets. Copy the project instructions too or run initialization on the destination to attach the copied vault.

## How it works

**Knowledge Layer.** Start Here is the briefing. Vault Map describes folders and reading paths. Create domain folders only when needed. Source code stays outside the vault.

**Playbook Layer.** All four skills read the [plugin Playbook](../plugins/pkf/Playbook.md). New vaults start with two notes, Start Here and Vault Map. Capture uses the [Record](../plugins/pkf/templates/notes/Record.md) and [Asset](../plugins/pkf/templates/notes/Asset.md) templates from the plugin. Only completed project notes belong in the vault. Keep project-specific rules in project instructions outside the managed PKF block. Existing vaults retain their local Playbook, templates, links and startup instructions. Initialization and checks do not migrate them.

**Integration Layer.** Codex discovers project instructions in supported workspaces. Open the project root, especially outside Git. Overrides, context limits and settings can affect discovery. A fresh session should be able to cite the brief and its next action. If it cannot, explicitly select the retrieval skill and check the project root, permissions and instruction discovery. There is no background watcher, guaranteed shutdown callback or automatic Git commit. The assistant refreshes handoffs during authorized work.

## Verification and limits

Run `node tests/check.mjs` from this folder to create disposable fixtures in the current directory. The checks cover scaffolding, repeat initialization, conflicts, local links, transferred vaults and instruction preservation. The link checker supports ordinary file wikilinks and simple Markdown paths. It does not validate headings, URLs, advanced Markdown or the truth of a decision. Review linked content and permissions before sharing. Do not store secrets in a vault.

For a live acceptance test, initialize a disposable project. Record a proposed change, then approve a different direction. In a fresh chat ask what was approved and why. Verify it cites the accepted record, keeps the original proposal distinct and identifies the next step.

## Remove

Run `codex plugin remove pkf@pkf-local` to remove the installed plugin. To stop startup guidance, remove only the PKF section between the pkf:begin and pkf:end comments in each enrolled project's instructions. Keep the vault for reference. The plugin never deletes project data.
