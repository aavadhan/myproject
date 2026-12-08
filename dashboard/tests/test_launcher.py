import shutil
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import launcher  # noqa: E402
from launcher import BROWNFIELD, GREENFIELD, LaunchError  # noqa: E402

SCRATCH = HERE / "_scratch"


class ScratchTestCase(unittest.TestCase):
    def setUp(self):
        shutil.rmtree(SCRATCH, ignore_errors=True)
        SCRATCH.mkdir(parents=True)

    def tearDown(self):
        shutil.rmtree(SCRATCH, ignore_errors=True)

    def make(self, name, files=(), set_up=False):
        folder = SCRATCH / name
        folder.mkdir()
        for f in files:
            (folder / f).write_text("x")
        if set_up:
            (folder / ".kiro").mkdir()
            (folder / "aidlc").mkdir()
        return folder


class NormalizePathTests(unittest.TestCase):
    def test_empty_path_is_refused(self):
        with self.assertRaises(LaunchError) as ctx:
            launcher.normalize_path("   ")
        self.assertEqual(ctx.exception.code, "NO_PATH")

    def test_relative_path_is_refused(self):
        with self.assertRaises(LaunchError) as ctx:
            launcher.normalize_path("projects\\app")
        self.assertEqual(ctx.exception.code, "RELATIVE_PATH")

    def test_each_unsafe_character_is_refused_and_named(self):
        for ch in '&|<>^%!`':
            with self.subTest(ch=ch):
                with self.assertRaises(LaunchError) as ctx:
                    launcher.normalize_path(f"C:\\work\\a{ch}b")
                self.assertEqual(ctx.exception.code, "UNSAFE_PATH")
                self.assertIn(ch, ctx.exception.message)

    def test_surrounding_quotes_are_stripped(self):
        path = launcher.normalize_path(f'"{SCRATCH}"')
        self.assertEqual(path, SCRATCH.resolve())


class InspectAndModeTests(ScratchTestCase):
    def test_missing_folder(self):
        info = launcher.inspect_folder(SCRATCH / "nope")
        self.assertFalse(info.exists)
        self.assertTrue(info.is_empty)

    def test_folder_with_only_aidlc_files_counts_as_empty(self):
        folder = self.make("fresh", set_up=True)
        info = launcher.inspect_folder(folder)
        self.assertTrue(info.is_empty)
        self.assertTrue(info.set_up)

    def test_folder_with_code(self):
        folder = self.make("app", files=["main.py"])
        info = launcher.inspect_folder(folder)
        self.assertTrue(info.has_code)
        self.assertFalse(info.set_up)

    def test_file_is_not_a_folder(self):
        (SCRATCH / "file.txt").write_text("x")
        with self.assertRaises(LaunchError) as ctx:
            launcher.inspect_folder(SCRATCH / "file.txt")
        self.assertEqual(ctx.exception.code, "NOT_A_FOLDER")

    def test_greenfield_refuses_folder_with_code(self):
        info = launcher.inspect_folder(self.make("app", files=["main.py"]))
        with self.assertRaises(LaunchError) as ctx:
            launcher.check_mode(GREENFIELD, info)
        self.assertEqual(ctx.exception.code, "NOT_EMPTY")

    def test_greenfield_accepts_missing_or_empty(self):
        launcher.check_mode(GREENFIELD, launcher.inspect_folder(SCRATCH / "new"))
        launcher.check_mode(GREENFIELD, launcher.inspect_folder(self.make("empty")))

    def test_brownfield_refuses_missing_and_empty(self):
        with self.assertRaises(LaunchError) as missing:
            launcher.check_mode(BROWNFIELD, launcher.inspect_folder(SCRATCH / "new"))
        self.assertEqual(missing.exception.code, "MISSING_FOLDER")
        with self.assertRaises(LaunchError) as empty:
            launcher.check_mode(BROWNFIELD, launcher.inspect_folder(self.make("empty")))
        self.assertEqual(empty.exception.code, "EMPTY_FOLDER")

    def test_unknown_mode_is_refused(self):
        with self.assertRaises(LaunchError) as ctx:
            launcher.check_mode("bluefield", launcher.inspect_folder(SCRATCH))
        self.assertEqual(ctx.exception.code, "BAD_MODE")


class StartCommandTests(unittest.TestCase):
    def test_plain_description(self):
        self.assertEqual(
            launcher.build_start_command("Build a REST API for inventory management"),
            '/aidlc "Build a REST API for inventory management"',
        )

    def test_quotes_and_backslashes_are_escaped(self):
        self.assertEqual(launcher.build_start_command('say "hi" C:\\x'), '/aidlc "say \\"hi\\" C:\\\\x"')

    def test_newlines_collapse_to_spaces(self):
        self.assertEqual(launcher.build_start_command("line one\n\n line two"), '/aidlc "line one line two"')

    def test_empty_description_gives_bare_command(self):
        self.assertEqual(launcher.build_start_command("  \n "), "/aidlc")

    def test_long_description_is_cut(self):
        command = launcher.build_start_command("a" * 900)
        self.assertEqual(len(command), len('/aidlc ""') + launcher.MAX_DESCRIPTION_LENGTH)


class ListFoldersTests(ScratchTestCase):
    def test_lists_only_sub_folders_sorted(self):
        self.make("Beta")
        self.make("alpha")
        (SCRATCH / "file.txt").write_text("x")
        data = launcher.list_folders(str(SCRATCH))
        self.assertEqual(data["folders"], ["alpha", "Beta"])
        self.assertEqual(data["parent"], str(SCRATCH.resolve().parent))

    def test_no_path_means_home(self):
        self.assertEqual(launcher.list_folders(None)["path"], str(Path.home()))

    def test_missing_folder_is_reported(self):
        with self.assertRaises(LaunchError) as ctx:
            launcher.list_folders(str(SCRATCH / "nope"))
        self.assertEqual(ctx.exception.code, "MISSING_FOLDER")


class RunAidlcTests(ScratchTestCase):
    def setUp(self):
        super().setUp()
        self.launched = []

    def fake_popen(self, args, **kwargs):
        self.launched.append(args)

    @staticmethod
    def fake_which(name):
        return f"C:\\bin\\{name}.cmd"

    def run_it(self, path, mode, description="Build it"):
        return launcher.run_aidlc(str(path), mode, description, popen=self.fake_popen, which=self.fake_which)

    def test_greenfield_creates_folder_and_asks_for_setup(self):
        target = SCRATCH / "brand-new"
        result = self.run_it(target, GREENFIELD)
        self.assertTrue(target.is_dir())
        self.assertTrue(result.created_folder)
        self.assertTrue(result.needs_setup)
        self.assertEqual(result.setup_command, "aidlc config --harness kiro")
        self.assertEqual(result.start_command, '/aidlc "Build it"')
        self.assertEqual(self.launched, [["C:\\bin\\kiro.cmd", str(target.resolve())]])

    def test_brownfield_already_set_up_skips_setup(self):
        folder = self.make("existing", files=["app.py"], set_up=True)
        result = self.run_it(folder, BROWNFIELD)
        self.assertFalse(result.created_folder)
        self.assertFalse(result.needs_setup)
        self.assertTrue(result.opened_kiro)

    def test_wrong_folder_kind_opens_nothing(self):
        folder = self.make("existing", files=["app.py"])
        with self.assertRaises(LaunchError):
            self.run_it(folder, GREENFIELD)
        self.assertEqual(self.launched, [])

    def test_missing_kiro_is_reported(self):
        folder = self.make("existing", files=["app.py"])
        with self.assertRaises(LaunchError) as ctx:
            launcher.run_aidlc(str(folder), BROWNFIELD, "x", popen=self.fake_popen, which=lambda name: None)
        self.assertEqual(ctx.exception.code, "PROGRAM_NOT_FOUND")

    def test_kiro_failing_to_start_is_reported(self):
        folder = self.make("existing", files=["app.py"])

        def broken_popen(args, **kwargs):
            raise OSError("Access is denied")

        with self.assertRaises(LaunchError) as ctx:
            launcher.run_aidlc(str(folder), BROWNFIELD, "x", popen=broken_popen, which=self.fake_which)
        self.assertEqual(ctx.exception.code, "KIRO_UNAVAILABLE")
        self.assertIn("Access is denied", ctx.exception.fix)


if __name__ == "__main__":
    unittest.main()
