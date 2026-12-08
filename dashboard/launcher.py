"""Core logic for the Start page: folder checks, command building, opening Kiro IDE.

Kept free of HTTP so it can be tested directly. Programs are started with an
argument list and no shell, and every path is checked before it is used.
The page never sets up AI-DLC itself: when a folder isn't set up, it shows the
setup command for the person to run.
"""

from __future__ import annotations

import os
import shutil
import subprocess
from dataclasses import dataclass, field
from pathlib import Path

import scopes

GREENFIELD = "greenfield"
BROWNFIELD = "brownfield"
MODES = (GREENFIELD, BROWNFIELD)

# Characters cmd.exe treats specially. Kiro is opened through a .cmd file on
# Windows, so paths containing them are refused.
UNSAFE_PATH_CHARS = set('"&|<>^%!`')

# Names that don't count as project code when deciding whether a folder is empty.
IGNORED_NAMES = {".git", ".kiro", "aidlc", "desktop.ini", ".DS_Store"}

MAX_DESCRIPTION_LENGTH = 500
SETUP_COMMAND = "aidlc config --harness kiro"


class LaunchError(Exception):
    """A problem the person can fix. `code` is stable; `message` and `fix` are shown."""

    def __init__(self, code: str, message: str, fix: str):
        super().__init__(message)
        self.code = code
        self.message = message
        self.fix = fix

    def to_dict(self) -> dict:
        return {"code": self.code, "message": self.message, "fix": self.fix}


@dataclass
class FolderInfo:
    path: str
    exists: bool
    is_empty: bool
    has_code: bool
    set_up: bool

    def to_dict(self) -> dict:
        return {
            "path": self.path,
            "exists": self.exists,
            "isEmpty": self.is_empty,
            "hasCode": self.has_code,
            "setUp": self.set_up,
        }


@dataclass
class LaunchResult:
    path: str
    mode: str
    created_folder: bool = False
    needs_setup: bool = False
    setup_command: str = ""
    opened_kiro: bool = False
    start_command: str = ""
    steps: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "path": self.path,
            "mode": self.mode,
            "createdFolder": self.created_folder,
            "needsSetup": self.needs_setup,
            "setupCommand": self.setup_command,
            "openedKiro": self.opened_kiro,
            "startCommand": self.start_command,
            "steps": self.steps,
        }


def normalize_path(raw: str) -> Path:
    """Turn the person's input into an absolute, resolved path, or raise LaunchError."""
    if not isinstance(raw, str) or not raw.strip():
        raise LaunchError("NO_PATH", "No folder was chosen.", "Pick a folder or paste its full path.")
    text = raw.strip().strip('"')
    bad = next((ch for ch in text if ch in UNSAFE_PATH_CHARS), None)
    if bad is not None:
        raise LaunchError(
            "UNSAFE_PATH",
            f"The folder path contains '{bad}', which can't be used safely.",
            "Choose or rename a folder whose path has none of these characters: \" & | < > ^ % ! `",
        )
    path = Path(text).expanduser()
    if not path.is_absolute():
        raise LaunchError(
            "RELATIVE_PATH",
            "The folder path must be a full path, for example C:\\Projects\\my-app.",
            "Paste the full path, or pick the folder with Browse...",
        )
    return path.resolve()


def inspect_folder(path: Path) -> FolderInfo:
    """Describe a folder without changing it."""
    if not path.exists():
        return FolderInfo(str(path), exists=False, is_empty=True, has_code=False, set_up=False)
    if not path.is_dir():
        raise LaunchError("NOT_A_FOLDER", f"{path} is a file, not a folder.", "Choose a folder.")
    try:
        names = [entry.name for entry in os.scandir(path)]
    except PermissionError:
        raise LaunchError(
            "FOLDER_UNREADABLE",
            f"The dashboard isn't allowed to read {path}.",
            "Choose a folder your user account can open.",
        )
    project_names = [n for n in names if n not in IGNORED_NAMES]
    set_up = (path / ".kiro").is_dir() and (path / "aidlc").is_dir()
    return FolderInfo(str(path), exists=True, is_empty=not project_names, has_code=bool(project_names), set_up=set_up)


def check_mode(mode: str, info: FolderInfo) -> None:
    """Greenfield needs a new or empty folder; Brownfield needs an existing folder with files."""
    if mode not in MODES:
        raise LaunchError("BAD_MODE", "Choose Greenfield or Brownfield.", "Pick one of the two options.")
    if mode == GREENFIELD and info.has_code:
        raise LaunchError(
            "NOT_EMPTY",
            "Greenfield needs a new or empty folder, but this one already has files.",
            "Pick an empty folder, type a new folder name, or use Brownfield for existing code.",
        )
    if mode == BROWNFIELD and not info.exists:
        raise LaunchError(
            "MISSING_FOLDER",
            "Brownfield needs an existing folder, but this one doesn't exist.",
            "Pick the folder that holds your existing code.",
        )
    if mode == BROWNFIELD and not info.has_code:
        raise LaunchError(
            "EMPTY_FOLDER",
            "Brownfield needs a folder with existing code, but this one is empty.",
            "Pick your code folder, or use Greenfield to start a new project.",
        )


def build_start_command(description: str, scope: str | None = None) -> str:
    """Build the `/aidlc [--scope <name>] "..."` line to paste into the Kiro chat."""
    prefix = f"/aidlc --scope {scope}" if scope else "/aidlc"
    text = " ".join((description or "").split())  # newlines and runs of spaces become one space
    if not text:
        return prefix
    if len(text) > MAX_DESCRIPTION_LENGTH:
        text = text[:MAX_DESCRIPTION_LENGTH].rstrip()
    text = text.replace("\\", "\\\\").replace('"', '\\"')
    return f'{prefix} "{text}"'


def check_scope(scope: str | None, path: Path) -> str | None:
    """An empty scope lets AI-DLC choose; anything else must be a scope AI-DLC knows."""
    if not scope:
        return None
    if not scopes.is_known_scope(scope, path):
        raise LaunchError(
            "UNKNOWN_SCOPE",
            f"'{scope}' isn't an AI-DLC scope.",
            "Pick one of the scopes listed, or let AI-DLC choose.",
        )
    return scope


def list_drives() -> list[str]:
    if os.name != "nt":
        return ["/"]
    return [f"{letter}:\\" for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" if Path(f"{letter}:\\").exists()]


def list_folders(raw: str | None) -> dict:
    """List sub-folders for the in-page folder browser. No path means the home folder."""
    base = Path.home() if raw is None or not raw.strip() else normalize_path(raw)
    if not base.is_dir():
        raise LaunchError("MISSING_FOLDER", f"{base} doesn't exist.", "Go back and pick another folder.")
    try:
        children = sorted(
            (e.name for e in os.scandir(base) if e.is_dir() and not e.name.startswith("$")),
            key=str.lower,
        )
    except PermissionError:
        raise LaunchError("FOLDER_UNREADABLE", f"The dashboard isn't allowed to read {base}.", "Pick another folder.")
    parent = str(base.parent) if base.parent != base else None
    return {"path": str(base), "parent": parent, "folders": children, "drives": list_drives()}


def find_program(name: str, which=shutil.which) -> str:
    found = which(name)
    if not found:
        raise LaunchError(
            "PROGRAM_NOT_FOUND",
            f"'{name}' isn't installed or isn't on PATH.",
            f"Install {name}, or add its folder to PATH, then restart the dashboard.",
        )
    return found


def open_kiro(path: Path, popen=subprocess.Popen, which=shutil.which) -> None:
    """Open Kiro IDE on the folder without waiting for it."""
    kiro = find_program("kiro", which=which)
    try:
        popen([kiro, str(path)], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError as exc:
        raise LaunchError(
            "KIRO_UNAVAILABLE",
            "Kiro IDE could not be opened.",
            f"Open Kiro IDE yourself and open {path}. Details: {exc}",
        )


def run_aidlc(
    raw_path: str, mode: str, description: str, scope: str | None = None, *, popen=subprocess.Popen, which=shutil.which
) -> LaunchResult:
    """The Run AIDLC button: check the folder, create it (Greenfield), open Kiro IDE, build the command."""
    path = normalize_path(raw_path)
    info = inspect_folder(path)
    check_mode(mode, info)
    scope = check_scope(scope, path)
    result = LaunchResult(path=str(path), mode=mode, start_command=build_start_command(description, scope))
    if scope:
        result.steps.append(f"Plan chosen: {scope}.")

    if mode == GREENFIELD and not info.exists:
        try:
            path.mkdir(parents=True)
        except OSError as exc:
            raise LaunchError("CREATE_FAILED", f"Couldn't create {path}.", f"Check the location is writable. Details: {exc}")
        result.created_folder = True
        result.steps.append(f"Created the new folder {path}.")

    if info.set_up:
        result.steps.append("AI-DLC is already set up in this folder.")
    else:
        result.needs_setup = True
        result.setup_command = SETUP_COMMAND
        result.steps.append(
            f"AI-DLC isn't set up in this folder yet. In Kiro, open a terminal in this folder and run: {SETUP_COMMAND}"
        )

    open_kiro(path, popen=popen, which=which)
    result.opened_kiro = True
    result.steps.append("Opened Kiro IDE on this folder.")
    result.steps.append('In the Kiro chat panel, pick the "aidlc" agent, paste the start command, and press Enter.')
    return result
