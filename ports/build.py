"""Prepare one pinned external SVG worker in a fresh directory. Python 3.12+."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import time
import zipfile

ROOT = Path(__file__).resolve().parent
WORKERS = ROOT / 'workers'
INVENTORY = json.loads((ROOT / 'inventory.json').read_text())
RUST = {
    'pelago': ('pelago', 'pelago'), 'pelers': ('pelers', 'pelers'),
    'subset': ('pele', 'pele'), 'hexuria': ('pele', 'pele'),
    'rune': ('pele-core', 'pele_core'), 'typst': ('pele_rs', 'pele_rs'),
    'fermaid': ('fermaid', 'fermaid'), 'limurs': ('limu', 'limu'),
    'nexmoe': ('pele-rs', 'pele_rs'), 'vijay': ('pele-rs', 'pele'),
    'zebra': ('zebra-mermaid', 'zebra_mermaid'),
}


def sha(path):
    with path.open('rb') as stream:
        return hashlib.file_digest(stream, 'sha256').hexdigest()


def run(*args, cwd, **env):
    subprocess.run(args, check=True, cwd=cwd, env={**os.environ, 'TZ': 'UTC', **env})


def rust_worker(key, src, dest, target):
    package, lib = RUST[key]
    if not target:
        args = ['cargo', 'build', '--release', '--lib', '-p', package, '-j2']
        if key != 'pelago':  # No upstream lock or dependencies.
            args.append('--locked')
        target = dest / 'target'
        run(*args, '--manifest-path', src / 'Cargo.toml', cwd=dest, CARGO_TARGET_DIR=str(target), CARGO_PROFILE_RELEASE_LTO='false',
            CARGO_PROFILE_RELEASE_CODEGEN_UNITS='16', CARGO_PROFILE_RELEASE_PANIC='abort',
            CARGO_PROFILE_RELEASE_STRIP='symbols')
    libdir = target / 'release'
    # Cargo 1.101 places dependencies in individual build/*/*/out directories.
    paths = [libdir / 'deps', *sorted(libdir.glob('build/*/*/out'))]
    search = [arg for path in paths for arg in ('-L', f'dependency={path}')]
    run('cc', '-O2', '-c', WORKERS / 'extra-clock.c', '-o', 'clock.o', cwd=dest)
    run('rustc', '--edition=2021', '-Copt-level=3', '-Cpanic=abort', '-Cstrip=symbols',
        '--cfg', f'feature="{key}"', '--extern', f'{lib}={libdir}/lib{lib}.rlib',
        *search, '-Clink-arg=clock.o',
        '-Clink-arg=-Wl,--wrap=clock_gettime', WORKERS / 'worker.rs', '-o', 'worker', cwd=dest)


def prepare(row, dest, archive):
    dest.mkdir(parents=True)
    start = time.monotonic()
    key, kind = row['key'], row['adapter']
    if not archive:
        archive = dest / 'download'
        run('curl', '--fail', '--location', '--silent', '--show-error', '--retry', '2',
            '--max-time', '240', row['url'], '-o', archive, cwd=dest)
    if sha(archive) != row['sha256']:
        raise ValueError('Archive digest differs from pinned input')
    if kind in ('javascript', 'wasm', 'kotlin') and key != 'reaziii':
        if key == 'nimaki':
            shutil.copyfile(archive, dest / 'nimaki.js')
        elif key == 'moonbit':
            with zipfile.ZipFile(archive) as z:
                z.extract('plugin.wasm', dest)
        else:
            shutil.copyfile(archive, dest / 'renderer.jar')
    else:
        with tarfile.open(archive) as tar:
            tar.extractall(dest / 'source', filter='data')
        src, = (dest / 'source').iterdir()
    files = ['worker']
    if kind == 'rust':
        rust_worker(key, src, dest, None)
    elif kind == 'go':
        run('go', 'build', '-p', '2', '-mod=readonly', '-trimpath', '-ldflags=-s -w',
            '-o', dest / 'worker', WORKERS / 'worker.go', WORKERS / f'{key}.go',
            cwd=src, GOTOOLCHAIN='local')
    elif kind == 'dart':
        (dest / 'pubspec.yaml').write_text(
            'name: trident_pele_probe\nenvironment:\n  sdk: ^3.13.0\ndependencies:\n  meta: 1.19.0\n'
            f'  pele_dart:\n    path: source/{src.name}\n')
        run('dart', 'pub', 'get', cwd=dest)
        run('dart', 'compile', 'exe', '-p', dest / '.dart_tool/package_config.json',
            '-o', dest / 'worker', WORKERS / 'worker.dart', cwd=dest)
    elif kind == 'zig':
        run('zig', 'build-exe', '-O', 'ReleaseSafe', '-fstrip', '--dep', 'pele',
            f'-Mroot={WORKERS}/worker.zig', '-O', 'ReleaseSafe',
            f'-Mpele={src}/src/root.zig', '-femit-bin=worker', cwd=dest)
    elif kind == 'kotlin':
        compiler = os.environ.get('KOTLINC', 'kotlinc')
        if key == 'reaziii':
            run(compiler, '-J-Xmx2g', '-jvm-target', '11', src / 'src/main/kotlin',
                '-d', 'renderer.jar', cwd=dest)
        run(compiler, '-J-Xmx1g', '-jvm-target', '17', WORKERS / 'Worker.kt',
            WORKERS / f'{key.title()}.kt', '-classpath', 'renderer.jar',
            '-include-runtime', '-d', 'worker.jar', cwd=dest)
        files = ['worker.jar', 'renderer.jar']
    elif kind == 'swift':
        if sys.platform != 'darwin':
            raise RuntimeError('MermaidDiagrams requires macOS 26 and Swift 6.2')
        (dest / 'Sources').mkdir()
        shutil.copyfile(WORKERS / 'main.swift', dest / 'Sources/main.swift')
        (dest / 'Package.swift').write_text(f'''// swift-tools-version: 6.2
import PackageDescription
let package = Package(
    name: "TridentSwift", platforms: [.macOS("26.0")],
    dependencies: [.package(name: "MermaidDiagrams", path: "source/{src.name}")],
    targets: [.executableTarget(name: "worker", dependencies: [
        .product(name: "MermaidDiagrams", package: "MermaidDiagrams")
    ], path: "Sources")])
''')
        run('swift', 'build', '-c', 'release', '--product', 'worker', cwd=dest)
        shutil.copy(dest / '.build/release/worker', dest / 'worker')
    elif kind == 'al':
        # Package the local extension for the operator. No deployment is automatic.
        (dest / 'extension').mkdir()
        files = ['extension/Trident.Codeunit.al', 'extension/app.json']
        for name in files:
            shutil.copyfile(WORKERS / Path(name).name, dest / name)
    elif kind == 'javascript':
        files = ['nimaki.js']
    elif kind == 'wasm':
        files = ['plugin.wasm']
    else:
        raise ValueError('Host-specific port requires its host adapter')
    receipt = {**row, 'files': {f: sha(dest / f) for f in files},
               'preparationSeconds': time.monotonic() - start}
    (dest / 'receipt.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print(json.dumps(receipt))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', choices=[r['id'] for r in INVENTORY])
    parser.add_argument('directory', type=Path)
    parser.add_argument('--archive', type=Path, help='Offline copy of the exact pinned archive')
    args = parser.parse_args()
    if any(os.getenv(name, '').lower() not in ('', '0', 'false', 'no') for name in (
            'CI', 'GITHUB_ACTIONS', 'GITLAB_CI', 'BUILDKITE', 'CIRCLECI', 'TF_BUILD',
            'JENKINS_URL', 'TEAMCITY_VERSION')):
        sys.exit('Port preparation is excluded from CI')
    row = next(item for item in INVENTORY if item['id'] == args.project)
    prepare(row, args.directory.resolve(), args.archive)


if __name__ == '__main__':
    main()
