#!/usr/bin/env python3
"""SUN-SWAP-PICTURE-01: put a picture that Manraj uploaded in the place of one that the game has.

The upload branch (scripts/picture-inbox/) runs this after each upload:

    python3 -I scripts/swap-picture.py --inbox <upload branch checkout> --game <work branch checkout> --push

It writes images/<name>.jpg at game size, the light copy, the record of light copies and the fingerprints that the checks
hold, commits that to a new branch of the work branch, and puts the link for the pull request on the upload branch's page.
It never opens or merges a pull request. The picture isn't cropped or changed, only made smaller where it's larger than the
game's. A name that the game doesn't have stops it, with a plain message on the same page.
"""
import argparse
import difflib
import hashlib
import importlib.util
import os
import re
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import quote, urlencode

from PIL import Image, ImageOps

REPO = "https://github.com/mbains89/sunsplitter"
MAX_SIZE = (1152, 1728)  # the largest the game's own pictures are
SHAPE = 784 / 1168       # the box a scene shows its picture in
KEPT = {"README.md", ".github", ".git"}
MARK = "<!-- last -->"
BOT = {"GIT_COMMITTER_NAME": "github-actions[bot]", "GIT_COMMITTER_EMAIL": "41898282+github-actions[bot]@users.noreply.github.com"}


sys.dont_write_bytecode = True  # the commit takes all of scripts/


class Stop(Exception):
    """Something Manraj can put right. The message goes on the page as it is."""


def git(where, *args, **env):
    done = subprocess.run(["git", *args], cwd=where, env={**os.environ, **env}, text=True, capture_output=True)
    if done.returncode:
        raise RuntimeError(f"git {args[0]}: {done.stderr.strip()}")
    return done.stdout.strip()


def tidy(text):
    """'Bond Sela (1).PNG' -> 'bond_sela'"""
    text = re.sub(r"\.(png|jpe?g|webp|heic)$", "", text.strip().lower())
    return re.sub(r"[\s-]+", "_", re.sub(r"\s*\(\d+\)$", "", text))


def shown(text):
    """Typed text, safe to print on the page."""
    return re.sub(r"[^\w .-]", "", text)[:60]


def pair_up(uploads, message, names):
    """Which picture each upload replaces: by its file name, or for a single upload by what was typed in the message box."""
    typed = tidy(message)
    pairs = {}
    for file in uploads:
        own = tidy(file.name)
        name = own if own in names else None
        if len(uploads) == 1 and typed in names:
            if name and name != typed:
                raise Stop(f"The file is called `{own}`, and the message says `{typed}`. Upload it again with only one of the two.")
            name = typed
        if not name:
            asked = own if len(uploads) > 1 or not typed or typed == "add_files_via_upload" else typed
            near = difflib.get_close_matches(asked, names, n=4, cutoff=0.5)
            raise Stop(f"The game has no picture called `{shown(asked)}`."
                       + (f" Did you mean {', '.join(f'`{n}`' for n in near)}?" if near else "")
                       + " Upload it again, and type the picture's name in the message box.")
        if name in pairs:
            raise Stop(f"Two of the files are for `{name}`. Upload only the one you want.")
        pairs[name] = file
    return pairs


def convert(source, target):
    """The upload as a game-size JPG. Returns its size. What the maker's program wrote into the file isn't copied."""
    try:
        with Image.open(source) as opened:
            picture = ImageOps.exif_transpose(opened)
            if picture.mode in ("RGBA", "LA", "PA") or "transparency" in picture.info:
                picture = picture.convert("RGBA")
                picture = Image.alpha_composite(Image.new("RGBA", picture.size, "black"), picture)
            picture = picture.convert("RGB")
    except Exception as problem:
        raise Stop(f"`{shown(source.name)}` can't be opened as a picture. It has to be a PNG, a JPG or a WebP.") from problem
    picture.thumbnail(MAX_SIZE, Image.Resampling.LANCZOS)  # only ever smaller, never cropped
    clean = Image.new("RGB", picture.size)
    clean.paste(picture)
    clean.save(target, "JPEG", quality=92, optimize=True, progressive=True)
    return clean.size


def picture_tree(game):
    """The same fingerprint as pictureTree() in scripts/verify/shared.mjs, from what is staged."""
    rows = git(game, "ls-tree", git(game, "write-tree") + ":images").split("\n")
    made = subprocess.run(["git", "mktree"], cwd=game, text=True, capture_output=True, check=True,
                          input="".join(f"{row}\n" for row in rows if row.endswith(".jpg")))
    return made.stdout.strip()


def move_fingerprints(game, changed, before, after):
    """The checks hold one fingerprint of all the pictures, and some hold one for a single picture as well."""
    locked, trees = {}, 0
    for check in sorted((game / "scripts").rglob("*.mjs")):
        text = old = check.read_text(encoding="utf-8")
        trees += text.count(f'IMAGES_TREE = "{before}"')
        note = f"// + SUN-SWAP-PICTURE-01, {', '.join(changed)} uploaded by Manraj, not looked at (was {before[:8]}); "
        text = re.sub(rf'(IMAGES_TREE = "){before}(";) // ', lambda m: m[1] + after + m[2] + " " + note, text)
        text = text.replace(f'IMAGES_TREE = "{before}"', f'IMAGES_TREE = "{after}"')
        lines = text.split("\n")
        for name, (was, now) in changed.items():
            for n, line in enumerate(lines):
                if f"images/{name}.jpg" in line and was in line:
                    lines[n] = line.replace(was, now)
                    locked.setdefault(name, set()).add(check.name)
        text = "\n".join(lines)
        if text != old:
            check.write_text(text, encoding="utf-8")
    if not trees:
        raise RuntimeError("no check holds the fingerprint of the pictures; has pictureTree() changed?")
    return locked


def body(changed, sizes, locked, nude, base, work):
    lines = ["## What and why", "", "- Ticket: SUN-SWAP-PICTURE-01, a picture uploaded by Manraj"]
    for name in changed:
        width, height = sizes[name]
        lines.append(f"- `{name}` is replaced. New size {width}x{height}. [The old one]({REPO}/blob/{base}/images/{name}.jpg) stays in the history.")
        lines.append(f"  - \"Cover nudity in pictures\" {'covers' if name in nude else 'does not cover'} this name, as before. If that's wrong now, say so to Claude.")
        if abs(width / height / SHAPE - 1) > 0.06:
            lines.append("  - Its shape isn't the game's (about 2 wide to 3 tall), so a scene cuts off its edges.")
        if name in locked:
            lines.append(f"  - The old one was locked in {', '.join(sorted(locked[name]))}. The lock holds the new one now.")
    lines += ["- The picture's description for screen readers is unchanged. If it shows something else now, say so to Claude.", "",
              "## Base", "", f"- Work branch: {work}", f"- Base commit: {base}", "",
              "## Scene declaration", "", "no scene changes", "", "## Verification", "", "- The checks below. Nobody but Manraj has looked at the picture."]
    return "\n".join(lines)


def upload_commit(inbox, field):
    """The newest commit that isn't this job's own: another upload can come in while one is being worked on."""
    return git(inbox, "log", "-1", "--perl-regexp", "--author=^(?!github-actions)", f"--format={field}")


def swap(inbox, game, uploads, work, number):
    images = game / "images"
    names = sorted(p.stem for p in images.glob("*.jpg"))
    pairs = pair_up(uploads, upload_commit(inbox, "%s"), names)
    base, before = git(game, "rev-parse", "HEAD"), picture_tree(game)
    changed, sizes = {}, {}
    for name, file in pairs.items():
        target = images / f"{name}.jpg"
        was = hashlib.sha256(target.read_bytes()).hexdigest()
        sizes[name] = convert(file, target)
        changed[name] = (was, hashlib.sha256(target.read_bytes()).hexdigest())
        if changed[name][0] == changed[name][1]:
            raise Stop(f"`{name}` is already this picture, so there's nothing to change.")
    spec = importlib.util.spec_from_file_location("light", game / "scripts" / "make-light-pictures.py")
    light = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(light)
    light.main()
    git(game, "add", "images", "artifacts/light-pictures.json")
    locked = move_fingerprints(game, changed, before, picture_tree(game))
    found = re.search(r"const NUDITY_PICTURES = new Set\(\[(.*?)\]\)", (game / "src/engine.js").read_text(encoding="utf-8"), re.S)
    nude = {stem for stem in re.findall(r'"(\w+)\.jpg"', found[1])} if found else set()

    first, more = next(iter(changed)), len(changed) - 1
    version = re.match(r"version/(\d+\.\d+\.\d+)", work)[1]
    branch = f"ticket/{version}-picture-{first.replace('_', '-')}{f'-and-{more}-more' if more else ''}-{number}"
    title = f"SUN-SWAP-PICTURE-01: a new {first}{f' and {more} more' if more else ''}"
    who, mail = upload_commit(inbox, "%an%n%ae").split("\n")
    git(game, "add", "scripts")
    git(game, "checkout", "-q", "-b", branch)
    git(game, "commit", "-q", "-m", title, GIT_AUTHOR_NAME=who, GIT_AUTHOR_EMAIL=mail, **BOT)
    ask = urlencode({"quick_pull": 1, "title": title, "body": body(changed, sizes, locked, nude, base, work)}, quote_via=quote)
    return branch, f"{REPO}/compare/{work}...{branch}?{ask}", list(changed)


def main():
    args = argparse.ArgumentParser()
    args.add_argument("--inbox", type=Path, required=True)
    args.add_argument("--game", type=Path, required=True)
    args.add_argument("--work", default="version/0.30.1-main-reconcile-ci.1")
    args.add_argument("--number", default=os.environ.get("GITHUB_RUN_NUMBER") or time.strftime("%Y%m%d%H%M%S"))
    args.add_argument("--push", action="store_true")
    args = args.parse_args()
    inbox, game = args.inbox.resolve(), args.game.resolve()
    uploads = sorted(p for p in inbox.iterdir() if p.name not in KEPT)
    if not uploads:
        print("Nothing was uploaded.")
        return 0
    ok, stamp = False, time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())
    try:
        if any(p.is_dir() for p in uploads):
            raise Stop("That was a folder. Upload the picture itself.")
        branch, link, names = swap(inbox, game, uploads, args.work, args.number)
        if args.push:
            git(game, "push", "-q", "origin", branch)
        ok, said = True, f"**{', '.join(f'`{n}`' for n in names)} {'are' if len(names) > 1 else 'is'} ready.** [Tap here, then tap \"Create pull request\"]({link}). ({stamp})"
    except Stop as stop:
        said = f"**That didn't work.** {stop} ({stamp})"
    except Exception as problem:  # not Manraj's to put right: say so on the page, and keep the detail in the log
        print(f"{type(problem).__name__}: {problem}", file=sys.stderr)
        said = f"**That didn't work, and it isn't the picture's fault.** Tell Claude that the picture job failed. ({stamp})"
    page = inbox / "README.md"
    page.write_text(page.read_text(encoding="utf-8").split(MARK)[0] + f"{MARK}\n{said}\n", encoding="utf-8")
    git(inbox, "add", "-A")
    git(inbox, "rm", "-q", "-f", "--ignore-unmatch", "--", *[p.name for p in uploads], GIT_LITERAL_PATHSPECS="1")
    git(inbox, "commit", "-q", "-m", "The last upload: " + ("ready" if ok else "stopped"), GIT_AUTHOR_NAME=BOT["GIT_COMMITTER_NAME"], GIT_AUTHOR_EMAIL=BOT["GIT_COMMITTER_EMAIL"], **BOT)
    if args.push:
        try:
            git(inbox, "push", "-q", "origin", "HEAD")
        except RuntimeError:  # another upload came in meanwhile, and has its own turn after this
            git(inbox, "pull", "-q", "--rebase", "origin", git(inbox, "branch", "--show-current"), **BOT)
            git(inbox, "push", "-q", "origin", "HEAD")
    print(said)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
