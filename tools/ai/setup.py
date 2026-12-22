r"""Cài SDLC harness (/hs:plan, /hs:cook…) cho mod. Chạy ở thư mục mod: python tools/ai/setup.py

Cần Windows, git và Python >= 3.12. Chạy lại lúc nào cũng được: engine cài mới, plans và cài đặt riêng giữ nguyên.

Khi mở, game tải từng file nằm trong thư mục mod, nên harness phải ở ngoài mods/:
  <game>/harness/engine/                  engine
  <game>/harness/claude, plans, data      .claude, plans và dữ liệu chạy
Trong mod chỉ có junction trỏ ra đó. Game liệt kê file không đi vào junction, git thì bỏ qua theo .gitignore.
"""
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
MOD = HERE.parents[1]
GAME = MOD.parents[1]
HOME = GAME / "harness"
# Harness cấm sửa mọi thứ trong thư mục chứa engine, nên thư mục đó không được bao trùm mods/
BIN = HOME / "engine"
ENGINE = BIN / "harness"
# Tên riêng, vì Claude Code nhớ marketplace theo tên cho cả máy: để "hs-local" thì lẫn với dự án khác dùng harness này
MARKET = "hs-tutien"
SKILLS_OFF = "advise,diagram,eli5,gemini,handoff,partner,prompt,release,techstack"  # tắt thêm ngoài mặc định, theo dự án BPMN
# Mức suy nghĩ của từng agent, theo dự án BPMN
EFFORT = {"code-reviewer": "medium", "developer": "medium", "planner": "high", "red-teamer": "medium", "researcher": "medium"}


def run(*args, **env):
    r = subprocess.run([str(a) for a in args], env={**os.environ, "PYTHONUTF8": "1", **env})
    if r.returncode:
        sys.exit("Lỗi (%d) khi chạy: %s" % (r.returncode, " ".join(map(str, args))))


def sub(path, pattern, repl):
    """Thay đúng một chỗ. Không thấy thì dừng, vì harness bản mới đã đổi file đó."""
    text, n = re.subn(pattern, repl, path.read_text(encoding="utf-8"), count=1, flags=re.M)
    if n != 1:
        sys.exit("Không tìm thấy chỗ cần sửa trong %s" % path)
    path.write_text(text, encoding="utf-8", newline="\n")


def rehash(engine):
    """Ghi lại mã băm của các file vừa sửa, để harness khỏi báo engine bị thay đổi mỗi lần mở phiên."""
    path, release = engine / "manifest.json", engine / "release.json"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    for name in manifest["files"]:
        f = engine.parent / name
        if f.is_file():
            manifest["files"][name] = hashlib.sha256(f.read_bytes()).hexdigest()
    path.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
    info = json.loads(release.read_text(encoding="utf-8"))
    info["kit_digest"] = hashlib.sha256(path.read_bytes()).hexdigest()
    release.write_text(json.dumps(info, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")


def junction(link, target):
    target.mkdir(parents=True, exist_ok=True)
    if os.path.isjunction(link):
        if link.resolve() == target.resolve():
            return
        os.rmdir(link)  # chỉ gỡ liên kết cũ, không đụng thư mục đích
    elif link.exists():
        sys.exit("%s đang là thư mục thật. Chuyển nội dung sang %s rồi chạy lại." % (link, target))
    link.parent.mkdir(exist_ok=True)
    run("cmd", "/c", "mklink", "/J", link, target)


def main():
    sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
    sys.stderr.reconfigure(encoding="utf-8")
    if sys.version_info < (3, 12) or os.name != "nt":
        sys.exit("Cần Windows và Python >= 3.12")
    if GAME.joinpath("mods") != MOD.parent:
        sys.exit("Mod phải nằm trong <thư mục game>/mods/")
    lock = dict(re.findall(r"^(\w+)=(\S+)", (HERE / "harness.lock").read_text(encoding="utf-8"), re.M))
    if ENGINE.exists() and not (ENGINE / "release.json").is_file():
        sys.exit("%s không phải engine harness, không dám ghi đè" % ENGINE)

    # Môi trường Python riêng, dùng chung với dự án khác cùng bản harness
    venv = Path(os.environ["LOCALAPPDATA"], "harness", "venv-" + lock["version"])
    py = venv / "Scripts" / "python.exe"
    fresh = not py.is_file()
    if fresh:
        run(sys.executable, "-m", "venv", venv)

    with tempfile.TemporaryDirectory(prefix="harness-setup-") as tmp:
        work = Path(tmp)
        tag = "harness-v" + lock["version"]
        print("Tải", tag)
        bundle = work / "bundle.tar.gz"
        urllib.request.urlretrieve("https://github.com/hieubui2409/sdlc-harness-release/releases/download/%s/%s.tar.gz" % (tag, tag), bundle)
        if hashlib.sha256(bundle.read_bytes()).hexdigest() != lock["sha256"].lower():
            sys.exit("Sai sha256, không cài")
        with tarfile.open(bundle) as tf:
            tf.extractall(work / "src", filter="data")
        src = work / "src" / "harness"
        if fresh:
            run(py, "-m", "pip", "install", "-q", "--disable-pip-version-check", "-r", src / "requirements.txt", "-c", src / "constraints.txt")
            # cairosvg là phần tùy chọn, máy thiếu thư viện cairo thì gỡ để bước kiểm khỏi hỏng
            if subprocess.run([py, "-c", "import cairosvg"], capture_output=True).returncode:
                run(py, "-m", "pip", "uninstall", "-y", "-q", "cairosvg", "cairocffi")
        run(py, src / "scripts" / "preflight_deps.py")

        # Cài thử vào thư mục tạm để trình cài lọc skill (giống BPMN), rồi mới đưa ra chỗ thật
        stage = work / "stage"
        (stage / ".git").mkdir(parents=True)
        run(py, src / "install" / "install.py", "--source", src.parent, "--target", stage, "--project", "--no-track", "--strict", "--non-interactive",
            HARNESS_PY=py.as_posix())
        new = stage / "harness"
        for name, level in EFFORT.items():
            sub(new / "plugins/hs/agents" / (name + ".md"), r"^effort: \w+$", "effort: " + level)
        # Windows đọc git bằng cp1252, gặp commit tiếng Việt là hỏng
        sub(new / "scripts/push_gate.py", r"(r = subprocess\.run\(args, capture_output=True, text=True), timeout=30\)", r'\1, encoding="utf-8", errors="replace", timeout=30)')
        # plans là junction trỏ ra ngoài mod nên harness không chịu ghi lượt duyệt plan. Chỉ nới đúng cho junction này
        sub(new / "scripts/fs_guard.py", r"^        if resolved == base or not resolved\.is_relative_to\(base\):$",
            '        import harness_paths\n'
            '        linked = zone == "plans" and os.path.isjunction(base / r) and resolved == (harness_paths.bin_root().parent / "plans").resolve()\n'
            '        if not linked and (resolved == base or not resolved.is_relative_to(base)):')
        sub(new / "plugins/.claude-plugin/marketplace.json", r'"name": "hs-local"', '"name": "%s"' % MARKET)
        sub(new / "install/_components.py", r'^MARKETPLACE = "hs-local"$', 'MARKETPLACE = "%s"' % MARKET)
        sub(new / "scripts/component_config.py", r'^_MARKETPLACE_DEFAULT = "hs-local"$', '_MARKETPLACE_DEFAULT = "%s"' % MARKET)
        rehash(new)
        run(py, new / "scripts" / "hs_cli.py", "skills", "--off", SKILLS_OFF, "--root", stage)
        if ENGINE.exists():
            shutil.rmtree(ENGINE)
        shutil.copytree(new, ENGINE)  # tạo luôn các thư mục cha

    junction(MOD / ".claude", HOME / "claude")
    junction(MOD / "plans", HOME / "plans")
    # .harness phải là thư mục thật: harness suy ra thư mục dự án từ cha của nó. state không nhận junction nên đổi chỗ bằng HARNESS_STATE_DIR
    for name in ("cache", "codemap"):
        junction(MOD / ".harness" / name, HOME / "data" / name)
    run(py, ENGINE / "install" / "install.py", "--source", BIN, "--target", MOD, "--global", "--non-interactive",
        HARNESS_PY=py.as_posix(), HARNESS_BIN_ROOT=BIN.as_posix())

    # Trình cài đổi hai file này sang CRLF, kho đang dùng LF
    for name in ("CLAUDE.md", ".gitignore"):
        f = MOD / name
        f.write_bytes(f.read_bytes().replace(b"\r\n", b"\n"))

    # Hook chạy qua bash, nên đường dẫn phải dùng dấu /
    (HOME / "data" / "state").mkdir(exist_ok=True)
    path = MOD / ".claude" / "settings.json"
    settings = json.loads(path.read_text(encoding="utf-8"))
    settings["env"].update(HARNESS_BIN_ROOT=BIN.as_posix(), HARNESS_DATA_ROOT=(MOD / ".harness").as_posix(), PYTHONUTF8="1", HARNESS_PYTHON=py.as_posix(),
                           HARNESS_STATE_DIR=(HOME / "data" / "state").as_posix())
    path.write_text(json.dumps(settings, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("\nXong: harness %s. Mở Claude Code ở %s để dùng /hs:*." % (lock["version"], MOD))


main()
