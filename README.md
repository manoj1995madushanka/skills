# skills

Custom skills for [Claude Code](https://claude.com/claude-code).

| Skill | What it does |
|---|---|
| [free-stickman](free-stickman/SKILL.md) | Makes a zero-cost minimal line art stickman explainer video from a topic, URL or transcript |

## Install

```bash
mkdir -p ~/.claude/skills
cp -R free-stickman ~/.claude/skills/
```

`free-stickman` also needs the `directing-stickman-videos` skill, a Gemini API key in `GEMINI_API_KEY`, and local Whisper. See its `SKILL.md` for details.
