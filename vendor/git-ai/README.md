# Git AI OpenCode plugin

`opencode.ts` is derived from [Git AI v1.7.7](https://github.com/git-ai-project/git-ai/blob/v1.7.7/agent-support/opencode/git-ai.ts), licensed under the Apache License, Version 2.0. The only code change resolves the CLI path from the user's home directory instead of embedding the installer's machine-local path.

To refresh it, review the tagged upstream source and update the tag and expected
Git blob ID in `scripts/vendor-git-ai.py`, then run
`python3 scripts/vendor-git-ai.py /path/to/upstream/git-ai.ts`. The script also
accepts the same release's locally generated plugin if its only difference
from the upstream template is the injected binary path.
