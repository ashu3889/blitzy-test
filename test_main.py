"""End-to-end tests for the greeting command in ``main.py``.

Each case runs the documented invocation -- ``python main.py`` -- as a child
process through the interpreter running the suite, from the repository root, with
an environment built for that case. Assertions compare the whole captured stdout
including its trailing newline, plus stderr and the exit status, so a missing
newline, a second line or a stray diagnostic all fail the case.

Expected strings are literals. The uppercase rule is owned by ``main.py``, so no
expectation here is derived by applying a transformation to an expected line.
"""

import os
import subprocess
import sys
import unittest

REPO_ROOT = os.path.dirname(os.path.abspath(__file__))

# The three names main.py resolves. Every child environment starts from a copy of
# this process's environment with all three removed, so a case that means "absent"
# cannot inherit an exported value and a case that means "supplied empty" cannot
# collapse into "absent".
CONFIGURED_NAMES = ("APP_ENV", "GREETING", "NAME")


def build_child_env(overrides=None):
    """Return the environment for one case: three names removed, then overridden."""
    env = os.environ.copy()
    for name in CONFIGURED_NAMES:
        env.pop(name, None)
    if overrides:
        env.update(overrides)
    env["PYTHONDONTWRITEBYTECODE"] = "1"  # the repository has no .gitignore
    env["PYTHONIOENCODING"] = "utf-8"  # UTF-8 output whatever the host locale is
    return env


def run_main(*args, **overrides):
    """Run ``python main.py`` with ``args`` and return the completed child process."""
    return subprocess.run(
        [sys.executable, "main.py", *args],
        cwd=REPO_ROOT,
        env=build_child_env(overrides),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )


class CommandTestCase(unittest.TestCase):
    """Assertions shared by the cases that drive the command as a child process."""

    def assert_child_output(self, completed, expected_stdout):
        """Assert a silent, successful child printing exactly ``expected_stdout``."""
        self.assertEqual(completed.returncode, 0)
        self.assertEqual(completed.stderr, "")
        self.assertEqual(completed.stdout, expected_stdout)


class TestGreetingCommand(CommandTestCase):
    """The documented command, run with a default configuration and with ``--upper``."""

    def test_default_output_is_unchanged(self):
        """An invocation without the flag prints the greeting line byte for byte."""
        self.assert_child_output(run_main(), "[development] Hello, World!\n")

    def test_upper_prints_the_uppercase_line(self):
        """The exact token ``--upper`` uppercases the line, however often it occurs."""
        for args in (("--upper",), ("--upper", "--upper")):
            with self.subTest(args=args):
                self.assert_child_output(
                    run_main(*args), "[DEVELOPMENT] HELLO, WORLD!\n"
                )

    def test_configured_values_apply_in_both_modes(self):
        """Configured values reach the line in both the default and uppercase modes."""
        configured = {"APP_ENV": "prod", "GREETING": "Hi", "NAME": "Ada"}
        for args, expected in (
            ((), "[prod] Hi, Ada!\n"),
            (("--upper",), "[PROD] HI, ADA!\n"),
        ):
            with self.subTest(args=args):
                self.assert_child_output(run_main(*args, **configured), expected)

    def test_empty_values_are_supplied_not_absent(self):
        """An empty value is used as given, never replaced by its default."""
        empty = {"APP_ENV": "", "GREETING": "", "NAME": ""}
        for args in ((), ("--upper",)):
            with self.subTest(args=args):
                self.assert_child_output(run_main(*args, **empty), "[] , !\n")

    def test_unrecognised_tokens_are_ignored(self):
        """Unknown, case-mismatched and short tokens leave the output untouched."""
        for args in (("--foo", "bar"), ("--UPPER",), ("-u",)):
            with self.subTest(args=args):
                self.assert_child_output(
                    run_main(*args), "[development] Hello, World!\n"
                )

    def test_uppercase_may_lengthen_a_value(self):
        """Uppercasing is Unicode-aware, so a value can gain characters."""
        for args, expected in (
            ((), "[development] Hello, Stra\u00dfe!\n"),
            (("--upper",), "[DEVELOPMENT] HELLO, STRASSE!\n"),
        ):
            with self.subTest(args=args):
                self.assert_child_output(run_main(*args, NAME="Stra\u00dfe"), expected)


class TestModuleSurface(CommandTestCase):
    """The behaviour of the module when it is imported rather than run."""

    def test_import_has_no_side_effect(self):
        """Importing main writes nothing to either stream and succeeds."""
        completed = subprocess.run(
            [sys.executable, "-B", "-c", "import main"],
            cwd=REPO_ROOT,
            env=build_child_env(),
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        self.assert_child_output(completed, "")
