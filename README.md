![Project Knowledge Framework — A project should be able to explain itself.](docs/banner.svg)

<p align="center">
  <strong>Codex plugin · v0.3.0 · Local Markdown · Obsidian optional</strong>
</p>
<p align="center">
  <a href="#quick-start">Quick start</a> &nbsp; / &nbsp;
  <a href="MANIFESTO.md">Manifesto</a> &nbsp; / &nbsp;
  <a href="examples/pilot.md">Worked example</a> &nbsp; / &nbsp;
  <a href="docs/setup.md">Setup guide</a>
</p>

# Project Knowledge Framework

**What did we decide, why did we decide it, and what needs another look?** PKF helps a new teammate or AI chat answer those questions without replaying months of conversations.

PKF gives each project a small, linked Markdown vault. It records the reasoning behind requirements, connects evidence to decisions, and leaves a short handoff. The code stays in your source tree. You can read the vault in Obsidian, a text editor or GitHub.

> **An example** · A team switches its pilot from mobile to web. The new decision links back to the original plan. The cost estimate still assumes two mobile developers, so the team flags it for review. The next chat can see exactly where to resume. [Follow the change through the vault →](examples/pilot.md)

## Quick start

With Git, Node.js 18+ and a recent Codex CLI, install the plugin once from a stable folder.

```sh
git clone https://github.com/KhFendri/project-knowledge-framework.git
cd project-knowledge-framework
codex plugin marketplace add .
codex plugin add pkf@pkf-local
```

Open a **fresh local Codex chat in the project you want to document**. Select Project Knowledge Framework and ask to initialize PKF in that project. This release uses natural language. It does not register a slash command.

Initialization creates `Knowledge/` and adds a bounded section to the project's active root `AGENTS.md` or `AGENTS.override.md`. Existing notes are preserved. An unrelated `Knowledge/` folder stops setup. Check the diff before committing.

**Try it** · Record a decision and its rationale. Start a new chat and ask which decision is current, where the evidence lives and what still needs review.

[Installation, troubleshooting and removal](docs/setup.md) · [Read the playbook](plugins/pkf/Playbook.md)

## The three layers

| Layer | Responsibility | Where to look |
| --- | --- | --- |
| **01 · Knowledge** | Preserve decisions, requirements, evidence, diagrams and assets. | [Start Here](plugins/pkf/templates/Start%20Here.md) and [Vault Map](plugins/pkf/templates/Vault%20Map.md) |
| **02 · Playbook** | Define how to classify information, handle changes and maintain links. | [Plugin rules](plugins/pkf/Playbook.md) and [templates](plugins/pkf/templates/notes) |
| **03 · Integration** | Bring relevant context into each session and record authorized outcomes. | [Codex skills](plugins/pkf/skills) and [initializer](plugins/pkf/scripts/pkf.mjs) |

## When does the vault change?

| Event | What happens |
| --- | --- |
| First setup | [Initialize](plugins/pkf/skills/pkf-init/SKILL.md) creates the vault once and suggests Obsidian if its skills are unavailable. |
| Fresh session | Project instructions guide [retrieval](plugins/pkf/skills/pkf-retrieve/SKILL.md). Reading context alone leaves notes unchanged. |
| Exploring an idea | A saved option stays proposed until a person approves it. |
| Approved change | [Capture](plugins/pkf/skills/pkf-capture/SKILL.md) preserves the old rationale, links the new decision and flags affected work. |
| Handoff | [Maintenance](plugins/pkf/skills/pkf-maintain/SKILL.md) checks links and leaves the next action in Start Here. |

PKF relies on the assistant following project instructions. It has no background watcher, guaranteed chat-close event or automatic Git commits. Startup depends on the host discovering the project's instructions. The local checker verifies structure and common links. Human review still matters.

## Manifesto

> We believe every project should be able to explain itself. Anyone joining tomorrow should understand what we chose, why we chose it and what might change our minds.

<a href="docs/framework.png"><img src="docs/framework.png" width="49%" alt="Three-layer framework infographic"></a>
<a href="docs/manifesto.png"><img src="docs/manifesto.png" width="49%" alt="The six principles of the Project Knowledge Framework manifesto"></a>

[Read the manifesto as text](MANIFESTO.md) · [Full-size infographic](docs/framework.png) · [Full-size manifesto](docs/manifesto.png)

## Development

Artifacts can stay in the vault, elsewhere in the project or in a hosted workspace. No folder name is required. For example, from Knowledge/Start Here.md link to a sibling folder with `[Deck](../Presentations/Market%20study.pdf)`. Move linked project folders with the vault. The checker verifies project files without opening their contents. It lists web links, file URLs and paths beyond the project under `unchecked` for manual review.

Run `node tests/check.mjs` from the repository root. Tests use local fixtures and require no API keys or network access. They exercise initialization, repeat runs, conflicts, link checks, missing vaults and moving a vault to another project.

When reporting a problem, include the Codex and Node versions, the expected behavior and a minimal example with private details removed. Review your own vault for secrets, personal data and confidential assets before sharing it.
