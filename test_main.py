"""End-to-end tests for the greeting command in ``main.py``.

Every case exercises ``main.py`` in a child process through the interpreter
running the suite, from the repository root, with an environment built for that
case: the documented invocation ``python main.py``, or, for the import check
alone, ``python -B -c "import main"``. Assertions compare the whole captured
stdout including its trailing newline, plus stderr and the exit status, so a
missing newline, a second line or a stray diagnostic all fail the case.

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


def run_child(*args, argv=None, **overrides):
    """Build this case's environment, run the command and return the process.

    ``args`` are passed to ``main.py`` after the script name. ``argv`` replaces
    the whole child command line instead, for the import case, where ``-B`` and
    ``-c`` must precede the code and ``main.py`` must not be passed. Keyword
    arguments are this case's environment overrides, applied after the three
    configured names are deleted.
    """
    env = os.environ.copy()
    for name in CONFIGURED_NAMES:
        env.pop(name, None)
    if overrides:
        env.update(overrides)
    env["PYTHONDONTWRITEBYTECODE"] = "1"  # the repository has no .gitignore
    # PYTHONIOENCODING and PYTHONUTF8 fix the child's codecs; handing the environment
    # over as bytes keeps subprocess from re-encoding it with this process's codec.
    env["PYTHONIOENCODING"] = "utf-8"
    env["PYTHONUTF8"] = "1"
    child_env = {
        name.encode("utf-8", "surrogateescape"): value.encode(
            "utf-8", "surrogateescape"
        )
        for name, value in env.items()
    }
    return subprocess.run(
        [sys.executable, "main.py", *args] if argv is None else argv,
        cwd=REPO_ROOT,
        env=child_env,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )


class TestGreetingCommand(unittest.TestCase):
    """The documented command, run with a default configuration and with ``--upper``."""

    def test_default_output_is_unchanged(self):
        """An invocation without the flag prints the greeting line byte for byte."""
        completed = run_child()
        self.assertEqual(completed.returncode, 0)
        self.assertEqual(completed.stderr, "")
        self.assertEqual(completed.stdout, "[development] Hello, World!\n")

    def test_upper_prints_the_uppercase_line(self):
        """The exact token ``--upper`` uppercases the line, wherever it occurs."""
        for args in (
            ("--upper",),
            ("--upper", "--upper"),
            ("--foo", "--upper"),
            ("--upper", "--foo"),
        ):
            with self.subTest(args=args):
                completed = run_child(*args)
                self.assertEqual(completed.returncode, 0)
                self.assertEqual(completed.stderr, "")
                self.assertEqual(completed.stdout, "[DEVELOPMENT] HELLO, WORLD!\n")

    def test_configured_values_apply_in_both_modes(self):
        """Configured values reach the line in both the default and uppercase modes."""
        configured = {"APP_ENV": "prod", "GREETING": "Hi", "NAME": "Ada"}
        for args, expected in (
            ((), "[prod] Hi, Ada!\n"),
            (("--upper",), "[PROD] HI, ADA!\n"),
        ):
            with self.subTest(args=args):
                completed = run_child(*args, **configured)
                self.assertEqual(completed.returncode, 0)
                self.assertEqual(completed.stderr, "")
                self.assertEqual(completed.stdout, expected)

    def test_empty_values_are_supplied_not_absent(self):
        """An empty value is used as given, never replaced by its default."""
        empty = {"APP_ENV": "", "GREETING": "", "NAME": ""}
        for args in ((), ("--upper",)):
            with self.subTest(args=args):
                completed = run_child(*args, **empty)
                self.assertEqual(completed.returncode, 0)
                self.assertEqual(completed.stderr, "")
                self.assertEqual(completed.stdout, "[] , !\n")

    def test_unrecognised_tokens_are_ignored(self):
        """Tokens other than the exact ``--upper`` change nothing.

        Unknown, case-mismatched, short, abbreviated and value-taking tokens are
        all ignored.
        """
        for args in (
            ("--foo", "bar"),
            ("--UPPER",),
            ("-u",),
            ("--upp",),
            ("--uppercase",),
            ("--upper=1",),
        ):
            with self.subTest(args=args):
                completed = run_child(*args)
                self.assertEqual(completed.returncode, 0)
                self.assertEqual(completed.stderr, "")
                self.assertEqual(completed.stdout, "[development] Hello, World!\n")

    def test_uppercase_may_lengthen_a_value(self):
        """Uppercasing is Unicode-aware, so a value can gain characters."""
        for args, expected in (
            ((), "[development] Hello, Stra\u00dfe!\n"),
            (("--upper",), "[DEVELOPMENT] HELLO, STRASSE!\n"),
        ):
            with self.subTest(args=args):
                completed = run_child(*args, NAME="Stra\u00dfe")
                self.assertEqual(completed.returncode, 0)
                self.assertEqual(completed.stderr, "")
                self.assertEqual(completed.stdout, expected)


class TestModuleSurface(unittest.TestCase):
    """The behaviour of the module when it is imported rather than run."""

    def test_import_has_no_side_effect(self):
        """Importing main writes nothing to either stream and succeeds."""
        completed = run_child(argv=[sys.executable, "-B", "-c", "import main"])
        self.assertEqual(completed.returncode, 0)
        self.assertEqual(completed.stderr, "")
        self.assertEqual(completed.stdout, "")
