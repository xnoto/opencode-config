import hashlib
import re
import sys
from pathlib import Path

TAG = "v1.7.7"
GIT_BLOB = "14bb5366ba1099f9998d4a4ef9d3463daa3f1184"  # pragma: allowlist secret (public upstream blob ID)

if len(sys.argv) != 2:
    raise SystemExit(f"Usage: {sys.argv[0]} /path/to/git-ai.ts")
source = Path(sys.argv[1]).read_bytes()
template, count = re.subn(
    rb'(?m)^const GIT_AI_BIN = "[^"\r\n]+"$',
    b'const GIT_AI_BIN = "__GIT_AI_BINARY_PATH__"',
    source,
)
digest = hashlib.sha1(f"blob {len(template)}\0".encode() + template).hexdigest()
if count != 1 or digest != GIT_BLOB:
    raise SystemExit(f"Source does not match the Git AI {TAG} plugin template")

result = template.replace(
    b'// Absolute path to git-ai binary, replaced at install time by `git-ai install-hooks`\n'
    b'const GIT_AI_BIN = "__GIT_AI_BINARY_PATH__"',
    b'const GIT_AI_BIN = join(homedir(), ".git-ai", "bin", "git-ai")',
).replace(
    b'import { dirname, isAbsolute, join, resolve } from "path"',
    b'import { dirname, isAbsolute, join, resolve } from "path"\n'
    b'import { homedir } from "node:os"',
)
if b"__GIT_AI_BINARY_PATH__" in result or b'import { homedir }' not in result:
    raise SystemExit("Update the source substitutions for the new upstream template")

vendor_path = Path(__file__).resolve().parents[1] / "vendor/git-ai/opencode.ts"
vendor_path.write_bytes(
    f"// Git AI {TAG}, Apache-2.0. Modified to resolve the CLI from HOME.\n".encode()
    + result
)
